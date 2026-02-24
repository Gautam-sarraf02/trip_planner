// Wallet Page - Shows points and coupons

document.addEventListener('DOMContentLoaded', function() {
    // Initialize mobile menu
    initMobileMenu();
    
    // Load wallet data
    loadWalletData();
    
    // Event listeners
    document.getElementById('refreshCoupons').addEventListener('click', loadWalletData);
    
    // Check for new coupon unlocks
    const points = StorageHelper.getPoints();
    StorageHelper.checkCouponUnlocks(points);
});

function loadWalletData() {
    // Load points
    const points = StorageHelper.getPoints();
    updatePointsDisplay(points);
    
    // Load coupons
    const coupons = StorageHelper.getCoupons();
    displayCoupons(coupons);
    
    // Update progress
    updateProgressBar(points);
    updateNextMilestone(points);
}

function updatePointsDisplay(points) {
    document.getElementById('pointsBalance').textContent = points;
}

function updateProgressBar(points) {
    const progressBar = document.getElementById('walletProgress');
    
    // Calculate progress percentage (400 points is max for this demo)
    const progressPercent = Math.min((points / 400) * 100, 100);
    progressBar.style.width = `${progressPercent}%`;
    
    // Highlight reached milestones
    const milestones = document.querySelectorAll('.milestone');
    milestones.forEach(milestone => {
        const milestonePoints = parseInt(milestone.dataset.points);
        if (points >= milestonePoints) {
            milestone.classList.add('reached');
        } else {
            milestone.classList.remove('reached');
        }
    });
}

function updateNextMilestone(points) {
    const milestones = [100, 200, 400];
    const nextMilestone = milestones.find(m => m > points) || 400;
    document.getElementById('nextMilestone').textContent = nextMilestone;
}

function displayCoupons(coupons) {
    const couponsList = document.getElementById('couponsList');
    
    if (!coupons || coupons.length === 0) {
        couponsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-ticket-alt fa-3x"></i>
                <p>No coupons yet. Earn points by checking in at locations!</p>
                <a href="trip.html" class="btn btn-primary btn-small">
                    <i class="fas fa-suitcase-rolling"></i> Start Checking In
                </a>
            </div>
        `;
        return;
    }
    
    // Sort coupons by status (active first) and creation date (newest first)
    coupons.sort((a, b) => {
        if (a.status === 'active' && b.status !== 'active') return -1;
        if (a.status !== 'active' && b.status === 'active') return 1;
        return new Date(b.created_at) - new Date(a.created_at);
    });
    
    couponsList.innerHTML = coupons.map(coupon => createCouponCard(coupon)).join('');
    
    // Add copy code functionality
    document.querySelectorAll('.copy-code-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const code = this.dataset.code;
            copyToClipboard(code);
        });
    });
}

function createCouponCard(coupon) {
    const isActive = coupon.status === 'active';
    const expiryDate = new Date(coupon.expiry);
    const now = new Date();
    const isExpired = expiryDate < now;
    const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
    
    let statusBadge = '';
    if (isExpired) {
        statusBadge = '<span class="badge badge-danger">Expired</span>';
    } else if (!isActive) {
        statusBadge = '<span class="badge badge-secondary">Used</span>';
    } else {
        statusBadge = '<span class="badge badge-success">Active</span>';
    }
    
    let expiryText = '';
    if (isExpired) {
        expiryText = `Expired on ${formatDate(coupon.expiry)}`;
    } else if (daysLeft <= 7) {
        expiryText = `Expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`;
    } else {
        expiryText = `Expires ${formatDate(coupon.expiry)}`;
    }
    
    return `
        <div class="coupon-card ${!isActive || isExpired ? 'inactive' : ''}">
            <div class="coupon-header">
                <div class="coupon-title">
                    <h4>${coupon.title}</h4>
                    ${statusBadge}
                </div>
                <div class="coupon-discount">
                    <i class="fas fa-tag"></i>
                    <span>${coupon.discount || 'Discount coupon'}</span>
                </div>
            </div>
            
            <div class="coupon-body">
                <div class="coupon-code">
                    <code>${coupon.code}</code>
                    ${isActive && !isExpired ? `
                        <button class="btn btn-small copy-code-btn" data-code="${coupon.code}">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    ` : ''}
                </div>
                
                <div class="coupon-details">
                    <div class="detail">
                        <i class="fas fa-coins"></i>
                        <span>Unlocked at ${coupon.threshold} points</span>
                    </div>
                    <div class="detail">
                        <i class="fas fa-calendar"></i>
                        <span>${expiryText}</span>
                    </div>
                    ${coupon.used_at ? `
                        <div class="detail">
                            <i class="fas fa-check-circle"></i>
                            <span>Used on ${formatDate(coupon.used_at)}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
            
            <div class="coupon-footer">
                ${isActive && !isExpired ? `
                    <a href="redeem.html" class="btn btn-primary btn-small">
                        <i class="fas fa-store"></i> Redeem Now
                    </a>
                ` : `
                    <button class="btn btn-secondary btn-small" disabled>
                        <i class="fas fa-ban"></i> ${isExpired ? 'Expired' : 'Already Used'}
                    </button>
                `}
            </div>
        </div>
    `;
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => {
            showToast('Coupon code copied to clipboard!', 'success');
        })
        .catch(err => {
            console.error('Failed to copy: ', err);
            showToast('Failed to copy code', 'error');
        });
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