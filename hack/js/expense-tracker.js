// Expense Tracker - Track daily expenses during trip

let currentExpenses = [];
let tripData = null;

document.addEventListener('DOMContentLoaded', function() {
    // Load trip data
    tripData = StorageHelper.getTripData();
    
    if (!tripData) {
        document.getElementById('noTripWarning').style.display = 'block';
        document.getElementById('expenseContent').style.display = 'none';
        return;
    }
    
    document.getElementById('expenseContent').style.display = 'block';
    
    // Load saved expenses
    loadExpenses();
    
    // Display trip summary
    displayTripSummary();
    
    // Display today's budget
    displayTodayBudget();
    
    // Display expense history
    displayExpenses();
});

function loadExpenses() {
    const saved = localStorage.getItem('tripExpenses');
    currentExpenses = saved ? JSON.parse(saved) : [];
}

function saveExpenses() {
    localStorage.setItem('tripExpenses', JSON.stringify(currentExpenses));
}

function displayTripSummary() {
    const totalBudget = tripData.budget;
    const totalSpent = calculateTotalSpent();
    const remaining = totalBudget - totalSpent;
    const daysLeft = calculateDaysLeft();
    
    document.getElementById('totalBudget').textContent = formatCurrency(totalBudget);
    document.getElementById('totalSpent').textContent = formatCurrency(totalSpent);
    document.getElementById('remainingBudget').textContent = formatCurrency(remaining);
    document.getElementById('daysLeft').textContent = daysLeft;
    
    // Color code remaining budget
    const remainingEl = document.getElementById('remainingBudget');
    if (remaining < 0) {
        remainingEl.style.color = '#f72585';
    } else if (remaining < totalBudget * 0.2) {
        remainingEl.style.color = '#f8961e';
    } else {
        remainingEl.style.color = 'white';
    }
}

function calculateTotalSpent() {
    return currentExpenses.reduce((sum, exp) => sum + exp.amount, 0);
}

function calculateDaysLeft() {
    if (!tripData || !tripData.startedAt) return tripData.days;
    
    const startDate = new Date(tripData.startedAt);
    const today = new Date();
    const daysPassed = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
    return Math.max(0, tripData.days - daysPassed);
}

function displayTodayBudget() {
    const perDayBudget = tripData.budget / tripData.days;
    const todayExpenses = getTodayExpenses();
    const todaySpent = todayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    
    document.getElementById('todaySpent').textContent = todaySpent;
    document.getElementById('todayLimit').textContent = Math.round(perDayBudget);
    
    const progressPercent = (todaySpent / perDayBudget) * 100;
    document.getElementById('expenseProgress').style.width = `${Math.min(progressPercent, 100)}%`;
    
    if (progressPercent > 100) {
        document.getElementById('expenseProgress').style.background = 'linear-gradient(90deg, #f72585 0%, #b5179e 100%)';
    }
    
    // Category limits (based on budget breakdown)
    const breakdown = tripData.itinerary.budgetBreakdown;
    
    document.getElementById('foodLimit').textContent = Math.round(breakdown.food);
    document.getElementById('transportLimit').textContent = Math.round(breakdown.transport);
    document.getElementById('activitiesLimit').textContent = Math.round(breakdown.activities);
    document.getElementById('shoppingLimit').textContent = Math.round(breakdown.activities * 0.5); // Estimated
    document.getElementById('accommodationLimit').textContent = Math.round(breakdown.stay);
    
    // Calculate category spending
    const categorySpent = {
        food: 0,
        transport: 0,
        activities: 0,
        shopping: 0,
        accommodation: 0,
        other: 0
    };
    
    currentExpenses.forEach(exp => {
        if (categorySpent.hasOwnProperty(exp.category)) {
            categorySpent[exp.category] += exp.amount;
        }
    });
    
    document.getElementById('foodSpent').textContent = categorySpent.food;
    document.getElementById('transportSpent').textContent = categorySpent.transport;
    document.getElementById('activitiesSpent').textContent = categorySpent.activities;
    document.getElementById('shoppingSpent').textContent = categorySpent.shopping;
    document.getElementById('accommodationSpent').textContent = categorySpent.accommodation;
    
    // Color code categories
    colorCodeCategory('food', categorySpent.food, breakdown.food);
    colorCodeCategory('transport', categorySpent.transport, breakdown.transport);
    colorCodeCategory('activities', categorySpent.activities, breakdown.activities);
    colorCodeCategory('shopping', categorySpent.shopping, breakdown.activities * 0.5);
    colorCodeCategory('accommodation', categorySpent.accommodation, breakdown.stay);
}

function colorCodeCategory(category, spent, limit) {
    const element = document.getElementById(`${category}Spent`).parentElement.parentElement;
    if (spent > limit) {
        element.classList.add('category-warning');
    } else {
        element.classList.remove('category-warning');
    }
}

function getTodayExpenses() {
    const today = new Date().toDateString();
    return currentExpenses.filter(exp => new Date(exp.date).toDateString() === today);
}

function displayExpenses() {
    const container = document.getElementById('expensesContainer');
    
    if (currentExpenses.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt fa-3x"></i>
                <p>No expenses yet. Add your first expense!</p>
            </div>
        `;
        return;
    }
    
    // Sort by date (newest first)
    const sorted = [...currentExpenses].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = sorted.map(exp => `
        <div class="expense-item">
            <div>
                <span class="category"><i class="fas ${getCategoryIcon(exp.category)}"></i> ${exp.category}</span>
                <div style="font-size: 0.9rem; color: #666;">
                    ${exp.description} • ${new Date(exp.date).toLocaleDateString()}
                </div>
            </div>
            <div class="amount">₹${exp.amount}</div>
            <div class="delete-btn" onclick="deleteExpense('${exp.id}')">
                <i class="fas fa-trash"></i>
            </div>
        </div>
    `).join('');
}

function getCategoryIcon(category) {
    const icons = {
        'food': 'fa-utensils',
        'transport': 'fa-car',
        'activities': 'fa-ticket-alt',
        'shopping': 'fa-shopping-bag',
        'accommodation': 'fa-bed',
        'other': 'fa-circle'
    };
    return icons[category] || 'fa-circle';
}

function addExpense() {
    const category = document.getElementById('expenseCategory').value;
    const amount = parseInt(document.getElementById('expenseAmount').value);
    const description = document.getElementById('expenseDescription').value;
    
    if (!amount || amount <= 0) {
        showToast('Please enter a valid amount', 'error');
        return;
    }
    
    if (!description) {
        showToast('Please enter a description', 'error');
        return;
    }
    
    const expense = {
        id: Date.now().toString(),
        category: category,
        amount: amount,
        description: description,
        date: new Date().toISOString(),
        day: calculateCurrentDay()
    };
    
    currentExpenses.push(expense);
    saveExpenses();
    
    // Clear form
    document.getElementById('expenseAmount').value = '';
    document.getElementById('expenseDescription').value = '';
    
    // Refresh displays
    displayTripSummary();
    displayTodayBudget();
    displayExpenses();
    
    showToast('Expense added successfully!', 'success');
    
    // Check if over budget
    checkBudgetAlerts();
}

function calculateCurrentDay() {
    if (!tripData || !tripData.startedAt) return 1;
    
    const startDate = new Date(tripData.startedAt);
    const today = new Date();
    const daysPassed = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
    return Math.min(daysPassed + 1, tripData.days);
}

function deleteExpense(id) {
    if (confirm('Delete this expense?')) {
        currentExpenses = currentExpenses.filter(exp => exp.id !== id);
        saveExpenses();
        
        // Refresh displays
        displayTripSummary();
        displayTodayBudget();
        displayExpenses();
        
        showToast('Expense deleted', 'info');
    }
}

function checkBudgetAlerts() {
    const totalSpent = calculateTotalSpent();
    const remaining = tripData.budget - totalSpent;
    
    if (remaining < 0) {
        showToast(`⚠️ You're over budget by ${formatCurrency(Math.abs(remaining))}!`, 'warning', 5000);
    } else if (remaining < tripData.budget * 0.1) {
        showToast(`⚠️ Only ${formatCurrency(remaining)} left! Spend wisely!`, 'warning', 4000);
    }
    
    // Check daily budget
    const perDayBudget = tripData.budget / tripData.days;
    const todaySpent = getTodayExpenses().reduce((sum, exp) => sum + exp.amount, 0);
    
    if (todaySpent > perDayBudget) {
        showToast(`⚠️ You've exceeded today's budget by ${formatCurrency(todaySpent - perDayBudget)}!`, 'warning', 4000);
    }
}

// Make functions global
window.addExpense = addExpense;
window.deleteExpense = deleteExpense;