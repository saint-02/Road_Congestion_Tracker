from django.shortcuts import render

# Create your views here.
from django.db.models import Count

from .models import Road, TrafficCondition, TrafficIncident



from django.shortcuts import render
from .models import Road, TrafficCondition, TrafficIncident


def dashboard(request):

    total_roads = Road.objects.filter(
        is_active=True
    ).count()

    heavy_roads = TrafficCondition.objects.filter(
        congestion_level='HEAVY'
    ).values('road').distinct().count()

    moderate_roads = TrafficCondition.objects.filter(
        congestion_level='MODERATE'
    ).values('road').distinct().count()

    total_incidents = TrafficIncident.objects.filter(
        status__in=['PENDING', 'VERIFIED']
    ).count()

    recent_conditions = TrafficCondition.objects.select_related(
        'road'
    ).order_by('-recorded_at')[:8]

    recent_incidents = TrafficIncident.objects.select_related(
        'road'
    ).order_by('-reported_at')[:5]

    # STEP 1: Define roads first
    roads = Road.objects.filter(is_active=True)

    # STEP 2: Prepare map data
    map_roads = []

    for road in roads:

        condition = road.traffic_conditions.order_by(
            '-recorded_at'
        ).first()

        map_roads.append({
            'name': road.name,
            'latitude': road.latitude,
            'longitude': road.longitude,
            'congestion': (
                condition.congestion_level
                if condition else 'UNKNOWN'
            ),
            'speed': condition.average_speed if condition else 0,
        })

    # STEP 3: Prepare context
    context = {
        'total_roads': total_roads,
        'heavy_roads': heavy_roads,
        'moderate_roads': moderate_roads,
        'total_incidents': total_incidents,
        'recent_conditions': recent_conditions,
        'recent_incidents': recent_incidents,
        'roads': roads,
        'map_roads': map_roads,
    }

    return render(request, 'dashboard.html', context)


