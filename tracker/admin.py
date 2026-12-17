from django.contrib import admin

# Register your models here.
from .models import Road, TrafficCondition, TrafficIncident


@admin.register(Road)
class RoadAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'is_active')
    search_fields = ('name', 'location')
    list_filter = ('is_active',)


@admin.register(TrafficCondition)
class TrafficConditionAdmin(admin.ModelAdmin):
    list_display = (
        'road',
        'congestion_level',
        'average_speed',
        'vehicle_count',
        'recorded_at'
    )
    list_filter = ('congestion_level',)


@admin.register(TrafficIncident)
class TrafficIncidentAdmin(admin.ModelAdmin):
    list_display = (
        'road',
        'incident_type',
        'status',
        'reported_at'
    )
    list_filter = ('incident_type', 'status')
