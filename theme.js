// Dark Theme System

class ThemeManager {
    constructor() {
        this.theme = this.loadTheme();
        this.applyTheme();
        this.setupToggle();
    }

    loadTheme() {
        return localStorage.getItem('theme') || 'light';
    }

    saveTheme(theme) {
        localStorage.setItem('theme', theme);
    }

    applyTheme() {
        if (this.theme === 'dark') {
            document.body.classList.add('dark-theme');
            this.updateToggleIcon(true);
        } else {
            document.body.classList.remove('dark-theme');
            this.updateToggleIcon(false);
        }
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.saveTheme(this.theme);
        this.applyTheme();

        // Add transition animation
        document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    setupToggle() {
        const toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.toggleTheme());
        }
    }

    updateToggleIcon(isDark) {
        const toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            const icon = toggleBtn.querySelector('i');
            if (icon) {
                icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
            }
        }
    }
}

// Initialize theme system
const themeManager = new ThemeManager();

// Add dark theme CSS
const darkThemeStyles = document.createElement('style');
darkThemeStyles.innerHTML = `
/* Dark Theme Styles */
body.dark-theme {
    background-color: #1a1a2e;
    color: #eee;
}

body.dark-theme header {
    background: linear-gradient(135deg, #16213e 0%, #0f3460 100%);
    border-bottom: 1px solid #2a2a3e;
}

body.dark-theme .logo {
    color: #fff;
}

body.dark-theme .nav-link {
    color: #ccc;
}

body.dark-theme .nav-link:hover,
body.dark-theme .nav-link.active {
    color: #fff;
    background: rgba(255, 255, 255, 0.1);
}

body.dark-theme .a11y-btn {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
}

body.dark-theme .a11y-btn:hover {
    background: rgba(255, 255, 255, 0.2);
}

body.dark-theme main {
    background-color: #1a1a2e;
}

body.dark-theme .feature-card,
body.dark-theme .interactive-container,
body.dark-theme .dashboard-card {
    background: #16213e;
    color: #eee;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
}

body.dark-theme .feature-card:hover,
body.dark-theme .interactive-container:hover,
body.dark-theme .dashboard-card:hover {
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.6);
}

body.dark-theme .search-box {
    background: #16213e;
    color: #eee;
    border: 2px solid #2a2a3e;
}

body.dark-theme .search-box::placeholder {
    color: #888;
}

body.dark-theme .search-box:focus {
    border-color: var(--primary-color);
    box-shadow: 0 5px 15px rgba(108, 92, 231, 0.3);
}

body.dark-theme #search-results {
    background: #16213e;
    border: 1px solid #2a2a3e;
}

body.dark-theme #search-results a {
    color: #eee;
}

body.dark-theme #search-results a:hover {
    background: #0f3460 !important;
}

body.dark-theme .cta-btn {
    box-shadow: 0 4px 15px rgba(108, 92, 231, 0.4);
}

body.dark-theme .cta-btn:hover {
    box-shadow: 0 6px 20px rgba(108, 92, 231, 0.5);
}

body.dark-theme footer {
    background: #0f1419;
    border-top: 1px solid #2a2a3e;
}

/* Dark theme for games */
body.dark-theme .hero-option {
    background: #16213e;
    border: 2px solid #2a2a3e;
}

body.dark-theme .hero-option:hover {
    border-color: var(--primary-color);
    background: #1e2d4d;
}

body.dark-theme .fill-blank-container {
    background: #16213e;
    border: 1px solid #2a2a3e;
}

body.dark-theme .blank-slot {
    background: #0f3460;
    border: 2px dashed #555;
}

body.dark-theme .word-option {
    background: #16213e;
    color: #eee;
    border: 2px solid #2a2a3e;
}

body.dark-theme .drop-zone {
    background: #16213e;
    border-color: #2a2a3e;
}

body.dark-theme .seq-item,
body.dark-theme .sort-item {
    background: #16213e;
    color: #eee;
    border: 2px solid #2a2a3e;
}

body.dark-theme .sorter-bin {
    background: #16213e;
    border: 2px dashed #2a2a3e;
}

body.dark-theme .memory-card {
    background: #16213e;
    border: 2px solid #2a2a3e;
}

body.dark-theme .memory-card.flipped {
    background: #1e2d4d;
}

/* Dark theme for profile */
body.dark-theme .profile-hero {
    background: linear-gradient(135deg, #16213e 0%, #0f3460 100%);
}

body.dark-theme .stat-card,
body.dark-theme .badge-card,
body.dark-theme .settings-group,
body.dark-theme .chart-container,
body.dark-theme .subject-progress,
body.dark-theme .activity-feed {
    background: #16213e;
    color: #eee;
}

body.dark-theme .badge-card.locked {
    opacity: 0.4;
}

body.dark-theme .activity-item {
    background: #1e2d4d;
    border-left-color: var(--primary-color);
}

body.dark-theme .activity-item:hover {
    background: #253751;
}

body.dark-theme .progress-bar-wrapper {
    background: #0f3460;
}

body.dark-theme .setting-item input[type="text"],
body.dark-theme .setting-item input[type="email"] {
    background: #0f3460;
    color: #eee;
    border-color: #2a2a3e;
}

body.dark-theme .setting-item input[type="text"]:focus,
body.dark-theme .setting-item input[type="email"]:focus {
    border-color: var(--primary-color);
}

body.dark-theme .modal-content {
    background: #16213e;
    color: #eee;
}

body.dark-theme .form-group input {
    background: #0f3460;
    color: #eee;
    border-color: #2a2a3e;
}

/* Dark theme for lessons */
body.dark-theme .video-container {
    background: #16213e;
}

body.dark-theme .lesson-card {
    background: #16213e;
    border: 1px solid #2a2a3e;
}

/* Dark theme for works */
body.dark-theme .hero {
    background: linear-gradient(135deg, #16213e 0%, #0f3460 100%) !important;
}

/* Smooth transitions */
body.dark-theme * {
    transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

/* Override some gradients for dark theme */
body.dark-theme .mascot-hero {
    background: linear-gradient(120deg, #16213e 0%, #0f3460 100%) !important;
}

body.dark-theme .speech-bubble {
    background: #1e2d4d !important;
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.5) !important;
}

body.dark-theme .speech-bubble h1,
body.dark-theme .speech-bubble h2 {
    color: #fff !important;
}

body.dark-theme .speech-bubble p {
    color: #ccc !important;
}

body.dark-theme #daily-quote {
    color: #eee !important;
}

body.dark-theme #quote-author {
    color: #aaa !important;
}

/* Task badges in dark mode */
body.dark-theme .task-badge {
    opacity: 0.95;
}

/* Floating shapes in dark mode */
body.dark-theme .floating-shape {
    background: rgba(255, 255, 255, 0.05) !important;
}

/* Glowing effect for primary elements in dark mode */
body.dark-theme .cta-btn {
    box-shadow: 0 0 20px rgba(108, 92, 231, 0.3);
}

body.dark-theme .cta-btn:hover {
    box-shadow: 0 0 30px rgba(108, 92, 231, 0.5);
}

/* Make images slightly dimmer in dark mode */
body.dark-theme img:not(.hero-mascot-img):not([id="user-avatar"]) {
    opacity: 0.9;
    transition: opacity 0.3s ease;
}

body.dark-theme img:hover {
    opacity: 1;
}

/* Scrollbar for dark theme */
body.dark-theme::-webkit-scrollbar {
    width: 12px;
}

body.dark-theme::-webkit-scrollbar-track {
    background: #0f1419;
}

body.dark-theme::-webkit-scrollbar-thumb {
    background: #2a2a3e;
    border-radius: 6px;
}

body.dark-theme::-webkit-scrollbar-thumb:hover {
    background: #3a3a4e;
}
`;

document.head.appendChild(darkThemeStyles);

// Export for use in other modules
window.themeManager = themeManager;
