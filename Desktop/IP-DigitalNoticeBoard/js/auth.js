// Authentication and route protection utilities
(function () {
    const STORAGE_KEY = 'nbp_session';
    const credentials = {
        student: { email: 'student@portal.com', password: '1234' },
        faculty: { email: 'faculty@portal.com', password: '1234' }
    };

    function getSession() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return null;
        }
        try {
            return JSON.parse(raw);
        } catch (error) {
            localStorage.removeItem(STORAGE_KEY);
            return null;
        }
    }

    function setSession(role) {
        const session = {
            role,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }

    function clearSession() {
        localStorage.removeItem(STORAGE_KEY);
    }

    function handleLoginForm(form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            const role = form.dataset.role;
            const emailInput = form.querySelector('#email');
            const passwordInput = form.querySelector('#password');
            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();

            if (!email || !password) {
                alert('Please enter both email and password.');
                return;
            }

            const target = credentials[role];
            if (!target || email !== target.email || password !== target.password) {
                alert('Invalid credentials. Please try again.');
                return;
            }

            setSession(role);
            if (role === 'student') {
                window.location.href = 'student-dashboard.html';
            } else {
                window.location.href = 'faculty-dashboard.html';
            }
        });
    }

    function protectDashboard() {
        const dashboard = document.querySelector('.dashboard');
        if (!dashboard) {
            return;
        }
        const requiredRole = dashboard.dataset.role;
        const session = getSession();

        if (!session) {
            if (requiredRole === 'faculty') {
                window.location.href = 'faculty-login.html';
            } else {
                window.location.href = 'student-login.html';
            }
            return;
        }

        if (session.role !== requiredRole) {
            if (session.role === 'faculty') {
                window.location.href = 'faculty-dashboard.html';
            } else {
                window.location.href = 'student-dashboard.html';
            }
        }
    }

    function bindLogout() {
        const logoutBtn = document.getElementById('logout-btn');
        if (!logoutBtn) {
            return;
        }
        logoutBtn.addEventListener('click', function () {
            clearSession();
            window.location.href = 'index.html';
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            handleLoginForm(loginForm);
        }
        protectDashboard();
        bindLogout();
    });
})();
