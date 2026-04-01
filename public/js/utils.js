// Utility functions for the Finance Dashboard

// API Base URL
const API_BASE_URL = window.location.origin + '/api';

// Get current user from localStorage
function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Get auth token from localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Set auth token and user in localStorage
function setAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

// Clear auth data from localStorage
function clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// Check if user is authenticated
function isAuthenticated() {
    return !!getToken();
}

// API request helper
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
        }
    };

    const config = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                // Token expired or invalid
                clearAuth();
                window.location.href = 'index.html';
                throw new Error('Session expired. Please login again.');
            }
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// Show alert message
function showAlert(message, type = 'info', duration = 5000) {
    const alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) return;

    const alertId = 'alert-' + Date.now();
    const alertHtml = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert" id="${alertId}">
            <i class="fas fa-${getAlertIcon(type)} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    alertContainer.insertAdjacentHTML('beforeend', alertHtml);

    // Auto dismiss after duration
    setTimeout(() => {
        const alertElement = document.getElementById(alertId);
        if (alertElement) {
            const alert = new bootstrap.Alert(alertElement);
            alert.close();
        }
    }, duration);
}

// Get appropriate icon for alert type
function getAlertIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format date time
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Debounce function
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

// Show loading state
function showLoading(elementId, show = true) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const spinner = element.querySelector('.spinner-border');
    const text = element.querySelector('.btn-text');

    if (spinner && text) {
        if (show) {
            spinner.classList.remove('d-none');
            text.textContent = 'Loading...';
            element.disabled = true;
        } else {
            spinner.classList.add('d-none');
            text.textContent = text.getAttribute('data-original-text') || 'Save';
            element.disabled = false;
        }
    }
}

// Set original text for buttons
function setOriginalButtonText(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        const text = element.querySelector('.btn-text');
        if (text) {
            text.setAttribute('data-original-text', text.textContent);
        }
    }
}

// Validate form
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;

    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('is-invalid');
            isValid = false;
        } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
        }
    });

    return isValid;
}

// Clear form validation
function clearFormValidation(formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    const inputs = form.querySelectorAll('.is-invalid, .is-valid');
    inputs.forEach(input => {
        input.classList.remove('is-invalid', 'is-valid');
    });
}

// Reset form
function resetForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.reset();
    clearFormValidation(formId);
}

// Show/hide element based on user role
function updateUIForRole(user) {
    if (!user) return;

    const adminElements = document.querySelectorAll('[data-role="admin"]');
    const analystElements = document.querySelectorAll('[data-role="analyst"]');
    const viewerElements = document.querySelectorAll('[data-role="viewer"]');

    // Hide all role-specific elements first
    [...adminElements, ...analystElements, ...viewerElements].forEach(el => {
        el.style.display = 'none';
    });

    // Show elements based on user role
    if (user.role === 'admin') {
        adminElements.forEach(el => el.style.display = '');
        analystElements.forEach(el => el.style.display = '');
        viewerElements.forEach(el => el.style.display = '');
    } else if (user.role === 'analyst') {
        analystElements.forEach(el => el.style.display = '');
        viewerElements.forEach(el => el.style.display = '');
    } else {
        viewerElements.forEach(el => el.style.display = '');
    }
}

// Update user display name
function updateUserDisplay(user) {
    const displayName = document.getElementById('userDisplayName');
    if (displayName && user) {
        displayName.textContent = user.username || user.email;
    }
}

// Check authentication and redirect if needed
function checkAuth() {
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Logout function
function logout() {
    clearAuth();
    window.location.href = 'index.html';
}

// Show user profile
function showProfile() {
    const user = getCurrentUser();
    if (!user) return;

    const profileHtml = `
        <div class="modal fade" id="profileModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">User Profile</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">Username</label>
                            <p class="form-control-plaintext">${user.username}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Email</label>
                            <p class="form-control-plaintext">${user.email}</p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Role</label>
                            <p class="form-control-plaintext">
                                <span class="badge bg-${getRoleBadgeClass(user.role)}">${user.role.toUpperCase()}</span>
                            </p>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Member Since</label>
                            <p class="form-control-plaintext">${formatDateTime(user.createdAt)}</p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Remove existing modal if any
    const existingModal = document.getElementById('profileModal');
    if (existingModal) {
        existingModal.remove();
    }

    // Add new modal to body
    document.body.insertAdjacentHTML('beforeend', profileHtml);

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('profileModal'));
    modal.show();
}

// Get role badge class
function getRoleBadgeClass(role) {
    const classes = {
        admin: 'danger',
        analyst: 'warning',
        viewer: 'secondary'
    };
    return classes[role] || 'secondary';
}

// Generate pagination HTML
function generatePagination(currentPage, totalPages, onPageChange) {
    let paginationHtml = '';
    
    if (totalPages <= 1) return paginationHtml;

    // Previous button
    paginationHtml += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="${onPageChange}(${currentPage - 1}); return false;">
                <i class="fas fa-chevron-left"></i>
            </a>
        </li>
    `;

    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationHtml += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="${onPageChange}(${i}); return false;">${i}</a>
            </li>
        `;
    }

    // Next button
    paginationHtml += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="${onPageChange}(${currentPage + 1}); return false;">
                <i class="fas fa-chevron-right"></i>
            </a>
        </li>
    `;

    return paginationHtml;
}

// Export functions for use in other files
window.utils = {
    getCurrentUser,
    getToken,
    setAuth,
    clearAuth,
    isAuthenticated,
    apiRequest,
    showAlert,
    formatCurrency,
    formatDate,
    formatDateTime,
    debounce,
    showLoading,
    setOriginalButtonText,
    validateForm,
    clearFormValidation,
    resetForm,
    updateUIForRole,
    updateUserDisplay,
    checkAuth,
    logout,
    showProfile,
    getRoleBadgeClass,
    generatePagination
};
