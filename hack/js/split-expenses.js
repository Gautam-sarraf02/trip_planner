// Split Expenses - Split bills with friends

let friends = [];
let expenses = [];

document.addEventListener('DOMContentLoaded', function() {
    loadData();
    displayFriends();
    displayExpenses();
    updateSettlements();
});

function loadData() {
    const savedFriends = localStorage.getItem('splitFriends');
    const savedExpenses = localStorage.getItem('splitExpenses');
    
    friends = savedFriends ? JSON.parse(savedFriends) : [];
    expenses = savedExpenses ? JSON.parse(savedExpenses) : [];
}

function saveData() {
    localStorage.setItem('splitFriends', JSON.stringify(friends));
    localStorage.setItem('splitExpenses', JSON.stringify(expenses));
}

function addFriend() {
    const nameInput = document.getElementById('friendName');
    const name = nameInput.value.trim();
    
    if (!name) {
        showToast('Please enter a name', 'error');
        return;
    }
    
    const friend = {
        id: Date.now().toString(),
        name: name,
        balance: 0,
        avatar: name.charAt(0).toUpperCase()
    };
    
    friends.push(friend);
    saveData();
    
    nameInput.value = '';
    displayFriends();
    updatePaidByDropdown();
    showToast(`${name} added successfully!`, 'success');
}

function displayFriends() {
    const container = document.getElementById('friendList');
    
    if (friends.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users fa-3x"></i>
                <p>No friends added yet. Add your travel buddies!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = friends.map(friend => {
        const balance = calculateFriendBalance(friend.id);
        return `
            <div class="friend-card">
                <div class="friend-info">
                    <div class="friend-avatar">${friend.avatar}</div>
                    <div>
                        <div class="friend-name">${friend.name}</div>
                        <div style="font-size: 0.9rem; color: #666;">Balance:</div>
                    </div>
                </div>
                <div class="friend-balance ${balance >= 0 ? 'balance-positive' : 'balance-negative'}">
                    ${balance >= 0 ? '+' : ''}₹${Math.abs(balance).toFixed(0)}
                </div>
            </div>
        `;
    }).join('');
}

function updatePaidByDropdown() {
    const select = document.getElementById('expensePaidBy');
    select.innerHTML = '<option value="">Paid by</option>' + 
        friends.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
}

function addExpense() {
    const desc = document.getElementById('expenseDesc').value;
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const paidById = document.getElementById('expensePaidBy').value;
    const equalSplit = document.getElementById('equalSplit').checked;
    
    if (!desc || !amount || !paidById) {
        showToast('Please fill all fields', 'error');
        return;
    }
    
    if (friends.length === 0) {
        showToast('Add friends first', 'error');
        return;
    }
    
    const paidBy = friends.find(f => f.id === paidById);
    
    let splitDetails = [];
    if (equalSplit) {
        const perPerson = amount / friends.length;
        friends.forEach(friend => {
            splitDetails.push({
                friendId: friend.id,
                friendName: friend.name,
                owes: friend.id === paidById ? 0 : perPerson
            });
        });
    } else {
        // Custom split - show prompt
        showCustomSplitDialog(amount, paidById, desc);
        return;
    }
    
    const expense = {
        id: Date.now().toString(),
        description: desc,
        amount: amount,
        paidBy: paidById,
        paidByName: paidBy.name,
        date: new Date().toISOString(),
        split: splitDetails
    };
    
    expenses.push(expense);
    saveData();
    
    // Clear form
    document.getElementById('expenseDesc').value = '';
    document.getElementById('expenseAmount').value = '';
    
    displayExpenses();
    displayFriends();
    updateSettlements();
    
    showToast(`Expense added! ₹${amount} paid by ${paidBy.name}`, 'success');
}

function showCustomSplitDialog(amount, paidById, description) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    
    const friendsList = friends.map(f => `
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
            <span style="width: 100px;">${f.name}</span>
            <input type="number" id="split-${f.id}" placeholder="Amount" min="0" max="${amount}" 
                   style="flex: 1; padding: 8px; border: 2px solid #e9ecef; border-radius: 8px;">
        </div>
    `).join('');
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-cut"></i> Split Expense</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <p><strong>${description}</strong> - ₹${amount}</p>
                <p>Enter amount each person pays:</p>
                ${friendsList}
                <div style="margin-top: 10px; font-weight: 600;" id="splitTotal">Total: ₹0</div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
                <button class="btn btn-primary" onclick="saveCustomSplit('${paidById}', '${description}', ${amount})">Save Split</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add total calculator
    const inputs = modal.querySelectorAll('input[type="number"]');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            let total = 0;
            inputs.forEach(i => total += parseFloat(i.value) || 0);
            modal.querySelector('#splitTotal').textContent = `Total: ₹${total}`;
            
            if (Math.abs(total - amount) < 0.01) {
                modal.querySelector('#splitTotal').style.color = '#4cc9f0';
            } else {
                modal.querySelector('#splitTotal').style.color = '#f72585';
            }
        });
    });
    
    modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
}

window.saveCustomSplit = function(paidById, description, totalAmount) {
    const splitDetails = [];
    let total = 0;
    
    friends.forEach(friend => {
        const input = document.getElementById(`split-${friend.id}`);
        const amount = parseFloat(input.value) || 0;
        total += amount;
        
        splitDetails.push({
            friendId: friend.id,
            friendName: friend.name,
            owes: friend.id === paidById ? 0 : amount
        });
    });
    
    if (Math.abs(total - totalAmount) > 0.01) {
        showToast(`Total (₹${total}) doesn't match expense amount (₹${totalAmount})`, 'error');
        return;
    }
    
    const paidBy = friends.find(f => f.id === paidById);
    
    const expense = {
        id: Date.now().toString(),
        description: description,
        amount: totalAmount,
        paidBy: paidById,
        paidByName: paidBy.name,
        date: new Date().toISOString(),
        split: splitDetails
    };
    
    expenses.push(expense);
    saveData();
    
    document.querySelector('.modal-overlay').remove();
    displayExpenses();
    displayFriends();
    updateSettlements();
    
    showToast('Expense added with custom split!', 'success');
};

function displayExpenses() {
    const container = document.getElementById('expenseList');
    
    if (expenses.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt fa-3x"></i>
                <p>No expenses yet. Add your first expense!</p>
            </div>
        `;
        return;
    }
    
    // Sort by date (newest first)
    const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = sorted.map(exp => `
        <div class="expense-item">
            <div class="expense-details">
                <div style="font-weight: 600;">${exp.description}</div>
                <div class="expense-payer">Paid by: ${exp.paidByName}</div>
                <div class="expense-split">
                    ${new Date(exp.date).toLocaleDateString()}
                </div>
            </div>
            <div style="display: flex; align-items: center;">
                <span class="expense-amount">₹${exp.amount}</span>
                <i class="fas fa-trash" onclick="deleteExpense('${exp.id}')" 
                   style="color: #f72585; cursor: pointer;"></i>
            </div>
        </div>
    `).join('');
}

function deleteExpense(id) {
    if (confirm('Delete this expense?')) {
        expenses = expenses.filter(e => e.id !== id);
        saveData();
        displayExpenses();
        displayFriends();
        updateSettlements();
        showToast('Expense deleted', 'info');
    }
}

function calculateFriendBalance(friendId) {
    let balance = 0;
    
    expenses.forEach(expense => {
        // Add if this friend paid
        if (expense.paidBy === friendId) {
            balance += expense.amount;
        }
        
        // Subtract what this friend owes
        const split = expense.split.find(s => s.friendId === friendId);
        if (split) {
            balance -= split.owes;
        }
    });
    
    return balance;
}

function updateSettlements() {
    if (friends.length === 0) {
        document.getElementById('settlementSection').style.display = 'none';
        return;
    }
    
    // Calculate net balances
    const balances = {};
    friends.forEach(f => balances[f.id] = calculateFriendBalance(f.id));
    
    // Find who owes whom
    const settlements = [];
    const debtors = friends.filter(f => balances[f.id] < 0);
    const creditors = friends.filter(f => balances[f.id] > 0);
    
    debtors.forEach(debtor => {
        let remainingDebt = -balances[debtor.id];
        
        creditors.forEach(creditor => {
            if (remainingDebt <= 0) return;
            
            const credit = balances[creditor.id];
            if (credit > 0) {
                const amount = Math.min(remainingDebt, credit);
                if (amount > 0.01) {
                    settlements.push({
                        from: debtor.name,
                        to: creditor.name,
                        amount: amount
                    });
                    
                    remainingDebt -= amount;
                    balances[creditor.id] -= amount;
                }
            }
        });
    });
    
    if (settlements.length > 0) {
        document.getElementById('settlementSection').style.display = 'block';
        const settlementList = document.getElementById('settlementList');
        
        settlementList.innerHTML = settlements.map(s => `
            <div class="settlement-item">
                <span>
                    <strong>${s.from}</strong> 
                    <i class="fas fa-arrow-right settlement-arrow"></i> 
                    <strong>${s.to}</strong>
                </span>
                <span style="display: flex; align-items: center; gap: 15px;">
                    <strong>₹${s.amount.toFixed(0)}</strong>
                    <button class="pay-btn" onclick="markAsPaid('${s.from}', '${s.to}', ${s.amount})">
                        <i class="fas fa-check"></i> Mark Paid
                    </button>
                </span>
            </div>
        `).join('');
    } else {
        document.getElementById('settlementSection').style.display = 'none';
    }
}

function markAsPaid(from, to, amount) {
    showToast(`Payment of ₹${amount} from ${from} to ${to} marked as paid!`, 'success');
    // In a real app, you'd record this payment
}

// Make functions global
window.addFriend = addFriend;
window.addExpense = addExpense;
window.deleteExpense = deleteExpense;