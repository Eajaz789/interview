// Dashboard JavaScript

// Global variables
let monthlyTrendsChart = null;
let categoryChart = null;

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (!utils.checkAuth()) return;
    
    initializeDashboard();
});

// Initialize dashboard
async function initializeDashboard() {
    const user = utils.getCurrentUser();
    utils.updateUserDisplay(user);
    utils.updateUIForRole(user);
    
    // Show/hide admin-only elements
    updateAdminElements(user);
    
    await loadDashboardData();
}

// Update admin-only elements
function updateAdminElements(user) {
    const usersNav = document.getElementById('usersNav');
    const usersSidebar = document.getElementById('usersSidebar');
    
    if (user.role === 'admin') {
        if (usersNav) usersNav.style.display = '';
        if (usersSidebar) usersSidebar.style.display = '';
    }
}

// Load dashboard data
async function loadDashboardData() {
    try {
        const response = await utils.apiRequest('/records/stats');
        
        if (response.success) {
            updateSummaryCards(response.data.summary);
            updateCharts(response.data);
            await loadRecentRecords();
        }
    } catch (error) {
        utils.showAlert(error.message || 'Failed to load dashboard data', 'error');
    }
}

// Update summary cards
function updateSummaryCards(summary) {
    document.getElementById('totalIncome').textContent = utils.formatCurrency(summary.totalIncome);
    document.getElementById('totalExpenses').textContent = utils.formatCurrency(summary.totalExpenses);
    document.getElementById('netBalance').textContent = utils.formatCurrency(summary.balance);
    
    // Update balance color
    const balanceElement = document.getElementById('netBalance');
    if (summary.balance < 0) {
        balanceElement.className = 'h5 mb-0 font-weight-bold text-danger';
    } else if (summary.balance > 0) {
        balanceElement.className = 'h5 mb-0 font-weight-bold text-success';
    } else {
        balanceElement.className = 'h5 mb-0 font-weight-bold text-gray-800';
    }
}

// Update charts
function updateCharts(data) {
    updateMonthlyTrendsChart(data.monthlyTrends);
    updateCategoryChart(data.categoryBreakdown);
    
    // Update total records count
    const totalRecords = data.categoryBreakdown.reduce((sum, cat) => sum + cat.count, 0);
    document.getElementById('totalRecords').textContent = totalRecords;
}

// Update monthly trends chart
function updateMonthlyTrendsChart(monthlyTrends) {
    const ctx = document.getElementById('monthlyTrendsChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (monthlyTrendsChart) {
        monthlyTrendsChart.destroy();
    }
    
    // Process data for chart
    const last6Months = getLastSixMonths();
    const incomeData = new Array(6).fill(0);
    const expenseData = new Array(6).fill(0);
    
    monthlyTrends.forEach(trend => {
        const monthIndex = 5 - (getMonthDifference(trend._id.year, trend._id.month));
        if (monthIndex >= 0 && monthIndex < 6) {
            if (trend._id.type === 'income') {
                incomeData[monthIndex] = trend.total;
            } else if (trend._id.type === 'expense') {
                expenseData[monthIndex] = trend.total;
            }
        }
    });
    
    monthlyTrendsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last6Months,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + utils.formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return utils.formatCurrency(value);
                        }
                    }
                }
            }
        }
    });
}

// Update category chart
function updateCategoryChart(categoryBreakdown) {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    // Take top 6 categories
    const topCategories = categoryBreakdown.slice(0, 6);
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: topCategories.map(cat => cat._id),
            datasets: [{
                data: topCategories.map(cat => cat.total),
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF',
                    '#FF9F40'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return context.label + ': ' + utils.formatCurrency(context.parsed) + ' (' + percentage + '%)';
                        }
                    }
                }
            }
        }
    });
}

// Load recent records
async function loadRecentRecords() {
    try {
        const response = await utils.apiRequest('/records?page=1&limit=5&sortBy=date:desc');
        
        if (response.success) {
            updateRecentRecordsTable(response.data.records);
        }
    } catch (error) {
        console.error('Failed to load recent records:', error);
        const tbody = document.getElementById('recentRecordsBody');
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Failed to load records</td></tr>';
    }
}

// Update recent records table
function updateRecentRecordsTable(records) {
    const tbody = document.getElementById('recentRecordsBody');
    
    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No records found</td></tr>';
        return;
    }
    
    tbody.innerHTML = records.map(record => `
        <tr>
            <td>${utils.formatDate(record.date)}</td>
            <td><span class="badge bg-${record.type === 'income' ? 'success' : 'danger'}">${record.type.toUpperCase()}</span></td>
            <td>${record.category}</td>
            <td>${record.description || '-'}</td>
            <td class="${record.type === 'income' ? 'text-success' : 'text-danger'} fw-bold">
                ${record.type === 'income' ? '+' : '-'}${utils.formatCurrency(record.amount)}
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewRecord('${record._id}')" title="View">
                    <i class="fas fa-eye"></i>
                </button>
                ${canEditRecord(record) ? `
                    <button class="btn btn-sm btn-outline-secondary" onclick="editRecord('${record._id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                ` : ''}
                ${canDeleteRecord(record) ? `
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteRecord('${record._id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

// Check if user can edit record
function canEditRecord(record) {
    const user = utils.getCurrentUser();
    return user.role !== 'viewer';
}

// Check if user can delete record
function canDeleteRecord(record) {
    const user = utils.getCurrentUser();
    return user.role !== 'viewer';
}

// View record
function viewRecord(recordId) {
    // Redirect to records page with record ID
    window.location.href = `records.html?id=${recordId}`;
}

// Edit record
function editRecord(recordId) {
    // Redirect to records page with edit mode
    window.location.href = `records.html?edit=${recordId}`;
}

// Delete record
async function deleteRecord(recordId) {
    if (!confirm('Are you sure you want to delete this record?')) return;
    
    try {
        await utils.apiRequest(`/records/${recordId}`, {
            method: 'DELETE'
        });
        
        utils.showAlert('Record deleted successfully', 'success');
        await loadDashboardData(); // Refresh dashboard
    } catch (error) {
        utils.showAlert(error.message || 'Failed to delete record', 'error');
    }
}

// Refresh dashboard
async function refreshDashboard() {
    await loadDashboardData();
    utils.showAlert('Dashboard refreshed', 'success');
}

// Helper functions for chart data
function getLastSixMonths() {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
    }
    
    return months;
}

function getMonthDifference(year, month) {
    const now = new Date();
    const targetDate = new Date(year, month - 1, 1);
    
    const yearDiff = now.getFullYear() - targetDate.getFullYear();
    const monthDiff = now.getMonth() - targetDate.getMonth();
    
    return yearDiff * 12 + monthDiff;
}

// Export functions for global access
window.viewRecord = viewRecord;
window.editRecord = editRecord;
window.deleteRecord = deleteRecord;
window.refreshDashboard = refreshDashboard;
