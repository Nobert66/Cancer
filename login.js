// Get DOM elements
const container = document.getElementById('container');
const signUpButton = document.getElementById('signUp');
const logInButton = document.getElementById('logIn');

// Function to switch to the Log In View (Register form disappears)
function switchToLoginView() {
    container.classList.remove('right-panel-active');
}

// Function to switch to the Sign Up View (Log In form disappears)
function switchToRegisterView() {
    container.classList.add('right-panel-active');
}

// Event listeners for switching views
signUpButton.addEventListener('click', () => switchToRegisterView());
logInButton.addEventListener('click', () => switchToLoginView());

// Clear registration fields after success
function clearRegistrationFields() {
    document.getElementById("username").value = '';
    document.getElementById("email").value = '';
    document.getElementById("password").value = '';
    document.getElementById("role").value = ''; 
}

// Role-based redirection
function getRedirectUrl(role) {
    switch(role) {
        case 'patient': return './partient.html';
        case 'doctor': return './doctor.html';
        case 'insurance': return './insurance.html';
         case 'community': return './community.html';
        default: return './index.html';
    }
}

// -------------------- REGISTER --------------------
document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, role })
    });

    const data = await res.json();

    if (res.ok) {
        switchToLoginView();
        clearRegistrationFields();
        alert(data.message);
    } else if (data.message && (
        data.message.includes("Email already in use") ||
        data.message.includes("username exists") ||
        data.message.includes("email already registered") ||
        data.message.includes("user already exists")
    )) {
        switchToLoginView();
        alert("Account already exists. Please log in.");
    } else {
        alert(`Registration failed: ${data.message || 'Server error'}`);
    }
});

// -------------------- LOGIN --------------------
document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok && data.token) {
        localStorage.setItem('userToken', data.token);

        // Store user info
        if (data.user) {
            localStorage.setItem('username', data.user.username);
            localStorage.setItem('role', data.user.role);
        }

        alert(`Welcome back, ${data.user.username || 'user'}!`);

        // Redirect to role-specific dashboard
        if (data.user.role) {
            window.location.href = getRedirectUrl(data.user.role);
        } else {
            window.location.href = './dashboard.html';
        }

    } else {
        alert(`Login failed: ${data.message || 'Invalid credentials'}`);
    }
});
