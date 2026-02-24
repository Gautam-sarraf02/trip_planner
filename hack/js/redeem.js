// Redeem Coupons Page - Find nearby stores and redeem coupons

let map = null;
let userLocation = null;
let selectedCoupon = null;
let selectedStore = null;

document.addEventListener('DOMContentLoaded', function() {
    // Initialize mobile menu
    initMobileMenu();
    
    // Check if user has active coupons
    checkCoupons();
    
    // Set up event listeners
    document.getElementById('getLocationBtn').addEventListener('click', getUserLocation);
    
    // Get location automatically if possible
    getUserLocation();
});

function checkCoupons() {
    const coupons = StorageHelper.getCoupons();
    const activeCoupons = coupons.filter(coupon => 
        coupon.status === 'active' && new Date(coupon.expiry) > new Date()
    );
    
    if (activeCoupons.length === 0) {
        document.getElementById('noCoupons').style.display = 'block';
        document.getElementById('redeemContent').style.display = 'none';
        return;
    }
    
    document.getElementById('noCoupons').style.display = 'none';
    document.getElementById('redeemContent').style.display = 'block';
    
    // Display available coupons
    displayCoupons(activeCoupons);
}

function displayCoupons(coupons) {
    const container = document.getElementById('availableCoupons');
    
    container.innerHTML = coupons.map(coupon => `
        <div class="coupon-select-card ${selectedCoupon?.id === coupon.id ? 'selected' : ''}" 
             data-coupon-id="${coupon.id}">
            <div class="coupon-select-header">
                <div class="coupon-select-title">
                    <h4>${coupon.title}</h4>
                    <span class="badge badge-success">Active</span>
                </div>
                <div class="coupon-select-code">
                    <code>${coupon.code}</code>
                </div>
            </div>
            
            <div class="coupon-select-body">
                <p>${coupon.discount || 'Discount coupon'}</p>
                <div class="coupon-expiry">
                    <i class="fas fa-clock"></i>
                    <span>Expires ${formatDate(coupon.expiry)}</span>
                </div>
            </div>
            
            <div class="coupon-select-footer">
                <button class="btn btn-primary btn-small select-coupon-btn" data-coupon-id="${coupon.id}">
                    ${selectedCoupon?.id === coupon.id ? '✓ Selected' : 'Select'}
                </button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners to select buttons
    document.querySelectorAll('.select-coupon-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const couponId = this.dataset.couponId;
            const coupon = coupons.find(c => c.id === couponId);
            selectCoupon(coupon);
        });
    });
    
    // Auto-select first coupon if none selected
    if (!selectedCoupon && coupons.length > 0) {
        selectCoupon(coupons[0]);
    }
}

function selectCoupon(coupon) {
    selectedCoupon = coupon;
    
    // Update UI
    document.querySelectorAll('.coupon-select-card').forEach(card => {
        card.classList.remove('selected');
        if (card.dataset.couponId === coupon.id) {
            card.classList.add('selected');
            const btn = card.querySelector('.select-coupon-btn');
            if (btn) btn.textContent = '✓ Selected';
        } else {
            const btn = card.querySelector('.select-coupon-btn');
            if (btn) btn.textContent = 'Select';
        }
    });
    
    // Load stores if we have location
    if (userLocation) {
        loadNearbyStores();
    }
}

async function getUserLocation() {
    try {
        showToast('Getting your location...', 'info');
        
        const position = await GeolocationHelper.getCurrentPosition();
        userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
        };
        
        // Update UI
        document.getElementById('locationStatus').style.display = 'none';
        document.getElementById('locationInfo').style.display = 'block';
        
        // Initialize map
        initializeMap();
        
        // Load nearby stores
        loadNearbyStores();
        
        showToast('Location detected successfully!', 'success');
        
    } catch (error) {
        console.error('Error getting location:', error);
        showToast(`Location error: ${error.message}`, 'error');
        
        // Use fallback location
        userLocation = await GeolocationHelper.getLocationWithFallback();
        
        document.getElementById('locationStatus').style.display = 'none';
        document.getElementById('locationInfo').style.display = 'block';
        
        if (!map) {
            initializeMap();
            loadNearbyStores();
        }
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
    L.marker([userLocation.lat, userLocation.lng], {
        icon: L.divIcon({
            className: 'user-marker',
            html: '<div style="background-color: #4361ee; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20]
        })
    }).addTo(map).bindPopup('<b>You are here</b>').openPopup();
}

function loadNearbyStores() {
    if (!userLocation) return;
    
    // Get current city from trip data
    const tripData = StorageHelper.getTripData();
    const currentCity = tripData ? tripData.city : null;
    
    // Get all partner stores
    let allStores = [];
    if (currentCity) {
        allStores = DataService.getPartnerStores(currentCity);
    } else {
        // If no trip data, show stores from all cities
        const cities = ['Delhi', 'Jaipur', 'Manali'];
        cities.forEach(city => {
            allStores = allStores.concat(DataService.getPartnerStores(city));
        });
    }
    
    // Calculate distance and filter (within 10km)
    const nearbyStores = allStores.map(store => {
        const distance = DistanceCalculator.calculateDistance(
            userLocation.lat,
            userLocation.lng,
            store.lat,
            store.lng
        );
        
        return {
            ...store,
            distance: distance,
            distanceFormatted: DistanceCalculator.formatDistance(distance)
        };
    })
    .filter(store => store.distance <= 10000) // 10km radius
    .sort((a, b) => a.distance - b.distance);
    
    // Display stores
    displayStores(nearbyStores);
    
    // Add markers to map
    addStoreMarkers(nearbyStores);
}

function displayStores(stores) {
    const storesList = document.getElementById('storesList');
    
    if (stores.length === 0) {
        storesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-store-slash fa-3x"></i>
                <p>No partner stores found nearby</p>
                <p class="small-text">Try moving to a different location</p>
            </div>
        `;
        return;
    }
    
    storesList.innerHTML = stores.map(store => createStoreCard(store)).join('');
    
    // Add event listeners to redeem buttons
    document.querySelectorAll('.redeem-at-store-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const storeId = this.dataset.storeId;
            const store = stores.find(s => s.id === storeId);
            selectStore(store);
        });
    });
}

function createStoreCard(store) {
    const isSelected = selectedStore?.id === store.id;
    
    return `
        <div class="store-card ${isSelected ? 'selected' : ''}" data-store-id="${store.id}">
            <div class="store-header">
                <div class="store-icon">
                    <i class="fas fa-store"></i>
                </div>
                <div class="store-info">
                    <h4>${store.name}</h4>
                    <div class="store-meta">
                        <span class="store-category">${store.category}</span>
                        <span class="store-rating">⭐ ${store.rating || '4.0'}</span>
                        <span class="store-distance">${store.distanceFormatted}</span>
                    </div>
                </div>
            </div>
            
            <div class="store-body">
                <p>${store.offers ? store.offers.join(', ') : 'Partner store'}</p>
                
                <div class="store-actions">
                    ${selectedCoupon ? `
                        <button class="btn ${isSelected ? 'btn-success' : 'btn-primary'} redeem-at-store-btn" 
                                data-store-id="${store.id}">
                            <i class="fas fa-ticket-alt"></i>
                            ${isSelected ? '✓ Selected' : 'Redeem Here'}
                        </button>
                    ` : `
                        <button class="btn btn-secondary" disabled>
                            <i class="fas fa-ticket-alt"></i>
                            Select a coupon first
                        </button>
                    `}
                </div>
            </div>
        </div>
    `;
}

function addStoreMarkers(stores) {
    if (!map) return;
    
    // Clear existing markers (except user marker)
    map.eachLayer(layer => {
        if (layer instanceof L.Marker && !layer._popup || !layer._popup || layer._popup._content !== '<b>You are here</b>') {
            map.removeLayer(layer);
        }
    });
    
    // Add store markers
    stores.forEach(store => {
        const marker = L.marker([store.lat, store.lng], {
            icon: L.divIcon({
                className: 'store-marker',
                html: '<div style="background-color: #7209b7; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
                iconSize: [16, 16]
            })
        }).addTo(map);
        
        marker.bindPopup(`
            <b>${store.name}</b><br/>
            <small>${store.category}</small><br/>
            <small>${store.distanceFormatted} away</small>
        `);
        
        // Add click event to select store
        marker.on('click', () => {
            selectStore(store);
            
            // Highlight corresponding card
            document.querySelectorAll('.store-card').forEach(card => {
                card.classList.remove('selected');
                if (card.dataset.storeId === store.id) {
                    card.classList.add('selected');
                    const btn = card.querySelector('.redeem-at-store-btn');
                    if (btn) btn.textContent = '✓ Selected';
                    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                } else {
                    const btn = card.querySelector('.redeem-at-store-btn');
                    if (btn) btn.textContent = 'Redeem Here';
                }
            });
        });
    });
}

function selectStore(store) {
    selectedStore = store;
    
    // Update UI
    document.querySelectorAll('.store-card').forEach(card => {
        card.classList.remove('selected');
        if (card.dataset.storeId === store.id) {
            card.classList.add('selected');
            const btn = card.querySelector('.redeem-at-store-btn');
            if (btn) btn.textContent = '✓ Selected';
        } else {
            const btn = card.querySelector('.redeem-at-store-btn');
            if (btn) btn.textContent = 'Redeem Here';
        }
    });
    
    // Show redeem confirmation
    showRedeemConfirmation();
}

function showRedeemConfirmation() {
    if (!selectedCoupon || !selectedStore) return;
    
    // Create confirmation modal
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-gift"></i> Confirm Redemption</h3>
                <button class="modal-close">&times;</button>
            </div>
            
            <div class="modal-body">
                <div class="confirmation-details">
                    <div class="detail-item">
                        <strong>Coupon:</strong>
                        <span>${selectedCoupon.title} (${selectedCoupon.code})</span>
                    </div>
                    <div class="detail-item">
                        <strong>Store:</strong>
                        <span>${selectedStore.name}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Distance:</strong>
                        <span>${selectedStore.distanceFormatted}</span>
                    </div>
                    <div class="detail-item">
                        <strong>Offer:</strong>
                        <span>${selectedCoupon.discount}</span>
                    </div>
                </div>
                
                <div class="confirmation-note">
                    <i class="fas fa-info-circle"></i>
                    <p>Show this coupon code to store staff to redeem your offer.</p>
                </div>
            </div>
            
            <div class="modal-footer">
                <button class="btn btn-secondary" id="cancelRedeem">Cancel</button>
                <button class="btn btn-success" id="confirmRedeem">
                    <i class="fas fa-check"></i> Confirm Redemption
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add event listeners
    modal.querySelector('.modal-close').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.querySelector('#cancelRedeem').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.querySelector('#confirmRedeem').addEventListener('click', () => {
        redeemCoupon();
        document.body.removeChild(modal);
    });
    
    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function redeemCoupon() {
    if (!selectedCoupon || !selectedStore) return;
    
    // Update coupon status
    StorageHelper.updateCoupon(selectedCoupon.id, {
        status: 'used',
        used_at: new Date().toISOString(),
        redeemed_at_store: selectedStore.name
    });
    
    // Save redemption record
    const redemption = {
        id: generateUniqueId(),
        coupon_id: selectedCoupon.id,
        coupon_title: selectedCoupon.title,
        store_name: selectedStore.name,
        store_location: `${selectedStore.lat}, ${selectedStore.lng}`,
        redeemed_at: new Date().toISOString(),
        points_used: selectedCoupon.threshold || 0
    };
    
    StorageHelper.saveRedemption(redemption);
    
    // Show success message
    showToast(`✅ Coupon redeemed successfully at ${selectedStore.name}!`, 'success');
    
    // Reset selections
    selectedCoupon = null;
    selectedStore = null;
    
    // Refresh display
    setTimeout(() => {
        checkCoupons();
        if (userLocation) {
            loadNearbyStores();
        }
    }, 1000);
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