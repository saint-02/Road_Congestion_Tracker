from django.db import models

# Create your models here.


class Road(models.Model):

    name = models.CharField(max_length=150)

    location = models.CharField(max_length=200)

    description = models.TextField(blank=True)

    latitude = models.FloatField()

    longitude = models.FloatField()

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class TrafficCondition(models.Model):

    CONGESTION_LEVELS = [
        ('CLEAR', 'Clear'),
        ('MODERATE', 'Moderate'),
        ('HEAVY', 'Heavy'),
    ]

    road = models.ForeignKey(
        Road,
        on_delete=models.CASCADE,
        related_name='traffic_conditions'
    )

    congestion_level = models.CharField(
        max_length=20,
        choices=CONGESTION_LEVELS
    )

    average_speed = models.PositiveIntegerField(
        help_text="Average vehicle speed in km/h"
    )

    vehicle_count = models.PositiveIntegerField(default=0)

    recorded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.road.name} - {self.congestion_level}"


class TrafficIncident(models.Model):

    INCIDENT_TYPES = [
        ('ACCIDENT', 'Accident'),
        ('ROADWORK', 'Roadwork'),
        ('ROAD_CLOSURE', 'Road Closure'),
        ('OTHER', 'Other'),
    ]

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('VERIFIED', 'Verified'),
        ('RESOLVED', 'Resolved'),
    ]

    road = models.ForeignKey(
        Road,
        on_delete=models.CASCADE,
        related_name='incidents'
    )

    incident_type = models.CharField(
        max_length=20,
        choices=INCIDENT_TYPES
    )

    description = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    reported_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.incident_type} - {self.road.name}"
