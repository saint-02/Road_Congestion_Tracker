
/
const windhoekMap = L.map('traffic-map-view').setView(
    [-22.5609, 17.0658],
    14
);


// REAL STREET MAP
L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }
).addTo(windhoekMap);


// MAP MESSAGE
const mapMessage = document.getElementById('map-message');


// DEMONSTRATION TRAFFIC DATA
const demoRoads = [
    {
        name: "Independence Avenue",
        lat: -22.5685,
        lng: 17.0832,
        congestion: "HEAVY",
        speed: 15
    },
    {
        name: "Robert Mugabe Avenue",
        lat: -22.5650,
        lng: 17.0800,
        congestion: "MODERATE",
        speed: 35
    },
    {
        name: "Sam Nujoma Drive",
        lat: -22.5480,
        lng: 17.0710,
        congestion: "CLEAR",
        speed: 65
    },
    {
        name: "Nelson Mandela Avenue",
        lat: -22.5550,
        lng: 17.0950,
        congestion: "HEAVY",
        speed: 12
    },
    {
        name: "Hosea Kutako Drive",
        lat: -22.5650,
        lng: 17.1050,
        congestion: "MODERATE",
        speed: 40
    },
    {
        name: "Mandume Ndemufayo Avenue",
        lat: -22.5770,
        lng: 17.0780,
        congestion: "CLEAR",
        speed: 60
    }
];


// TRAFFIC COLOURS
const congestionColors = {
    CLEAR: "#24a66a",
    MODERATE: "#e9a22c",
    HEAVY: "#e14c4c"
};


// DISPLAY TRAFFIC MARKERS
demoRoads.forEach(road => {

    const color = congestionColors[road.congestion];

    const marker = L.circleMarker(
        [road.lat, road.lng],
        {
            radius: 9,
            color: color,
            fillColor: color,
            fillOpacity: 0.9,
            weight: 2
        }
    ).addTo(windhoekMap);

    const popup = document.createElement('div');

    const heading = document.createElement('strong');
    heading.textContent = road.name;

    const details = document.createElement('p');
    details.textContent =
        `Traffic: ${road.congestion} | Speed: ${road.speed} km/h`;

    const note = document.createElement('small');
    note.textContent = 'Simulated demonstration data';

    popup.append(heading, details, note);

    marker.bindPopup(popup);
});


// LIVE USER LOCATION
let userMarker = null;
let accuracyCircle = null;
let trackingLocation = false;


const locateButton = document.getElementById('locate-me');


locateButton.addEventListener('click', () => {

    if (!navigator.geolocation) {
        mapMessage.textContent =
            "Your browser does not support location tracking.";
        return;
    }

    if (!trackingLocation) {

        trackingLocation = true;

        locateButton.textContent = "Stop Tracking";

        mapMessage.textContent =
            "Requesting your location. Please allow location access.";

        windhoekMap.locate({
            watch: true,
            setView: true,
            enableHighAccuracy: true,
            maxZoom: 17,
            timeout: 20000,
            maximumAge: 5000
        });

    } else {

        windhoekMap.stopLocate();

        trackingLocation = false;

        locateButton.textContent = "◎ Locate Me";

        mapMessage.textContent =
            "Location tracking stopped.";
    }
});


// LOCATION FOUND
windhoekMap.on('locationfound', function(e) {

    const position = e.latlng;

    if (!userMarker) {

        userMarker = L.circleMarker(position, {
            radius: 9,
            color: "#ffffff",
            fillColor: "#2477e8",
            fillOpacity: 1,
            weight: 3
        }).addTo(windhoekMap);

    } else {

        userMarker.setLatLng(position);
    }

    if (accuracyCircle) {
        windhoekMap.removeLayer(accuracyCircle);
    }

    accuracyCircle = L.circle(position, {
        radius: e.accuracy,
        color: "#2477e8",
        fillColor: "#2477e8",
        fillOpacity: 0.12,
        weight: 1
    }).addTo(windhoekMap);

    userMarker.bindPopup(
        `Your current location. Accuracy: approximately ${Math.round(e.accuracy)} metres.`
    );

    mapMessage.textContent =
        `Your location is being tracked. Accuracy: approximately ${Math.round(e.accuracy)} metres.`;
});


// LOCATION ERROR
windhoekMap.on('locationerror', function(e) {

    trackingLocation = false;

    locateButton.textContent = "◎ Locate Me";

    mapMessage.textContent =
        "Unable to locate you: " + e.message +
        ". Check your browser location permissions.";
});


// SEARCH FOR STREETS AND LOCATIONS
const searchForm = document.getElementById('location-search');

let searchMarker = null;


searchForm.addEventListener('submit', async function(e) {

    e.preventDefault();

    const query = document.getElementById(
        'location-input'
    ).value.trim();

    if (!query) return;

    mapMessage.textContent = "Searching for location...";

    try {

        const url =
            "https://nominatim.openstreetmap.org/search?" +
            new URLSearchParams({
                format: "jsonv2",
                q: query + ", Windhoek, Namibia",
                countrycodes: "na",
                limit: "1"
            });

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location search is unavailable.");
        }

        const results = await response.json();

        if (results.length === 0) {

            mapMessage.textContent =
                "Location not found. Try another street or place.";

            return;
        }

        const place = results[0];

        const latitude = Number(place.lat);
        const longitude = Number(place.lon);

        windhoekMap.setView(
            [latitude, longitude],
            17
        );

        if (searchMarker) {
            windhoekMap.removeLayer(searchMarker);
        }

        searchMarker = L.marker(
            [latitude, longitude]
        ).addTo(windhoekMap);

        const popup = document.createElement('div');
        popup.textContent = place.display_name;

        searchMarker.bindPopup(popup).openPopup();

        mapMessage.textContent =
            "Location found: " + place.display_name;

    } catch (error) {

        mapMessage.textContent =
            "Search failed. Please try again.";
    }

});
