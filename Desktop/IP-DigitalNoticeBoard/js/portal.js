// Redirect users who already have an active session
(function () {
    const sessionRaw = localStorage.getItem('nbp_session');
    if (!sessionRaw) {
        return;
    }

    try {
        const session = JSON.parse(sessionRaw);
        if (session.role === 'student') {
            window.location.href = 'student-dashboard.html';
        }
        if (session.role === 'faculty') {
            window.location.href = 'faculty-dashboard.html';
        }
    } catch (error) {
        localStorage.removeItem('nbp_session');
    }
})();
