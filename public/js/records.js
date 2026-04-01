// Records JavaScript

// Global variables
let currentPage = 1;
let totalPages = 1;
let currentFilters = {};
let editingRecordId = null;

// Initialize records page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (!utils.checkAuth()) return;
    
    initializeRecordsPage();
});

// Initialize records page
async function initializeRecordsPage() {
    const user = utils.getCurrentUser();
    utils.updateUserDisplay(user);
    utils.updateUIForRole(user);
    
    // Show/hide admin-only elements
    updateAdminElements(user);
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Set up category options based on record type
    updateCategoryOptions();
    
    // Load records
    await loadRecords();
    
    // Check for URL parameters (for edit mode)
    checkUrlParameters();
}

// Update admin-only elements
function updateAdminElements(user) {
    const usersNav = document.getElementById('usersNav');
    const usersSidebar = document.getElementById('usersSidebar');
    const addRecordBtn = document.getElementById('addRecordBtn');
    
    if (user.role === 'admin') {
        if (usersNav) usersNav.style.display = '';
        if (usersSidebar) usersSidebar.style.display = '';
    }
    
    // Hide add button for viewers
    if (user.role === 'viewer' && addRecordBtn) {
        addRecordBtn.style.display = 'none';
    }
}

// Initialize event listeners
function initializeEventListeners() {
    // Filter form
    const filterForm = document.getElementById('filterForm');
    if (filterForm) {
        filterForm.addEventListener('submit', handleFilterSubmit);
    }
    
    // Record form
    const recordForm = document.getElementById('recordForm');
    if (recordForm) {
        recordForm.addEventListener('submit', handleRecordSubmit);
        utils.setOriginalButtonText('saveRecordBtn');
    }
    
    // Record type change
    const recordType = document.getElementById('recordType');
    if (recordType) {
        recordType.addEventListener('change', updateCategoryOptions);
    }
    
    // Delete confirmation
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmDelete);
    }
    
    // Set today's date as default
    const recordDate = document.getElementById('recordDate');
    if (recordDate) {
        recordDate.value = new Date().toISOString().split('T')[0];
    }
}

// Update category options based on record type
function updateCategoryOptions() {
    const recordType = document.getElementById('recordType');
    const recordCategory = document.getElementById('recordCategory');
    
    if (!recordType || !recordCategory) return;
    
    const incomeCategories = [
        'Salary', 'Freelance', 'Investment', 'Business', 'Other Income'
    ];
    
    const expenseCategories = [
        'Food', 'Transport', 'Housing', 'Utilities', 'Healthcare',
        'Entertainment', 'Shopping', 'Education', 'Other Expense'
    ];
    
    const categories = recordType.value === 'income' ? incomeCategories : expenseCategories;
    
    recordCategory.innerHTML = '<option value="">Select Category</option>' +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}

// Load records
async function loadRecords(page = 1) {
    try {
        const params = new URLSearchParams({
            page: page,
            limit: 10,
            ...currentFilters
        });
        
        const response = await utils.apiRequest(`/records?${params}`);
        
        if (response.success) {
            currentPage = response.data.pagination.page;
            totalPages = response.data.pagination.pages;
            updateRecordsTable(response.data.records);
            updatePagination();
        }
    } catch (error) {
        utils.showAlert(error.message || 'Failed to load records', 'error');
    }
}

// Update records table
function updateRecordsTable(records) {
    const tbody = document.getElementById('recordsTableBody');
    
    if (records.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No records found</td></tr>';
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
            <td>${record.createdBy ? record.createdBy.username : '-'}</td>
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

// Update pagination
function updatePagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    pagination.innerHTML = utils.generatePagination(currentPage, totalPages, 'loadRecords');
}

// Handle filter submit
function handleFilterSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    currentFilters = {};
    
    // Build filters object
    for (let [key, value] of formData.entries()) {
        if (value) {
            currentFilters[key] = value;
        }
    }
    
    // Reset to page 1 and reload
    currentPage = 1;
    loadRecords();
}

// Clear filters
function clearFilters() {
    currentFilters = {};
    document.getElementById('filterForm').reset();
    currentPage = 1;
    loadRecords();
}

// Handle record submit
async function handleRecordSubmit(e) {
    e.preventDefault();
    
    if (!utils.validateForm('recordForm')) {
        return;
    }
    
    const formData = new FormData(e.target);
    const recordData = {
        type: formData.get('type'),
        category: formData.get('category'),
        amount: parseFloat(formData.get('amount')),
        date: formData.get('date'),
        description: formData.get('description')
    };
    
    try {
        utils.showLoading('saveRecordBtn', true);
        
        const endpoint = editingRecordId ? `/records/${editingRecordId}` : '/records';
        const method = editingRecordId ? 'PUT' : 'POST';
        
        const response = await utils.apiRequest(endpoint, {
            method: method,
            body: JSON.stringify(recordData)
        });
        
        if (response.success) {
            utils.showAlert(`Record ${editingRecordId ? 'updated' : 'created'} successfully`, 'success');
            closeModal();
            await loadRecords();
        }
    } catch (error) {
        utils.showAlert(error.message || `Failed to ${editingRecordId ? 'update' : 'create'} record`, 'error');
    } finally {
        utils.showLoading('saveRecordBtn', false);
    }
}

// View record
async function viewRecord(recordId) {
    try {
        const response = await utils.apiRequest(`/records/${recordId}`);
        
        if (response.success) {
            const record = response.data.record;
            showRecordModal(record, true);
        }
    } catch (error) {
        utils.showAlert(error.message || 'Failed to load record', 'error');
    }
}

// Edit record
async function editRecord(recordId) {
    try {
        const response = await utils.apiRequest(`/records/${recordId}`);
        
        if (response.success) {
            const record = response.data.record;
            showRecordModal(record, false);
        }
    } catch (error) {
        utils.showAlert(error.message || 'Failed to load record', 'error');
    }
}

// Show record modal
function showRecordModal(record, isViewOnly) {
    const modal = document.getElementById('addRecordModal');
    const modalTitle = document.getElementById('recordModalTitle');
    const recordForm = document.getElementById('recordForm');
    
    // Set modal title
    modalTitle.textContent = isViewOnly ? 'View Record' : 'Edit Record';
    
    // Populate form
    document.getElementById('recordType').value = record.type;
    updateCategoryOptions(); // Update categories based on type
    setTimeout(() => {
        document.getElementById('recordCategory').value = record.category;
    }, 100);
    document.getElementById('recordAmount').value = record.amount;
    document.getElementById('recordDate').value = record.date.split('T')[0];
    document.getElementById('recordDescription').value = record.description || '';
    
    // Set editing record ID
    editingRecordId = isViewOnly ? null : record._id;
    
    // Disable form if view only
    const formElements = recordForm.querySelectorAll('input, select, textarea, button');
    formElements.forEach(element => {
        if (element.type !== 'button' && element.id !== 'saveRecordBtn') {
            element.disabled = isViewOnly;
        }
    });
    
    // Hide save button if view only
    const saveBtn = document.getElementById('saveRecordBtn');
    if (saveBtn) {
        saveBtn.style.display = isViewOnly ? 'none' : '';
    }
    
    // Show modal
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

// Delete record
function deleteRecord(recordId) {
    editingRecordId = recordId;
    const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
    modal.show();
}

// Confirm delete
async function confirmDelete() {
    if (!editingRecordId) return;
    
    try {
        await utils.apiRequest(`/records/${editingRecordId}`, {
            method: 'DELETE'
        });
        
        utils.showAlert('Record deleted successfully', 'success');
        closeModal();
        await loadRecords();
    } catch (error) {
        utils.showAlert(error.message || 'Failed to delete record', 'error');
    } finally {
        editingRecordId = null;
    }
}

// Close modal
function closeModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('addRecordModal'));
    if (modal) modal.hide();
    
    const deleteModal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
    if (deleteModal) deleteModal.hide();
    
    // Reset form
    utils.resetForm('recordForm');
    editingRecordId = null;
    
    // Show save button
    const saveBtn = document.getElementById('saveRecordBtn');
    if (saveBtn) {
        saveBtn.style.display = '';
    }
    
    // Enable form elements
    const formElements = document.querySelectorAll('#recordForm input, #recordForm select, #recordForm textarea');
    formElements.forEach(element => {
        element.disabled = false;
    });
}

// Check URL parameters for edit mode
function checkUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');
    
    if (editId) {
        editRecord(editId);
    }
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

// Refresh records
async function refreshRecords() {
    await loadRecords(currentPage);
    utils.showAlert('Records refreshed', 'success');
}

// Export functions for global access
window.viewRecord = viewRecord;
window.editRecord = editRecord;
window.deleteRecord = deleteRecord;
window.confirmDelete = confirmDelete;
window.clearFilters = clearFilters;
window.refreshRecords = refreshRecords;
