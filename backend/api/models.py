from django.db import models

class Trip(models.Model):
    current_location = models.CharField(max_length=255)
    pickup_location = models.CharField(max_length=255)
    dropoff_location = models.CharField(max_length=255)
    current_cycle_used = models.FloatField()
    
    total_miles = models.FloatField(default=0)
    total_driving_hours = models.FloatField(default=0)
    total_days = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Trip {self.id}: {self.pickup_location} to {self.dropoff_location}"

class TripDay(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='days')
    day_number = models.IntegerField()
    date = models.DateField()
    
    # Duty statuses as JSON: [{start_time, end_time, status, location}]
    duty_statuses = models.JSONField(default=list)
    remarks = models.JSONField(default=list)
    
    off_duty_hours = models.FloatField(default=0)
    sleeper_berth_hours = models.FloatField(default=0)
    driving_hours = models.FloatField(default=0)
    on_duty_not_driving_hours = models.FloatField(default=0)
    
    def __str__(self):
        return f"Day {self.day_number} - Trip {self.trip.id}"
