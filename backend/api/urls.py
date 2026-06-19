from django.urls import path
from . import views

urlpatterns = [
    path('trip/plan/', views.plan_trip, name='plan_trip'),
    path('trip/<int:trip_id>/', views.get_trip, name='get_trip'),
    path('trip/<int:trip_id>/logs/', views.get_trip_logs, name='get_trip_logs'),
]
