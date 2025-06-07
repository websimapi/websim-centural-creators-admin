// Authentication Service

class AuthService {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        
        // Load user from session if available
        this.loadUserFromSession();
    }
    
    /**
     * Load user from session storage if available
     */
    loadUserFromSession() {
        const savedUser = sessionStorage.getItem('cc_user');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.isAuthenticated = true;
                console.log('User loaded from session:', this.currentUser.name);
            } catch (e) {
                console.error('Error parsing saved user:', e);
                this.logout();
            }
        } else {
            // For demo purposes, simulate a logged-in user
            this.simulateLogin();
        }
    }
    
    /**
     * Simulate a logged-in user for demo purposes
     */
    simulateLogin() {
        this.currentUser = {
            id: '1',
            name: '@api',
            email: 'api@centralcreators.com',
            role: 'Team Lead',
            permissions: ['view_all', 'edit_all', 'approve_applications', 'access_ai']
        };
        this.isAuthenticated = true;
        sessionStorage.setItem('cc_user', JSON.stringify(this.currentUser));
    }
    
    /**
     * Login with credentials
     * @param {string} email - User email
     * @param {string} password - User password
     * @returns {Promise} - Promise resolving to user object or error
     */
    async login(email, password) {
        // In a real application, this would make an API call to authenticate
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (email === 'api@centralcreators.com' && password === 'password') {
                    this.currentUser = {
                        id: '1',
                        name: '@api',
                        email: 'api@centralcreators.com',
                        role: 'Team Lead',
                        permissions: ['view_all', 'edit_all', 'approve_applications', 'access_ai']
                    };
                    this.isAuthenticated = true;
                    sessionStorage.setItem('cc_user', JSON.stringify(this.currentUser));
                    resolve(this.currentUser);
                } else {
                    reject(new Error('Invalid credentials'));
                }
            }, 800);
        });
    }
    
    /**
     * Log out the current user
     */
    logout() {
        this.currentUser = null;
        this.isAuthenticated = false;
        sessionStorage.removeItem('cc_user');
    }
    
    /**
     * Check if user has a specific permission
     * @param {string} permission - Permission to check
     * @returns {boolean} - Whether user has permission
     */
    hasPermission(permission) {
        if (!this.isAuthenticated || !this.currentUser) return false;
        return this.currentUser.permissions.includes(permission);
    }
    
    /**
     * Get the current user
     * @returns {Object|null} - Current user or null if not authenticated
     */
    getUser() {
        return this.currentUser;
    }
    
    /**
     * Check if user is authenticated
     * @returns {boolean} - Whether user is authenticated
     */
    checkAuth() {
        return this.isAuthenticated;
    }
}

// Create and export singleton instance
export const authService = new AuthService();