// Itinerary Page - Displays generated itinerary

document.addEventListener('DOMContentLoaded', function() {
    const tripData = StorageHelper.getTripData();
    
    if (!tripData || !tripData.itinerary) {
        // No itinerary found, show empty state
        document.getElementById('noItinerary').style.display = 'block';
        document.getElementById('itineraryContent').style.display = 'none';
        return;
    }
    
    // Show itinerary content
    document.getElementById('noItinerary').style.display = 'none';
    document.getElementById('itineraryContent').style.display = 'block';
    
    // Display trip summary
    displayTripSummary(tripData);
    
    // Display budget breakdown
    displayBudgetBreakdown(tripData);
    
    // Display day-by-day itinerary
    displayDaysItinerary(tripData.itinerary);
    
    // Add event listeners
    document.getElementById('startTripBtn').addEventListener('click', startTrip);
    document.getElementById('saveItineraryBtn').addEventListener('click', saveItinerary);
    
    // Initialize mobile menu
    initMobileMenu();
});

function displayTripSummary(tripData) {
    document.getElementById('summaryCity').textContent = tripData.city;
    document.getElementById('summaryBudget').textContent = formatCurrency(tripData.budget);
    document.getElementById('summaryDays').textContent = tripData.days;
}

function displayBudgetBreakdown(tripData) {
    const perDayBudget = tripData.budget / tripData.days;
    const breakdown = tripData.itinerary.budgetBreakdown;
    
    document.getElementById('budgetStay').textContent = formatCurrency(breakdown.stay);
    document.getElementById('budgetFood').textContent = formatCurrency(breakdown.food);
    document.getElementById('budgetTransport').textContent = formatCurrency(breakdown.transport);
    document.getElementById('budgetActivities').textContent = formatCurrency(breakdown.activities);
    document.getElementById('budgetBuffer').textContent = formatCurrency(breakdown.buffer);
}

function displayDaysItinerary(itinerary) {
    const daysContainer = document.getElementById('daysContainer');
    daysContainer.innerHTML = '';
    
    itinerary.days.forEach(dayPlan => {
        const dayCard = createDayCard(dayPlan);
        daysContainer.appendChild(dayCard);
    });
}

function createDayCard(dayPlan) {
    const dayCard = document.createElement('div');
    dayCard.className = 'day-card';
    
    // Calculate total cost for the day
    const totalCost = dayPlan.budget.stay + dayPlan.budget.food + 
                      dayPlan.budget.transport + dayPlan.budget.activities + 
                      dayPlan.budget.buffer;
    
    const hotelCost = dayPlan.hotel ? dayPlan.hotel.price_per_night : 0;
    
    dayCard.innerHTML = `
        <div class="day-header">
            <h3><i class="fas fa-calendar-day"></i> Day ${dayPlan.day}</h3>
            <span class="day-budget">${formatCurrency(totalCost)}</span>
        </div>
        
        <div class="day-accommodation">
            <h4><i class="fas fa-hotel"></i> Accommodation</h4>
            <div class="accommodation-details">
                <div class="hotel-name">${dayPlan.hotel ? dayPlan.hotel.name : 'Not selected'}</div>
                <div class="hotel-cost">${formatCurrency(hotelCost)} / night</div>
            </div>
        </div>
        
        <div class="day-schedule">
            <div class="time-slot-card">
                <div class="time-slot-header">
                    <i class="fas fa-sun"></i>
                    <h4>Morning (9 AM - 12 PM)</h4>
                </div>
                <div class="time-slot-places" id="morning-${dayPlan.day}">
                    <!-- Morning places will be added dynamically -->
                </div>
            </div>
            
            <div class="time-slot-card">
                <div class="time-slot-header">
                    <i class="fas fa-cloud-sun"></i>
                    <h4>Afternoon (12 PM - 4 PM)</h4>
                </div>
                <div class="time-slot-places" id="afternoon-${dayPlan.day}">
                    <!-- Afternoon places will be added dynamically -->
                </div>
            </div>
            
            <div class="time-slot-card">
                <div class="time-slot-header">
                    <i class="fas fa-moon"></i>
                    <h4>Evening (4 PM - 8 PM)</h4>
                </div>
                <div class="time-slot-places" id="evening-${dayPlan.day}">
                    <!-- Evening places will be added dynamically -->
                </div>
            </div>
        </div>
        
        <div class="day-summary">
            <div class="summary-item">
                <span class="label">Estimated Food Cost:</span>
                <span class="value">${formatCurrency(dayPlan.budget.food)}</span>
            </div>
            <div class="summary-item">
                <span class="label">Transport Cost:</span>
                <span class="value">${formatCurrency(dayPlan.budget.transport)}</span>
            </div>
            <div class="summary-item total">
                <span class="label">Day Total:</span>
                <span class="value">${formatCurrency(totalCost)}</span>
            </div>
        </div>
    `;
    
    // Populate places for each time slot
    populatePlacesInSlot(`morning-${dayPlan.day}`, dayPlan.morning);
    populatePlacesInSlot(`afternoon-${dayPlan.day}`, dayPlan.afternoon);
    populatePlacesInSlot(`evening-${dayPlan.day}`, dayPlan.evening);
    
    return dayCard;
}

function populatePlacesInSlot(slotId, places) {
    const slotElement = document.getElementById(slotId);
    if (!slotElement) return;
    
    if (places.length === 0) {
        slotElement.innerHTML = '<div class="no-places">No activities scheduled</div>';
        return;
    }
    
    slotElement.innerHTML = places.map(place => `
        <div class="place-item">
            <div class="place-icon">
                ${getPlaceIcon(place.type || place.category)}
            </div>
            <div class="place-details">
                <div class="place-name">${place.name}</div>
                <div class="place-info">
                    <span class="place-type">${place.type || place.category}</span>
                    <span class="place-cost">${place.estimated_cost ? formatCurrency(place.estimated_cost) : 'Free'}</span>
                    ${place.estimated_time ? `<span class="place-time">${place.estimated_time} min</span>` : ''}
                </div>
                ${place.description ? `<div class="place-desc">${place.description}</div>` : ''}
            </div>
        </div>
    `).join('');
}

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

function startTrip() {
    // Save trip start time
    const tripData = StorageHelper.getTripData();
    tripData.startedAt = new Date().toISOString();
    StorageHelper.saveTripData(tripData);
    
    showToast('Trip started! You can now check in at locations.', 'success');
    
    // Redirect to trip page after a delay
    setTimeout(() => {
        window.location.href = 'trip.html';
    }, 1000);
}

function saveItinerary() {
    const tripData = StorageHelper.getTripData();
    
    // Create a downloadable JSON file
    const dataStr = JSON.stringify(tripData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `trip-itinerary-${tripData.city}-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('Itinerary saved as JSON file!', 'success');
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
