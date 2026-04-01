// Users Management JavaScript

// Global variables
let currentPage = 1;
let totalPages = 1;
let editingUserId = null;

// Initialize users page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (!utils.checkAuth()) return;
    
    initializeUsersPage();
});

// Initialize users page
async function initializeUsersPage() {
    const user = utils.getCurrentUser();
    utils.updateUserDisplay(user);
    utils.updateUIForRole(user);
    
    // Only admin can access this page
    if (user.role !== 'admin') {
        utils.showAlert('Access denied. Admin only.', 'error');
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Load users
    await loadUsers();
}

// Initialize event listeners
function initializeEventListeners() {
    // User form
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', handleUserSubmit);
        utils.setOriginalButtonText('saveUserBtn');
    }
    
    // Delete confirmation
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmDelete);
    }
}

// Load users
async function loadUsers(page = 1) {
    try {
        const params = new URLSearchParams({
            page: page,
            limit: 10
        });
        
        const response = await utils.apiRequest(`/users?${params}`);
        
        if (response.success) {
            currentPage = response.data.pagination.page;
            totalPages = response.data.pagination.pages;
            updateUsersTable(response.data.users);
            updatePagination();
        }
    } catch (error) {
        utils.showAlert(error.message || 'Failed to load users', 'error');
    }
}

// Update users table
function updateUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user._id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td><span class="badge bg-${utils.getRoleBadgeClass(user.role)}">${user.role.toUpperCase()}</span></td>
            <td>
                <span class="badge ${user.isActive ? 'bg-success' : 'bg-danger'}">
                    ${user.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td>${utils.formatDate(user.createdAt)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="editUser('${user._id}')" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteUser('${user._id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Update pagination
function updatePagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    pagination.innerHTML = utils.generatePagination(currentPage, totalPages, 'loadUsers');
}

// Handle user submit
async function handleUserSubmit(e) {
    e.preventDefault();
    
    if (!utils.validateForm('userForm')) {
        return;
    }
    
    const formData = new FormData(e.target);
    const userData = {
        username: formData.get('username'),
        email: formData.get('email'),
        role: formData.get('role'),
        isActive: formData.has('isActive')
    };
    
    // Add password only if it's provided (for editing)
    const password = formData.get('password');
    if (password) {
        userData.password = password;
    }
    
    try {
        utils.showLoading('saveUserBtn', true);
        
        const endpoint = editingUserId ? `/users/${editingUserId}` : '/users';
        const method = editingUserId ? 'PUT' : 'POST';
        
        const response = await utils.apiRequest(endpoint, {
            method: method,
            body: JSON.stringify(userData)
        });
        
        if (response.success) {
            utils.showAlert(`User ${editingUserId ? 'updated' : 'created'} successfully`, 'success');
            closeModal();
            await loadUsers();
        }
    } catch (error) {
        utils.showAlert(error.message || `Failed to ${editingUserId ? 'update' : 'create'} user`, 'error');
    } finally {
        utils.showLoading('saveUserBtn', false);
    }
}

// Edit user
async function editUser(userId) {
    try {
        const response = await utils.apiRequest(`/users/${userId}`);
        
        if (response.success) {
            const user = response.data.user;
            showUserModal(user);
        }
    } catch (error) {
        utils.showAlert(error.message || 'Failed to load user', 'error');
    }
}

// Show user modal
function showUserModal(user) {
    const modal = document.getElementById('addUserModal');
    const modalTitle = document.getElementById('userModalTitle');
    const userForm = document.getElementById('userForm');
    
    // Set modal title
    modalTitle.textContent = user ? 'Edit User' : 'Add User';
    
    // Populate form
    if (user) {
        document.getElementById('userId').value = user._id;
        document.getElementById('userUsername').value = user.username;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userIsActive').checked = user.isActive;
        
        // Hide password field for editing
        const passwordGroup = document.getElementById('passwordGroup');
        if (passwordGroup) {
            passwordGroup.style.display = 'none';
        }
        
        editingUserId = user._id;
    } else {
        // Reset form for new user
        utils.resetForm('userForm');
        document.getElementById('userIsActive').checked = true;
        
        // Show password field for new user
        const passwordGroup = document.getElementById('passwordGroup');
        if (passwordGroup) {
            passwordGroup.style.display = '';
            document.getElementById('userPassword').required = true;
        }
        
        editingUserId = null;
    }
    
    // Show modal
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

// Delete user
function deleteUser(userId) {
    editingUserId = userId;
    const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
    modal.show();
}

// Confirm delete
async function confirmDelete() {
    if (!editingUserId) return;
    
    try {
        await utils.apiRequest(`/users/${editingUserId}`, {
            method: 'DELETE'
        });
        
        utils.showAlert('User deleted successfully', 'success');
        closeModal();
        await loadUsers();
    } catch (error) {
        utils.showAlert(error.message || 'Failed to delete user', 'error');
    } finally {
        editingUserId = null;
    }
}

// Close modal
function closeModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
    if (modal) modal.hide();
    
    const deleteModal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
    if (deleteModal) deleteModal.hide();
    
    // Reset form
    utils.resetForm('userForm');
    editingUserId = null;
    
    // Show password field
    const passwordGroup = document.getElementById('passwordGroup');
    if (passwordGroup) {
        passwordGroup.style.display = '';
        const passwordInput = document.getElementById('userPassword');
        if (passwordInput) {
            passwordInput.required = true;
        }
    }
}

// Refresh users
async function refreshUsers() {
    await loadUsers(currentPage);
    utils.showAlert('Users refreshed', 'success');
}

// Export functions for global access
window.editUser = editUser;
window.deleteUser = deleteUser;
window.confirmDelete = confirmDelete;
window.refreshUsers = refreshUsers;
