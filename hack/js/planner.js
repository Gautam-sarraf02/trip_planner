// Trip Planner - Handles the main trip planning form

document.addEventListener('DOMContentLoaded', function() {
    const tripForm = document.getElementById('tripForm');
    const loadDemoBtn = document.getElementById('loadDemo');
    
    if (tripForm) {
        tripForm.addEventListener('submit', handleTripSubmit);
    }
    
    if (loadDemoBtn) {
        loadDemoBtn.addEventListener('click', loadDemoData);
    }
    
    // Initialize mobile menu toggle
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        });
        
        // Handle window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                navLinks.style.display = 'flex';
            } else {
                navLinks.style.display = 'none';
            }
        });
        
        // Set initial state
        if (window.innerWidth <= 768) {
            navLinks.style.display = 'none';
        }
    }
});

function handleTripSubmit(event) {
    event.preventDefault();
    
    const city = document.getElementById('city').value;
    const budget = parseInt(document.getElementById('budget').value);
    const days = parseInt(document.getElementById('days').value);
    
    // Get selected preferences
    const preferenceCheckboxes = document.querySelectorAll('input[name="preferences"]:checked');
    const preferences = Array.from(preferenceCheckboxes).map(cb => cb.value);
    
    if (!city || !budget || !days) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    if (preferences.length === 0) {
        showToast('Please select at least one preference', 'error');
        return;
    }
    
    // Save trip data
    const tripData = {
        city: city,
        budget: budget,
        days: days,
        preferences: preferences,
        createdAt: new Date().toISOString(),
        itinerary: generateItinerary(city, budget, days, preferences)
    };
    
    StorageHelper.saveTripData(tripData);
    showToast('Trip plan generated successfully!', 'success');
    
    // Redirect to itinerary page
    setTimeout(() => {
        window.location.href = 'itinerary.html';
    }, 1500);
}

function generateItinerary(city, budget, days, preferences) {
    // Calculate per-day budget breakdown
    const perDayBudget = budget / days;
    
    const budgetBreakdown = {
        stay: perDayBudget * 0.40,
        food: perDayBudget * 0.25,
        transport: perDayBudget * 0.20,
        activities: perDayBudget * 0.10,
        buffer: perDayBudget * 0.05
    };
    
    // Get city data
    const cityData = DataService.getCityData(city);
    
    // Filter places based on preferences
    const filteredTouristPlaces = DataService.filterPlacesByCategory(cityData.touristPlaces, preferences);
    const filteredRestaurants = preferences.includes('food') ? cityData.restaurants : [];
    
    // Select hotel (cheapest for student budget)
    const selectedHotel = cityData.hotels.reduce((cheapest, hotel) => {
        return (!cheapest || hotel.price_per_night < cheapest.price_per_night) ? hotel : cheapest;
    }, null);
    
    // Create day-by-day itinerary
    const itinerary = [];
    
    for (let day = 1; day <= days; day++) {
        const dayItinerary = {
            day: day,
            budget: budgetBreakdown,
            hotel: selectedHotel,
            morning: [],
            afternoon: [],
            evening: []
        };
        
        // Distribute tourist places across days
        const placesPerDay = Math.max(1, Math.floor(filteredTouristPlaces.length / days));
        const dayPlaces = filteredTouristPlaces.slice((day - 1) * placesPerDay, day * placesPerDay);
        
        // Assign places to time slots
        dayPlaces.forEach((place, index) => {
            if (index === 0) dayItinerary.morning.push(place);
            else if (index === 1) dayItinerary.afternoon.push(place);
            else dayItinerary.evening.push(place);
        });
        
        // Add restaurants for lunch and dinner
        if (filteredRestaurants.length > 0) {
            const lunchRestaurant = filteredRestaurants[day % filteredRestaurants.length];
            const dinnerRestaurant = filteredRestaurants[(day + 1) % filteredRestaurants.length];
            
            if (!dayItinerary.afternoon.some(p => p.type === 'restaurant')) {
                dayItinerary.afternoon.push({ ...lunchRestaurant, type: 'restaurant', meal: 'lunch' });
            }
            
            if (!dayItinerary.evening.some(p => p.type === 'restaurant')) {
                dayItinerary.evening.push({ ...dinnerRestaurant, type: 'restaurant', meal: 'dinner' });
            }
        }
        
        // Add local transport estimate
        dayItinerary.transport = {
            type: 'Local Transport',
            estimated_cost: budgetBreakdown.transport,
            description: 'Auto/Taxi for day travel'
        };
        
        itinerary.push(dayItinerary);
    }
    
    // Calculate total costs
    const totalCosts = {
        accommodation: selectedHotel ? selectedHotel.price_per_night * days : 0,
        food: budgetBreakdown.food * days,
        transport: budgetBreakdown.transport * days,
        activities: budgetBreakdown.activities * days,
        buffer: budgetBreakdown.buffer * days,
        total: budget
    };
    
    return {
        days: itinerary,
        budgetBreakdown: budgetBreakdown,
        totalCosts: totalCosts,
        summary: {
            city: city,
            totalBudget: budget,
            totalDays: days,
            preferences: preferences,
            estimatedTotal: totalCosts.total
        }
    };
}

function loadDemoData() {
    document.getElementById('city').value = 'Delhi';
    document.getElementById('budget').value = '8000';
    document.getElementById('days').value = '3';
    
    // Check all preferences
    document.querySelectorAll('input[name="preferences"]').forEach(cb => {
        cb.checked = true;
    });
    
    showToast('Demo data loaded! Click Generate Itinerary to continue.', 'info');
}