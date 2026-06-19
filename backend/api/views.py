from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Trip, TripDay
from .serializers import TripSerializer
from .hos_engine import HOSEngine
from datetime import datetime

import time

@api_view(['POST'])
def plan_trip(request):
    print("PLAN TRIP API HIT")

    start = time.time()
    print("START")

    try:
        data = request.data
        current_location = data.get('current_location')
        pickup_location = data.get('pickup_location')
        dropoff_location = data.get('dropoff_location')

        try:
            current_cycle_used = float(data.get('current_cycle_used') or 0)
        except (ValueError, TypeError):
            current_cycle_used = 0

        # Validate inputs
        if not all([current_location, pickup_location, dropoff_location]):
            return Response(
                {'error': 'All locations are required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Plan trip using HOS engine
        engine = HOSEngine()

        print("BEFORE PLAN")

        trip_plan = engine.plan_trip(
            current_location,
            pickup_location,
            dropoff_location,
            current_cycle_used
        )

        print("DONE IN:", time.time() - start)

        print("PLAN DONE")
        
        # Save to database
        trip = Trip.objects.create(
            current_location=current_location,
            pickup_location=pickup_location,
            dropoff_location=dropoff_location,
            current_cycle_used=current_cycle_used,
            total_miles=trip_plan['total_miles'],
            total_driving_hours=trip_plan['total_driving_hours'],
            total_days=trip_plan['total_days']
        )

        current_coords = engine.geocode_location(current_location)
        pickup_coords = engine.geocode_location(pickup_location)
        dropoff_coords = engine.geocode_location(dropoff_location)
        
        # Save days
        for day_data in trip_plan['days']:
            TripDay.objects.create(
                trip=trip,
                day_number=day_data['day_number'],
                date=datetime.strptime(day_data['date'], '%Y-%m-%d').date(),
                duty_statuses=day_data['statuses'],
                remarks=day_data['remarks'],
                driving_hours=day_data['driving_hours'],
                on_duty_not_driving_hours=day_data['on_duty_hours'] - day_data['driving_hours'],
                off_duty_hours=day_data['off_duty_hours'],
                sleeper_berth_hours=day_data['sleeper_berth_hours']
            )
        
        # Return response
        #serializer = TripSerializer(trip)


        return Response({
            "success": True,
            "trip": {
                "current_location": current_location,
                "pickup_location": pickup_location,
                "dropoff_location": dropoff_location,
                "current_cycle_used": current_cycle_used
            },
            "plan": trip_plan,
            "coordinates": {
                "current": current_coords,
                "pickup": pickup_coords,
                "dropoff": dropoff_coords
            }
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        print("ERROR:", str(e))
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
def get_trip(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
        serializer = TripSerializer(trip)
        return Response(serializer.data)
    except Trip.DoesNotExist:
        return Response(
            {'error': 'Trip not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )

@api_view(['GET'])
def get_trip_logs(request, trip_id):
    try:
        trip = Trip.objects.get(id=trip_id)
        days = trip.days.all().order_by('day_number')
        
        logs = []
        for day in days:
            logs.append({
                'day_number': day.day_number,
                'date': day.date.strftime('%Y-%m-%d'),
                'statuses': day.duty_statuses,
                'remarks': day.remarks,
                'driving_hours': day.driving_hours,
                'on_duty_not_driving_hours': day.on_duty_not_driving_hours,
                'off_duty_hours': day.off_duty_hours,
                'sleeper_berth_hours': day.sleeper_berth_hours
            })
        
        return Response({
            'trip_id': trip_id,
            'logs': logs,
            'summary': {
                'total_miles': trip.total_miles,
                'total_driving_hours': trip.total_driving_hours,
                'total_days': trip.total_days
            }
        })
    except Trip.DoesNotExist:
        return Response(
            {'error': 'Trip not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
