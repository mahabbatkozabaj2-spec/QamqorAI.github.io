/**
 * Authentication & Role Management System
 * Handles users, roles, linking, and activity logging.
 */

const Auth = {
    // Keys for LocalStorage
    KEYS: {
        USERS: 'ba_users',
        CURRENT_USER: 'ba_current_user',
        ACTIVITY_LOG: 'ba_activity_log'
    },

    // Initialize the system
    init() {
        if (!localStorage.getItem(this.KEYS.USERS)) {
            // Seed default Admin account
            const defaultAdmin = {
                id: 'admin_01',
                username: 'admin',
                password: 'password123', // Simple for demo
                role: 'admin',
                name: 'Бас Админ',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin'
            };
            this.saveUsers([defaultAdmin]);
        }

        // Log page visit if user is logged in
        const user = this.getCurrentUser();
        if (user) {
            this.logActivity('page_view', `Бетті қарау: ${document.title}`);
        }
    },

    // Get all users
    getUsers() {
        return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
    },

    // Save users
    saveUsers(users) {
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
    },

    // Get current logged in user
    getCurrentUser() {
        return JSON.parse(localStorage.getItem(this.KEYS.CURRENT_USER));
    },

    // Create a new user (Admin only function ideally)
    createUser(userData) {
        const users = this.getUsers();

        if (users.find(u => u.username === userData.username)) {
            throw new Error('Пайдаланушы аты бос емес');
        }

        const newUser = {
            id: userData.role + '_' + Date.now(),
            ...userData,
            createdAt: new Date().toISOString(),
            firstLogin: true
        };

        if (userData.role === 'student') {
            newUser.stats = {
                xp: 0,
                level: 1,
                streak_days: 0,
                games_completed: 0,
                lessons_watched: 0
            };
        }

        users.push(newUser);
        this.saveUsers(users);
        return newUser;
    },

    // Update user data
    updateUser(updatedUser) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === updatedUser.id);

        if (index !== -1) {
            users[index] = updatedUser;
            this.saveUsers(users);

            // If updating current user, update session storage too
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === updatedUser.id) {
                localStorage.setItem(this.KEYS.CURRENT_USER, JSON.stringify(updatedUser));
            }
            return true;
        }
        return false;
    },

    // Login
    login(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            // If user is student, check first login logic (handled in UI usually)
            user.firstLogin = false;
            // Update user in DB to reflect seen
            const index = users.findIndex(u => u.id === user.id);
            users[index].firstLogin = false;
            this.saveUsers(users);

            localStorage.setItem(this.KEYS.CURRENT_USER, JSON.stringify(user));
            this.logActivity('login', 'Жүйеге кіру', user.id);
            return { success: true, user };
        }
        return { success: false, message: 'Құпия сөз немесе логин қате' };
    },

    // Logout
    logout() {
        this.logActivity('logout', 'Жүйеден шығу');
        localStorage.removeItem(this.KEYS.CURRENT_USER);
        window.location.href = 'login.html';
    },

    // Log Activity (For monitoring)
    logActivity(action, description, specificUserId = null) {
        const user = this.getCurrentUser();
        const userId = specificUserId || (user ? user.id : 'guest');

        // If guest and not login attempt, maybe don't log or log as anonymous?
        // Requirement: Teacher can view actions of all students.

        const logs = JSON.parse(localStorage.getItem(this.KEYS.ACTIVITY_LOG) || '[]');
        const logEntry = {
            id: Date.now(),
            userId,
            userName: user ? user.name : 'Қонақ',
            action,
            description,
            timestamp: new Date().toISOString()
        };

        logs.unshift(logEntry); // Add to top
        // Keep limit to prevent overflow
        if (logs.length > 1000) logs.pop();

        localStorage.setItem(this.KEYS.ACTIVITY_LOG, JSON.stringify(logs));
    },

    // Get logs for a specific student
    getStudentLogs(studentId) {
        const logs = JSON.parse(localStorage.getItem(this.KEYS.ACTIVITY_LOG) || '[]');
        return logs.filter(log => log.userId === studentId);
    },

    // Get linked students for a parent
    getParentStudents(parentId) {
        const users = this.getUsers();
        // Assuming parent has a list of student IDs or students have parent ID
        // Let's go with Parent has "linkedStudentIds"
        const parent = users.find(u => u.id === parentId);
        if (!parent || !parent.linkedStudentIds) return [];

        return users.filter(u => parent.linkedStudentIds.includes(u.id));
    },

    // Check if user can access Games
    canPlayGames() {
        const user = this.getCurrentUser();
        // Requirement: "if user first entered site only theory available, if student enter account he can play"
        // Interpretation: Guests -> No Games. Logged In Students -> Yes Games.
        return !!user && (user.role === 'student' || user.role === 'admin');
    }
};

// Initialize on load
Auth.init();
