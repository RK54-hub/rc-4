const API_URL = 'http://localhost:5000/api/auth';

// Get DOM elements
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const dashboard = document.getElementById('dashboard');
const loginFormElement = document.getElementById('loginForm');
const registerFormElement = document.getElementById('registerForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    
    loginFormElement.addEventListener('submit', handleLogin);
    registerFormElement.addEventListener('submit', handleRegister);
});

// Toggle between login and register forms
function toggleForms(event) {
    event.preventDefault();
    loginForm.classList.toggle('active');
    registerForm.classList.toggle('active');
    clearMessages();
}

// Clear message displays
function clearMessages() {
    document.getElementById('login-message').textContent = '';
    document.getElementById('login-message').classList.remove('success', 'error');
    document.getElementById('register-message').textContent = '';
    document.getElementById('register-message').classList.remove('success', 'error');
}

// Handle Login
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const messageDiv = document.getElementById('login-message');

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showMessage(messageDiv, data.message, 'success');
            setTimeout(() => {
                showDashboard();
            }, 1500);
        } else {
                const errMsg = data.message || (data.errors && data.errors[0] && data.errors[0].msg) || 'Login failed';
                showMessage(messageDiv, errMsg, 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Network error: ' + error.message, 'error');
    }
}

// Handle Registration
async function handleRegister(e) {
    e.preventDefault();
    const email = document.getElementById('register-email').value;
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const messageDiv = document.getElementById('register-message');

    if (password !== confirmPassword) {
        showMessage(messageDiv, 'Passwords do not match', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, username, password, confirmPassword })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showMessage(messageDiv, data.message, 'success');
            setTimeout(() => {
                showDashboard();
            }, 1500);
        } else {
            const errMsg = data.message || (data.errors && data.errors[0] && data.errors[0].msg) || 'Registration failed';
            showMessage(messageDiv, errMsg, 'error');
        }
    } catch (error) {
        showMessage(messageDiv, 'Network error: ' + error.message, 'error');
    }
}

// Show message
function showMessage(element, text, type) {
    element.textContent = text;
    element.classList.remove('success', 'error');
    element.classList.add(type);
}

// Check if user is already logged in
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (token) {
        showDashboard();
    }
}

// Show Dashboard
function showDashboard() {
    const user = JSON.parse(localStorage.getItem('user'));
    
    loginForm.classList.remove('active');
    registerForm.classList.remove('active');
    dashboard.classList.add('active');

    const userInfo = document.getElementById('user-info');
    userInfo.innerHTML = `
        <h2>Welcome, ${user.username}!</h2>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>User ID:</strong> ${user.id}</p>
        <p>You are now logged in. Your authentication token is securely stored.</p>
    `;
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    dashboard.classList.remove('active');
    loginForm.classList.add('active');
    
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
    clearMessages();
}
