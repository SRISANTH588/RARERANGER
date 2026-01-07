// Advanced Authentication System for Rare Ranger Pay Admin

class AuthManager {
    constructor() {
        this.isLoggedIn = false;
        this.currentUser = null;
        this.loginTime = null;
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
        this.init();
    }

    init() {
        this.checkAuthStatus();
        this.setupSessionMonitoring();
    }

    checkAuthStatus() {
        const loggedIn = localStorage.getItem('adminLoggedIn');
        const username = localStorage.getItem('adminUsername');
        const loginTime = localStorage.getItem('loginTime');

        if (loggedIn === 'true' && username && loginTime) {
            const timeDiff = Date.now() - new Date(loginTime).getTime();
            
            if (timeDiff < this.sessionTimeout) {
                this.isLoggedIn = true;
                this.currentUser = username;
                this.loginTime = new Date(loginTime);
                return true;
            } else {
                this.logout();
                return false;
            }
        }
        return false;
    }

    requireAuth(redirectPage = null) {
        if (!this.checkAuthStatus()) {
            if (redirectPage) {
                sessionStorage.setItem('redirectAfterLogin', redirectPage);
            }
            window.location.href = 'admin-login.html';
            return false;
        }
        return true;
    }

    login(username, password) {
        if (username === 'admin' && password === 'admin123') {
            this.isLoggedIn = true;
            this.currentUser = username;
            this.loginTime = new Date();
            
            localStorage.setItem('adminLoggedIn', 'true');
            localStorage.setItem('adminUsername', username);
            localStorage.setItem('loginTime', this.loginTime.toISOString());
            
            return true;
        }
        return false;
    }

    logout() {
        this.isLoggedIn = false;
        this.currentUser = null;
        this.loginTime = null;
        
        localStorage.removeItem('adminLoggedIn');
        localStorage.removeItem('adminUsername');
        localStorage.removeItem('loginTime');
        sessionStorage.clear();
        
        window.location.href = 'admin-login.html';
    }

    setupSessionMonitoring() {
        // Check session every minute
        setInterval(() => {
            if (this.isLoggedIn && !this.checkAuthStatus()) {
                alert('Session expired. Please login again.');
                this.logout();
            }
        }, 60000);

        // Extend session on user activity
        ['click', 'keypress', 'scroll', 'mousemove'].forEach(event => {
            document.addEventListener(event, () => {
                if (this.isLoggedIn) {
                    localStorage.setItem('loginTime', new Date().toISOString());
                }
            });
        });
    }

    getSessionInfo() {
        if (!this.isLoggedIn) return null;
        
        const timeLeft = this.sessionTimeout - (Date.now() - this.loginTime.getTime());
        return {
            username: this.currentUser,
            loginTime: this.loginTime,
            timeLeft: Math.max(0, timeLeft),
            isActive: timeLeft > 0
        };
    }
}

// Global auth instance
const auth = new AuthManager();

// Helper functions for pages
function requireAuth(redirectPage = null) {
    return auth.requireAuth(redirectPage || window.location.pathname);
}

function logout() {
    auth.logout();
}

function getSessionInfo() {
    return auth.getSessionInfo();
}

function isAuthenticated() {
    return auth.checkAuthStatus();
}