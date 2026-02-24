// ===== STORAGE HELPER FUNCTIONS =====
class StorageHelper {
    // Trip data
    static saveTripData(data) {
        localStorage.setItem('tripData', JSON.stringify(data));
    }

    static getTripData() {
        const data = localStorage.getItem('tripData');
        return data ? JSON.parse(data) : null;
    }

    static clearTripData() {
        localStorage.removeItem('tripData');
    }

    // Points
    static getPoints() {
        return parseInt(localStorage.getItem('points')) || 0;
    }

    static addPoints(points) {
        const current = this.getPoints();
        const newTotal = current + points;
        localStorage.setItem('points', newTotal.toString());
        this.checkCouponUnlocks(newTotal);
        return newTotal;
    }

    // Check-ins
    static saveCheckIn(day, spotId) {
        const checkIns = this.getCheckIns();
        const key = `${day}_${spotId}`;
        if (!checkIns.includes(key)) {
            checkIns.push(key);
            localStorage.setItem('checkIns', JSON.stringify(checkIns));
            return true;
        }
        return false;
    }

    static getCheckIns() {
        const checkIns = localStorage.getItem('checkIns');
        return checkIns ? JSON.parse(checkIns) : [];
    }

    // Coupons
    static getCoupons() {
        return JSON.parse(localStorage.getItem('coupons')) || [];
    }

    static saveCoupon(coupon) {
        const coupons = this.getCoupons();
        coupons.push(coupon);
        localStorage.setItem('coupons', JSON.stringify(coupons));
    }

    static updateCoupon(couponId, updates) {
        const coupons = this.getCoupons();
        const index = coupons.findIndex(c => c.id === couponId);
        if (index !== -1) {
            coupons[index] = { ...coupons[index], ...updates };
            localStorage.setItem('coupons', JSON.stringify(coupons));
        }
    }

    static checkCouponUnlocks(points) {
        const coupons = this.getCoupons();
        const unlockedThresholds = coupons.map(c => c.threshold);
        
        const thresholds = [100, 200, 400];
        thresholds.forEach(threshold => {
            if (points >= threshold && !unlockedThresholds.includes(threshold)) {
                this.generateCoupon(threshold);
            }
        });
    }

    static generateCoupon(threshold) {
        const couponData = {
            100: { title: '₹50 OFF', discount: '₹50 OFF any purchase' },
            200: { title: '₹150 OFF', discount: '₹150 OFF on shopping' },
            400: { title: 'FREE Snack', discount: 'Free snack at any café' }
        };

        const coupon = {
            id: Date.now().toString(),
            title: couponData[threshold].title,
            code: `TRIP${threshold}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
            status: 'active',
            created_at: new Date().toISOString(),
            expiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            threshold: threshold,
            discount: couponData[threshold].discount
        };

        this.saveCoupon(coupon);
        showToast(`🎉 New coupon unlocked: ${coupon.title}!`, 'success');
    }

    // Redemptions
    static saveRedemption(redemption) {
        const redemptions = this.getRedemptions();
        redemptions.push(redemption);
        localStorage.setItem('redemptions', JSON.stringify(redemptions));
    }

    static getRedemptions() {
        return JSON.parse(localStorage.getItem('redemptions')) || [];
    }

    // Nearby places (saved for later)
    static saveNearbyPlaces(places) {
        localStorage.setItem('nearbyPlaces', JSON.stringify(places));
    }

    static getNearbyPlaces() {
        return JSON.parse(localStorage.getItem('nearbyPlaces')) || [];
    }
}

// ===== GEOLOCATION FUNCTIONS =====
class GeolocationHelper {
    static getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by your browser'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                position => resolve(position),
                error => reject(error),
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        });
    }

    static async getLocationWithFallback() {
        try {
            const position = await this.getCurrentPosition();
            return {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy
            };
        } catch (error) {
            console.warn('Geolocation failed:', error.message);
            // Return default location (Delhi)
            return {
                lat: 28.6139,
                lng: 77.2090,
                accuracy: 5000,
                isFallback: true
            };
        }
    }
}

// ===== DISTANCE CALCULATION =====
class DistanceCalculator {
    static toRadians(degrees) {
        return degrees * Math.PI / 180;
    }

    // Haversine formula to calculate distance between two points in meters
    static calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371000; // Earth's radius in meters
        const φ1 = this.toRadians(lat1);
        const φ2 = this.toRadians(lat2);
        const Δφ = this.toRadians(lat2 - lat1);
        const Δλ = this.toRadians(lng2 - lng1);

        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                 Math.cos(φ1) * Math.cos(φ2) *
                 Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

        return R * c;
    }

    static isWithinRadius(lat1, lng1, lat2, lng2, radiusMeters = 150) {
        const distance = this.calculateDistance(lat1, lng1, lat2, lng2);
        return distance <= radiusMeters;
    }

    static formatDistance(meters) {
        if (meters < 1000) {
            return `${Math.round(meters)}m`;
        }
        return `${(meters / 1000).toFixed(1)}km`;
    }
}

// ===== TOAST NOTIFICATIONS =====
class Toast {
    static show(message, type = 'info', duration = 3000) {
        // Create toast container if it doesn't exist
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            document.body.appendChild(container);
        }

        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            background: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 300px;
            max-width: 400px;
            animation: slideIn 0.3s ease;
            border-left: 4px solid ${this.getColor(type)};
        `;

        // Add icon based on type
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };

        toast.innerHTML = `
            <span style="font-size: 1.2em;">${icons[type] || icons.info}</span>
            <div style="flex: 1;">
                <strong style="display: block; margin-bottom: 4px; color: #333;">
                    ${type.charAt(0).toUpperCase() + type.slice(1)}
                </strong>
                <span style="color: #666; font-size: 0.9em;">${message}</span>
            </div>
            <button class="toast-close" style="background: none; border: none; font-size: 1.2em; cursor: pointer; color: #999;">
                &times;
            </button>
        `;

        // Add close button functionality
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            this.removeToast(toast);
        });

        // Add to container
        container.appendChild(toast);

        // Auto remove after duration
        setTimeout(() => {
            this.removeToast(toast);
        }, duration);

        return toast;
    }

    static removeToast(toast) {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    static getColor(type) {
        const colors = {
            success: '#4cc9f0',
            error: '#f72585',
            info: '#4361ee',
            warning: '#f8961e'
        };
        return colors[type] || colors.info;
    }
}

// Add CSS for toast animations
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(toastStyles);

// ===== HELPER FUNCTIONS =====
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

function generateUniqueId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export for use in other modules
window.StorageHelper = StorageHelper;
window.GeolocationHelper = GeolocationHelper;
window.DistanceCalculator = DistanceCalculator;
window.showToast = (message, type = 'info') => Toast.show(message, type);
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.generateUniqueId = generateUniqueId;

// Initialize storage on first load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize points if not set
    if (!localStorage.getItem('points')) {
        localStorage.setItem('points', '0');
    }
    
    // Initialize check-ins if not set
    if (!localStorage.getItem('checkIns')) {
        localStorage.setItem('checkIns', JSON.stringify([]));
    }
    
    // Initialize coupons if not set
    if (!localStorage.getItem('coupons')) {
        localStorage.setItem('coupons', JSON.stringify([]));
    }
    
    // Initialize redemptions if not set
    if (!localStorage.getItem('redemptions')) {
        localStorage.setItem('redemptions', JSON.stringify([]));
    }
});
// ===== MOBILE MENU INITIALIZATION =====
function initMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            navToggle.innerHTML = navLinks.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!navToggle.contains(event.target) && !navLinks.contains(event.target)) {
                navLinks.classList.remove('active');
                navToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
        
        // Close menu on link click
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                navToggle.innerHTML = '<i class="fas fa-bars"></i>';
            });
        });
        
        // Handle window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                navLinks.classList.remove('active');
                navToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    }
}

// Initialize mobile menu on page load
document.addEventListener('DOMContentLoaded', function() {
    initMobileMenu();
});