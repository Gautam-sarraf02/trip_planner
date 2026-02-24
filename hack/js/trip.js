// Trip Mode Page - Check-in at locations

let currentDay = 1;
let userLocation = null;

document.addEventListener('DOMContentLoaded', function() {
    const tripData = StorageHelper.getTripData();
    
    // Check if trip exists
    if (!tripData || !tripData.itinerary) {
        document.getElementById('noTrip').style.display = 'block';
        document.getElementById('tripContent').style.display = 'none';
        return;
    }
    
    // Show trip content
    document.getElementById('noTrip').style.display = 'none';
    document.getElementById('tripContent').style.display = 'block';
    
    // Initialize
    updatePointsDisplay();
    populateDaySelector(tripData);
    loadDayItinerary(currentDay);
    
    // Event listeners
    document.getElementById('daySelect').addEventListener('change', function() {
        currentDay = parseInt(this.value);
        loadDayItinerary(currentDay);
    });
    
    // Initialize mobile menu
    initMobileMenu();
});

function populateDaySelector(tripData) {
    const daySelect = document.getElementById('daySelect');
    daySelect.innerHTML = '';
    
    for (let i = 1; i <= tripData.days; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = `Day ${i}`;
        if (i === currentDay) option.selected = true;
        daySelect.appendChild(option);
    }
}

function loadDayItinerary(day) {
    const tripData = StorageHelper.getTripData();
    const dayPlan = tripData.itinerary.days[day - 1];
    
    if (!dayPlan) {
        showToast('No itinerary found for this day', 'warning');
        return;
    }
    
    // Display spots for each time slot
    displaySpots('morningSpots', dayPlan.morning || [], day);
    displaySpots('afternoonSpots', dayPlan.afternoon || [], day);
    displaySpots('eveningSpots', dayPlan.evening || [], day);
    
    // Update progress
    updateDayProgress(day);
}

function displaySpots(containerId, spots, day) {
    const container = document.getElementById(containerId);
    
    if (!spots || spots.length === 0) {
        container.innerHTML = `
            <div class="empty-spots">
                <i class="fas fa-calendar-times"></i>
                <p>No activities scheduled</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = spots.map(spot => createSpotCard(spot, day)).join('');
    
    // Add event listeners to check-in buttons
    container.querySelectorAll('.checkin-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
            const spotId = this.dataset.spotId;
            const spot = spots.find(s => s.id === spotId);
            await checkInAtSpot(spot, day);
        });
    });
}

function createSpotCard(spot, day) {
    const spotType = spot.type || spot.category || 'place';
    const icon = getPlaceIcon(spotType);
    
    // Check if already checked in
    const checkIns = StorageHelper.getCheckIns();
    const isCheckedIn = checkIns.includes(`${day}_${spot.id}`);
    
    return `
        <div class="spot-card ${isCheckedIn ? 'checked-in' : ''}">
            <div class="spot-header">
                <div class="spot-icon">${icon}</div>
                <div class="spot-info">
                    <h4>${spot.name}</h4>
                    <div class="spot-meta">
                        <span class="spot-type">${getPlaceTypeLabel(spotType)}</span>
                        ${spot.estimated_time ? `<span class="spot-time"><i class="fas fa-clock"></i> ${spot.estimated_time} min</span>` : ''}
                        ${spot.estimated_cost ? `<span class="spot-cost"><i class="fas fa-rupee-sign"></i> ${spot.estimated_cost}</span>` : ''}
                    </div>
                </div>
            </div>
            
            <div class="spot-body">
                <p>${spot.description || 'No description available'}</p>
                
                <div class="spot-details">
                    ${spot.opening_hours ? `
                        <div class="detail">
                            <i class="fas fa-door-open"></i>
                            <span>${spot.opening_hours}</span>
                        </div>
                    ` : ''}
                    
                    ${spot.lat && spot.lng ? `
                        <div class="detail">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>GPS: ${spot.lat.toFixed(4)}, ${spot.lng.toFixed(4)}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="spot-footer">
                <button class="btn ${isCheckedIn ? 'btn-success' : 'btn-primary'} checkin-btn" 
                        data-spot-id="${spot.id}"
                        ${isCheckedIn ? 'disabled' : ''}>
                    <i class="fas fa-${isCheckedIn ? 'check-circle' : 'location-dot'}"></i>
                    ${isCheckedIn ? 'Checked In' : 'Check In'}
                </button>
                
                ${spot.lat && spot.lng ? `
                    <button class="btn btn-secondary btn-small navigate-btn" 
                            data-lat="${spot.lat}" 
                            data-lng="${spot.lng}">
                        <i class="fas fa-directions"></i> Navigate
                    </button>
                ` : ''}
            </div>
        </div>
    `;
}

async function checkInAtSpot(spot, day) {
    if (!spot.lat || !spot.lng) {
        showToast('This location doesn\'t have GPS coordinates', 'error');
        return;
    }
    
    showToast('Getting your location for check-in...', 'info');
    
    try {
        // Get user's current location
        const position = await GeolocationHelper.getCurrentPosition();
        userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
        };
        
        // Check if within 150 meters
        const isWithinRadius = DistanceCalculator.isWithinRadius(
            userLocation.lat,
            userLocation.lng,
            spot.lat,
            spot.lng,
            150
        );
        
        if (isWithinRadius) {
            // Success! Save check-in
            const isNewCheckIn = StorageHelper.saveCheckIn(day, spot.id);
            
            if (isNewCheckIn) {
                // Add points
                const newPoints = StorageHelper.addPoints(20);
                
                // Check for day completion bonus
                const dayCompleted = checkDayCompletion(day);
                if (dayCompleted) {
                    StorageHelper.addPoints(50);
                    showToast(`🎉 Day ${day} completed! Bonus 50 points added!`, 'success');
                }
                
                showToast(`✅ Check-in successful! +20 points (Total: ${newPoints})`, 'success');
                
                // Refresh display
                loadDayItinerary(day);
                updatePointsDisplay();
            } else {
                showToast('You\'ve already checked in here', 'warning');
            }
        } else {
            // Calculate distance
            const distance = DistanceCalculator.calculateDistance(
                userLocation.lat,
                userLocation.lng,
                spot.lat,
                spot.lng
            );
            
            showToast(`You're ${DistanceCalculator.formatDistance(distance)} away. Get closer to check in!`, 'error');
        }
        
    } catch (error) {
        console.error('Check-in error:', error);
        showToast(`Location error: ${error.message}`, 'error');
        
        // For demo purposes, allow check-in without location
        if (confirm('Location permission denied. Would you like to check in anyway for demo purposes?')) {
            const isNewCheckIn = StorageHelper.saveCheckIn(day, spot.id);
            if (isNewCheckIn) {
                const newPoints = StorageHelper.addPoints(20);
                showToast(`Demo check-in successful! +20 points (Total: ${newPoints})`, 'success');
                loadDayItinerary(day);
                updatePointsDisplay();
            }
        }
    }
}

function checkDayCompletion(day) {
    const tripData = StorageHelper.getTripData();
    const dayPlan = tripData.itinerary.days[day - 1];
    
    if (!dayPlan) return false;
    
    // Get all spot IDs for this day
    const allSpots = [
        ...(dayPlan.morning || []),
        ...(dayPlan.afternoon || []),
        ...(dayPlan.evening || [])
    ].map(spot => spot.id);
    
    // Get check-ins for this day
    const checkIns = StorageHelper.getCheckIns();
    const dayCheckIns = checkIns.filter(checkIn => checkIn.startsWith(`${day}_`));
    
    // Check if all spots are checked in
    const daySpotIds = dayCheckIns.map(checkIn => checkIn.split('_')[1]);
    
    return allSpots.every(spotId => daySpotIds.includes(spotId));
}

function updateDayProgress(day) {
    const tripData = StorageHelper.getTripData();
    const dayPlan = tripData.itinerary.days[day - 1];
    
    if (!dayPlan) {
        document.getElementById('dayProgress').style.width = '0%';
        document.getElementById('checkedCount').textContent = '0';
        document.getElementById('totalSpots').textContent = '0';
        return;
    }
    
    // Count total spots
    const allSpots = [
        ...(dayPlan.morning || []),
        ...(dayPlan.afternoon || []),
        ...(dayPlan.evening || [])
    ];
    
    // Count checked spots
    const checkIns = StorageHelper.getCheckIns();
    const dayCheckIns = checkIns.filter(checkIn => checkIn.startsWith(`${day}_`));
    
    const checkedCount = dayCheckIns.length;
    const totalSpots = allSpots.length;
    
    // Update progress bar
    const progressPercent = totalSpots > 0 ? (checkedCount / totalSpots) * 100 : 0;
    document.getElementById('dayProgress').style.width = `${progressPercent}%`;
    
    // Update counts
    document.getElementById('checkedCount').textContent = checkedCount;
    document.getElementById('totalSpots').textContent = totalSpots;
}

function updatePointsDisplay() {
    const points = StorageHelper.getPoints();
    document.getElementById('currentPoints').textContent = points;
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

// Helper function from itinerary.js
function getPlaceIcon(type) {
    const icons = {
        'history': '<i class="fas fa-landmark"></i>',
        'nature': '<i class="fas fa-tree"></i>',
        'adventure': '<i class="fas fa-hiking"></i>',
        'food': '<i class="fas fa-utensils"></i>',
        'shopping': '<i class="fas fa-shopping-bag"></i>',
        'hotel': '<i class="fas fa-bed"></i>',
        'restaurant': '<i class="fas fa-utensils"></i>',
        'transport': '<i class="fas fa-car"></i>'
    };
    return icons[type] || '<i class="fas fa-map-marker-alt"></i>';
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