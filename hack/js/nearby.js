// Nearby Places Page - Shows map and nearby places

let map = null;
let userMarker = null;
let placesMarkers = [];
let userLocation = null;

document.addEventListener('DOMContentLoaded', async function() {
    // Initialize mobile menu
    initMobileMenu();
    
    // Set up event listeners
    document.getElementById('getLocationBtn').addEventListener('click', getUserLocation);
    document.getElementById('refreshLocation').addEventListener('click', refreshLocation);
    document.getElementById('filterType').addEventListener('change', filterPlaces);
    
    // Try to get location automatically
    await getUserLocation();
    
    // Initialize map if we have location
    if (userLocation) {
        initializeMap();
        loadNearbyPlaces();
    }
});

async function getUserLocation() {
    try {
        const locationStatus = document.getElementById('locationStatus');
        const locationInfo = document.getElementById('locationInfo');
        const currentLocationSpan = document.getElementById('currentLocation');
        
        showToast('Getting your location...', 'info');
        
        const position = await GeolocationHelper.getCurrentPosition();
        userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
        };
        
        // Update UI
        locationStatus.style.display = 'none';
        locationInfo.style.display = 'block';
        
        // Get approximate address using reverse geocoding (simplified)
        const address = await getApproximateAddress(userLocation.lat, userLocation.lng);
        currentLocationSpan.textContent = address;
        
        showToast('Location detected successfully!', 'success');
        
        // Initialize or update map
        if (!map) {
            initializeMap();
        } else {
            updateMapCenter();
        }
        
        // Load nearby places
        loadNearbyPlaces();
        
    } catch (error) {
        console.error('Error getting location:', error);
        showToast(`Location error: ${error.message}`, 'error');
        
        // Use fallback location
        userLocation = await GeolocationHelper.getLocationWithFallback();
        
        const locationStatus = document.getElementById('locationStatus');
        const locationInfo = document.getElementById('locationInfo');
        const currentLocationSpan = document.getElementById('currentLocation');
        
        locationStatus.style.display = 'none';
        locationInfo.style.display = 'block';
        currentLocationSpan.textContent = 'Using approximate location';
        
        if (!map) {
            initializeMap();
            loadNearbyPlaces();
        }
    }
}

async function getApproximateAddress(lat, lng) {
    // Simplified reverse geocoding - in a real app, you'd use a proper geocoding service
    try {
        // Using Nominatim (OpenStreetMap's geocoding service)
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
        const data = await response.json();
        
        if (data.address) {
            const address = data.address;
            if (address.road) {
                return `${address.road}, ${address.city || address.town || address.village || address.county}`;
            }
            return address.city || address.town || address.village || address.county || 'Unknown location';
        }
        return 'Location detected';
    } catch (error) {
        return 'Location detected';
    }
}

function initializeMap() {
    if (!userLocation) return;
    
    // Initialize Leaflet map
    map = L.map('map').setView([userLocation.lat, userLocation.lng], 13);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Add user marker
    userMarker = L.marker([userLocation.lat, userLocation.lng], {
        icon: L.divIcon({
            className: 'user-marker',
            html: '<div style="background-color: #4361ee; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20]
        })
    }).addTo(map);
    
    userMarker.bindPopup('<b>You are here</b>').openPopup();
}

function updateMapCenter() {
    if (!map || !userLocation) return;
    
    map.setView([userLocation.lat, userLocation.lng]);
    userMarker.setLatLng([userLocation.lat, userLocation.lng]);
}

async function loadNearbyPlaces() {
    if (!userLocation) return;
    
    showToast('Loading nearby places...', 'info');
    
    // Clear existing markers
    placesMarkers.forEach(marker => map.removeLayer(marker));
    placesMarkers = [];
    
    // Get current city from trip data (if available)
    const tripData = StorageHelper.getTripData();
    const currentCity = tripData ? tripData.city : null;
    
    // Get nearby places within 5km
    const nearbyPlaces = DataService.getNearbyPlaces(
        userLocation.lat, 
        userLocation.lng, 
        5, // 5km radius
        currentCity
    );
    
    // Save to localStorage for later use
    StorageHelper.saveNearbyPlaces(nearbyPlaces);
    
    // Display places
    displayPlaces(nearbyPlaces);
    
    // Add markers to map
    addPlaceMarkers(nearbyPlaces);
    
    showToast(`Found ${nearbyPlaces.length} places nearby`, 'success');
}

function displayPlaces(places) {
    const placesList = document.getElementById('placesList');
    
    if (places.length === 0) {
        placesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-map-pin fa-3x"></i>
                <p>No places found within 5km radius</p>
                <p class="small-text">Try moving to a different location or refresh</p>
            </div>
        `;
        return;
    }
    
    placesList.innerHTML = places.map(place => createPlaceCard(place)).join('');
    
    // Add event listeners to "Add to Plan" buttons
    document.querySelectorAll('.add-to-plan-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const placeId = this.dataset.placeId;
            const place = places.find(p => p.id === placeId);
            addToPlan(place);
        });
    });
}

function createPlaceCard(place) {
    const placeType = place.type || place.category || 'place';
    const icon = getPlaceIcon(placeType);
    
    return `
        <div class="place-card">
            <div class="place-card-header">
                <div class="place-icon">${icon}</div>
                <div class="place-info">
                    <h4>${place.name}</h4>
                    <div class="place-meta">
                        <span class="place-type">${getPlaceTypeLabel(placeType)}</span>
                        <span class="place-rating">⭐ ${place.rating || '4.0'}</span>
                        <span class="place-distance">${place.distanceFormatted || 'Nearby'}</span>
                    </div>
                </div>
            </div>
            
            <div class="place-card-body">
                <p>${place.description || 'No description available'}</p>
                
                <div class="place-details">
                    ${place.estimated_cost ? `<div class="detail"><i class="fas fa-rupee-sign"></i> ${place.estimated_cost}</div>` : ''}
                    ${place.estimated_time ? `<div class="detail"><i class="fas fa-clock"></i> ${place.estimated_time} min</div>` : ''}
                    ${place.cuisine ? `<div class="detail"><i class="fas fa-utensils"></i> ${place.cuisine}</div>` : ''}
                </div>
            </div>
            
            <div class="place-card-footer">
                <button class="btn btn-primary btn-small add-to-plan-btn" data-place-id="${place.id}">
                    <i class="fas fa-plus"></i> Add to Today's Plan
                </button>
                <button class="btn btn-secondary btn-small view-on-map-btn" data-lat="${place.lat}" data-lng="${place.lng}">
                    <i class="fas fa-map"></i> View on Map
                </button>
            </div>
        </div>
    `;
}

function getPlaceTypeLabel(type) {
    const labels = {
        'history': 'Historical Site',
        'nature': 'Nature Spot',
        'adventure': 'Adventure',
        'food': 'Food & Dining',
        'shopping': 'Shopping',
        'hotel': 'Hotel/Hostel',
        'restaurant': 'Restaurant',
        'tourist': 'Tourist Spot'
    };
    return labels[type] || type;
}

function addPlaceMarkers(places) {
    places.forEach(place => {
        const markerColor = getMarkerColorForType(place.type || place.category);
        
        const marker = L.marker([place.lat, place.lng], {
            icon: L.divIcon({
                className: 'place-marker',
                html: `<div style="background-color: ${markerColor}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
                iconSize: [16, 16]
            })
        }).addTo(map);
        
        marker.bindPopup(`
            <b>${place.name}</b><br/>
            <small>${getPlaceTypeLabel(place.type || place.category)}</small><br/>
            <small>${place.distanceFormatted} away</small>
        `);
        
        placesMarkers.push(marker);
        
        // Add click event to view on map button
        setTimeout(() => {
            const viewButtons = document.querySelectorAll(`.view-on-map-btn[data-lat="${place.lat}"][data-lng="${place.lng}"]`);
            viewButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    map.setView([place.lat, place.lng], 15);
                    marker.openPopup();
                });
            });
        }, 100);
    });
}

function getMarkerColorForType(type) {
    const colors = {
        'history': '#f72585',
        'nature': '#4cc9f0',
        'adventure': '#f8961e',
        'food': '#7209b7',
        'shopping': '#4361ee',
        'hotel': '#2ec4b6',
        'restaurant': '#e71d36'
    };
    return colors[type] || '#6c757d';
}

function addToPlan(place) {
    // Get current trip data
    const tripData = StorageHelper.getTripData();
    
    if (!tripData) {
        showToast('Please create a trip plan first', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
    
    // Get current day (default to day 1 for simplicity)
    const currentDay = 1;
    
    // Determine time slot based on current time or place type
    const currentHour = new Date().getHours();
    let timeSlot = 'evening'; // default
    
    if (currentHour < 12) {
        timeSlot = 'morning';
    } else if (currentHour < 16) {
        timeSlot = 'afternoon';
    }
    
    // Add to itinerary
    if (!tripData.itinerary.days[currentDay - 1]) {
        tripData.itinerary.days[currentDay - 1] = {
            day: currentDay,
            [timeSlot]: []
        };
    }
    
    if (!tripData.itinerary.days[currentDay - 1][timeSlot]) {
        tripData.itinerary.days[currentDay - 1][timeSlot] = [];
    }
    
    // Check if place already exists in plan
    const existingPlace = tripData.itinerary.days[currentDay - 1][timeSlot].find(p => p.id === place.id);
    if (existingPlace) {
        showToast('This place is already in your plan', 'warning');
        return;
    }
    
    // Add place to plan
    tripData.itinerary.days[currentDay - 1][timeSlot].push(place);
    
    // Save updated trip data
    StorageHelper.saveTripData(tripData);
    
    showToast(`Added "${place.name}" to Day ${currentDay} ${timeSlot} plan`, 'success');
}

function filterPlaces() {
    const filterType = document.getElementById('filterType').value;
    const places = StorageHelper.getNearbyPlaces();
    
    if (filterType === 'all') {
        displayPlaces(places);
    } else {
        const filteredPlaces = places.filter(place => {
            const placeType = place.type || place.category;
            if (filterType === 'tourist') return !['hotel', 'restaurant'].includes(placeType);
            if (filterType === 'restaurant') return placeType === 'restaurant' || place.category === 'food';
            if (filterType === 'hotel') return placeType === 'hotel';
            return true;
        });
        displayPlaces(filteredPlaces);
    }
}

function refreshLocation() {
    showToast('Refreshing location...', 'info');
    getUserLocation();
}

function initMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function() {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        });
        
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                navLinks.style.display = 'flex';
            } else {
                navLinks.style.display = 'none';
            }
        });
        
        if (window.innerWidth <= 768) {
            navLinks.style.display = 'none';
        }
    }
}