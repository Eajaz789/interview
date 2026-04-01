// Authentication JavaScript

// DOM elements
let loginForm, registerForm;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on
    if (window.location.pathname.includes('register.html')) {
        initRegisterPage();
    } else if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
        initLoginPage();
    }
});

// Initialize login page
function initLoginPage() {
    loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
        utils.setOriginalButtonText('loginBtn');
    }

    // Check if user is already logged in
    if (utils.isAuthenticated()) {
        window.location.href = 'dashboard.html';
    }
}

// Initialize register page
function initRegisterPage() {
    registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
        utils.setOriginalButtonText('registerBtn');
    }

    // Add password confirmation validation
    const confirmPassword = document.getElementById('confirmPassword');
    const password = document.getElementById('password');
    
    if (confirmPassword && password) {
        confirmPassword.addEventListener('input', function() {
            if (this.value !== password.value) {
                this.setCustomValidity('Passwords do not match');
            } else {
                this.setCustomValidity('');
            }
        });
    }
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    if (!utils.validateForm('loginForm')) {
        return;
    }

    const formData = new FormData(loginForm);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password')
    };

    try {
        utils.showLoading('loginBtn', true);
        
        const response = await utils.apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify(loginData)
        });

        if (response.success) {
            utils.setAuth(response.data.token, response.data.user);
            utils.showAlert('Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard after a short delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        }
    } catch (error) {
        utils.showAlert(error.message || 'Login failed', 'error');
    } finally {
        utils.showLoading('loginBtn', false);
    }
}

// Handle registration
async function handleRegister(e) {
    e.preventDefault();
    
    if (!utils.validateForm('registerForm')) {
        return;
    }

    const formData = new FormData(registerForm);
    const registerData = {
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
        role: formData.get('role')
    };

    try {
        utils.showLoading('registerBtn', true);
        
        const response = await utils.apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify(registerData)
        });

        if (response.success) {
            utils.setAuth(response.data.token, response.data.user);
            utils.showAlert('Registration successful! Redirecting...', 'success');
            
            // Redirect to dashboard after a short delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        }
    } catch (error) {
        utils.showAlert(error.message || 'Registration failed', 'error');
    } finally {
        utils.showLoading('registerBtn', false);
    }
}

// Add input validation feedback
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.classList.add('is-invalid');
                this.classList.remove('is-valid');
            } else if (this.value.trim()) {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            }
        });

        input.addEventListener('input', function() {
            if (this.classList.contains('is-invalid') && this.value.trim()) {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            }
        });
    });
});

// Handle remember me functionality
document.addEventListener('DOMContentLoaded', function() {
    const rememberCheckbox = document.getElementById('remember');
    const emailInput = document.getElementById('email');
    
    if (rememberCheckbox && emailInput) {
        // Load saved email if exists
        const savedEmail = localStorage.getItem('rememberedEmail');
        if (savedEmail) {
            emailInput.value = savedEmail;
            rememberCheckbox.checked = true;
        }

        // Save email when remember is checked
        loginForm?.addEventListener('submit', function() {
            if (rememberCheckbox.checked) {
                localStorage.setItem('rememberedEmail', emailInput.value);
            } else {
                localStorage.removeItem('rememberedEmail');
            }
        });
    }
});
