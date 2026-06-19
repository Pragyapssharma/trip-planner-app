import math
from datetime import datetime, timedelta
from multiprocessing.resource_sharer import stop
from typing import List, Dict, Tuple
import requests

class HOSEngine:
    def __init__(self):
        self.AVG_SPEED_MPH = 55
        self.DAILY_DRIVING_LIMIT = 11
        self.DAILY_WINDOW = 14
        self.OFF_DUTY_REQUIRED = 10
        self.BREAK_AFTER_HOURS = 8
        self.BREAK_DURATION = 0.5  # 30 minutes
        self.FUEL_INTERVAL = 1000  # miles
        self.FUEL_TIME = 1  # hour
        self.PICKUP_TIME = 1  # hour
        self.DROPOFF_TIME = 1  # hour
        self.WEEKLY_LIMIT = 70
        self.WEEKLY_DAYS = 8
   
    # def geocode_location(self, location: str) -> Tuple[float, float]:
    #     """Convert location name to coordinates using Nominatim (free)"""
    #     try:
    #         url = f"https://nominatim.openstreetmap.org/search?q={location}&format=json&limit=1"
    #         response = requests.get(url, headers={'User-Agent': 'TripPlanner/1.0'})
    #         data = response.json()
    #         if data:
    #             return float(data[0]['lat']), float(data[0]['lon'])
    #     except:
    #         pass
    #     return None, None
   
    def geocode_location(self, location: str) -> Tuple[float, float]:
        """Convert location name to coordinates using Nominatim with timeout"""
        try:
            url = f"https://nominatim.openstreetmap.org/search?q={location}&format=json&limit=1"
            response = requests.get(
                url, 
                headers={'User-Agent': 'TripPlanner/1.0'},
                timeout=5  # 5 second timeout
            )
            data = response.json()
            if data:
                return float(data[0]['lat']), float(data[0]['lon'])
        except Exception as e:
            print(f"Geocoding error for {location}: {e}")
    
        # Fallback: return center of US
        return 39.8283, -98.5795
    
    def get_route(self, start: str, end: str) -> Dict:
        """Get route using OSRM (free)"""
        start_coords = self.geocode_location(start)
        end_coords = self.geocode_location(end)
        
        if not start_coords[0] or not end_coords[0]:
            # Return estimated distance for demo
            return {'distance': 300, 'duration': 5.45, 'route': []}
        
        try:
            url = f"http://router.project-osrm.org/route/v1/driving/{start_coords[1]},{start_coords[0]};{end_coords[1]},{end_coords[0]}"
            response = requests.get(url, timeout=3)
            data = response.json()
            
            if data.get('routes'):
                route = data['routes'][0]
                return {
                    'distance': route['distance'] / 1609.34,  # meters to miles
                    'duration': route['duration'] / 3600,  # seconds to hours
                    'route': route['geometry']
                }
        except:
            pass
        
        # Fallback: estimate distance
        return {'distance': 300, 'duration': 5.45, 'route': []}
    
    def calculate_required_stops(self, total_miles: float) -> List[Dict]:
        """Calculate fueling and rest stops"""
        stops = []
        
        # Fuel stops
        fuel_stops = math.floor(total_miles / self.FUEL_INTERVAL)
        for i in range(fuel_stops):
            distance = min((i + 1) * self.FUEL_INTERVAL, total_miles)
            stops.append({
                'type': 'fuel',
                'distance': distance,
                'duration': self.FUEL_TIME,
                'description': f'Fuel stop at {distance:.0f} miles'
            })
        
        return stops
    
    def plan_trip(self, current_location: str, pickup_location: str, 
                  dropoff_location: str, current_cycle_used: float) -> Dict:
        """Main trip planning method"""
        
        # Get routes
        current_to_pickup = self.get_route(current_location, pickup_location)
        pickup_to_dropoff = self.get_route(pickup_location, dropoff_location)
        
        total_miles = current_to_pickup['distance'] + pickup_to_dropoff['distance']
        total_driving_hours = current_to_pickup['duration'] + pickup_to_dropoff['duration']
        
        # Calculate stops
        stops = self.calculate_required_stops(total_miles)
        
        # Generate daily schedule
        days = self.generate_daily_schedule(
            total_driving_hours, 
            total_miles,
            current_cycle_used,
            pickup_location,
            dropoff_location,
            stops
        )
        
        return {
            'total_miles': total_miles,
            'total_driving_hours': total_driving_hours,
            'total_days': len(days),
            'days': days,
            'stops': stops,
            'current_cycle_used': current_cycle_used,
            'pickup_time': self.PICKUP_TIME,
            'dropoff_time': self.DROPOFF_TIME
        }
    
    def generate_daily_schedule(self, total_hours: float, total_miles: float,
                                cycle_used: float, pickup: str, dropoff: str,
                                stops: List[Dict]) -> List[Dict]:
        """Generate daily schedule with ELD logs"""
        
        days = []
        remaining_hours = total_hours
        day_number = 1
        current_cycle = cycle_used
        total_miles_driven = 0
        current_date = datetime.now().date()
        
        # Start with off-duty time
        off_duty_start = datetime.now().replace(hour=0, minute=0, second=0)
        
        while remaining_hours > 0 and day_number <= 30:
            day_data = self.create_day_schedule(
                day_number,
                current_date,
                remaining_hours,
                current_cycle,
                stops,
                pickup if day_number == 1 else None,
                dropoff if remaining_hours <= self.DAILY_DRIVING_LIMIT else None,
                total_miles_driven,
                total_miles
            )
            
            days.append(day_data)
            remaining_hours -= day_data['driving_hours']
            current_cycle += day_data['on_duty_hours']
            total_miles_driven += day_data['miles_driven']
            
            # Check if we need to reset cycle
            if current_cycle >= self.WEEKLY_LIMIT:
                # Add 34-hour restart
                day_data['restart_hours'] = 34
                current_cycle = 0
                current_date += timedelta(days=2)  # 34 hours off
                day_number += 2
            else:
                day_number += 1
                current_date += timedelta(days=1)
        
        return days
    
    def create_day_schedule(self, day_number: int, date: datetime.date,
                           remaining_hours: float, cycle_used: float, stops: List[Dict],
                           pickup: str = None, dropoff: str = None,
                           miles_so_far: float = 0, total_miles: float = 0) -> Dict:
        """Create a single day's schedule"""
        
        # Start at midnight
        start_time = datetime.combine(date, datetime.min.time())
        
        # Duty status timeline
        statuses = []
        remarks = []
        current_time = start_time
        
        # Off duty period (10 hours)
        off_duty_end = current_time + timedelta(hours=10)
        statuses.append({
            'start': current_time.strftime('%H:%M'),
            'end': off_duty_end.strftime('%H:%M'),
            'status': 'off_duty',
            'hours': 10
        })
        remarks.append({'time': current_time.strftime('%H:%M'), 'location': 'Start of day - Off duty'})
        current_time = off_duty_end
        
        # Start 14-hour driving window
        window_end = current_time + timedelta(hours=14)
        driving_hours_today = 0
        on_duty_hours = 0
        miles_driven = 0
        break_taken = False
        
        # Add pickup time if first day
        if pickup:
            pickup_end = current_time + timedelta(hours=self.PICKUP_TIME)
            statuses.append({
                'start': current_time.strftime('%H:%M'),
                'end': pickup_end.strftime('%H:%M'),
                'status': 'on_duty_not_driving',
                'hours': self.PICKUP_TIME
            })
            remarks.append({
                'time': current_time.strftime('%H:%M'), 
                'location': f'Pickup at {pickup}'
            })
            on_duty_hours += self.PICKUP_TIME
            current_time = pickup_end
        
        # Driving segments
        hours_to_drive = min(remaining_hours, self.DAILY_DRIVING_LIMIT)
        remaining_today = hours_to_drive
        
        while remaining_today > 0 and current_time < window_end:
            # Check if we need a break (after 8 hours of driving)
            if driving_hours_today >= self.BREAK_AFTER_HOURS and not break_taken:
                break_end = current_time + timedelta(hours=self.BREAK_DURATION)
                statuses.append({
                    'start': current_time.strftime('%H:%M'),
                    'end': break_end.strftime('%H:%M'),
                    'status': 'off_duty',
                    'hours': self.BREAK_DURATION
                })
                remarks.append({
                    'time': current_time.strftime('%H:%M'), 
                    'location': '30-min rest break'
                })
                current_time = break_end
                break_taken = True
                continue
            
            # Calculate next driving segment
            max_segment = self.DAILY_DRIVING_LIMIT - driving_hours_today
            segment_hours = min(remaining_today, max_segment)
            segment_miles = segment_hours * self.AVG_SPEED_MPH
            
            # Check for fuel stop
            fuel_stop_distance = 0

            for stop in stops:
                distance_remaining = stop['distance'] - (miles_so_far + miles_driven)
                if 0 < distance_remaining < segment_miles:
                    fuel_stop_distance = distance_remaining
                break

            # for stop in self.calculate_required_stops(total_miles):
            #     if stop['distance'] > miles_so_far + miles_driven:
            #         fuel_stop_distance = stop['distance'] - (miles_so_far + miles_driven)
            #         break
            
            # If fuel stop within this segment, split
            if fuel_stop_distance > 0 and fuel_stop_distance < segment_miles:
                fuel_drive_hours = fuel_stop_distance / self.AVG_SPEED_MPH
                fuel_drive_end = current_time + timedelta(hours=fuel_drive_hours)
                
                statuses.append({
                    'start': current_time.strftime('%H:%M'),
                    'end': fuel_drive_end.strftime('%H:%M'),
                    'status': 'driving',
                    'hours': fuel_drive_hours
                })
                remarks.append({
                    'time': current_time.strftime('%H:%M'), 
                    'location': f'Driving to fuel stop'
                })
                
                driving_hours_today += fuel_drive_hours
                miles_driven += fuel_stop_distance
                current_time = fuel_drive_end
                
                # Fuel stop
                fuel_end = current_time + timedelta(hours=self.FUEL_TIME)
                statuses.append({
                    'start': current_time.strftime('%H:%M'),
                    'end': fuel_end.strftime('%H:%M'),
                    'status': 'on_duty_not_driving',
                    'hours': self.FUEL_TIME
                })
                remarks.append({
                    'time': current_time.strftime('%H:%M'), 
                    'location': f'Fuel stop ({miles_so_far + miles_driven:.0f} miles)'
                })
                on_duty_hours += self.FUEL_TIME
                current_time = fuel_end
                continue
            
            # Normal driving segment
            drive_end = current_time + timedelta(hours=segment_hours)
            statuses.append({
                'start': current_time.strftime('%H:%M'),
                'end': drive_end.strftime('%H:%M'),
                'status': 'driving',
                'hours': segment_hours
            })
            remarks.append({
                'time': current_time.strftime('%H:%M'), 
                'location': f'Driving'
            })
            
            driving_hours_today += segment_hours
            miles_driven += segment_miles
            current_time = drive_end
            remaining_today -= segment_hours
        
        # Add dropoff time if last day
        if dropoff and remaining_hours <= self.DAILY_DRIVING_LIMIT:
            dropoff_end = current_time + timedelta(hours=self.DROPOFF_TIME)
            statuses.append({
                'start': current_time.strftime('%H:%M'),
                'end': dropoff_end.strftime('%H:%M'),
                'status': 'on_duty_not_driving',
                'hours': self.DROPOFF_TIME
            })
            remarks.append({
                'time': current_time.strftime('%H:%M'), 
                'location': f'Dropoff at {dropoff}'
            })
            on_duty_hours += self.DROPOFF_TIME
            current_time = dropoff_end
        
        # End of day - off duty
        #= 24 - current_time.hour - current_time.minute/60

        end_of_day = datetime.combine(date, datetime.max.time())
        remaining_off_duty = (end_of_day - current_time).total_seconds() / 3600

        if remaining_off_duty > 0:
            statuses.append({
                'start': current_time.strftime('%H:%M'),
                'end': '23:59',
                'status': 'off_duty',
                'hours': remaining_off_duty
            })
            remarks.append({
                'time': current_time.strftime('%H:%M'), 
                'location': 'End of day - Off duty'
            })
        
        # Calculate totals
        off_duty_hours = sum(s['hours'] for s in statuses if s['status'] == 'off_duty')
        sleeper_berth_hours = 0
        
        return {
            'day_number': day_number,
            'date': date.strftime('%Y-%m-%d'),
            'statuses': statuses,
            'remarks': remarks,
            'driving_hours': driving_hours_today,
            'on_duty_hours': on_duty_hours + driving_hours_today,
            'off_duty_hours': off_duty_hours,
            'sleeper_berth_hours': sleeper_berth_hours,
            'miles_driven': miles_driven,
            'total_miles_so_far': miles_so_far + miles_driven
        }