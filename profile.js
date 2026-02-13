// Profile Page Logic

document.addEventListener('DOMContentLoaded', () => {
    initializeProfile();
    setupTabs();
    setupSettings();
});

function initializeProfile() {
    // Verify Auth
    const user = Auth.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Role Handling
    if (user.role === 'parent' && user.linkedStudentIds && user.linkedStudentIds.length > 0) {
        // Parent viewing Student
        const studentId = user.linkedStudentIds[0]; // Simple 1st student for now
        const allUsers = Auth.getUsers();
        // linkedStudentIds stores IDs as strings
        const student = allUsers.find(u => u.id === studentId);

        if (student) {
            loadStudentProfile(student);
            document.getElementById('user-title').textContent = `Ата-ана: ${user.name}`;
            return;
        }
    } else if (user.role === 'admin') {
        // Admin viewing own? Or redirect to admin panel?
        // Only show basic profile or admin link
        document.getElementById('user-name').textContent = 'Әкімші';
        return;
    }

    // Normal Student Profile
    loadStudentProfile(user);
}

function loadStudentProfile(studentUser) {
    const stats = studentUser.stats || { level: 1, xp: 0 };
    const userName = studentUser.name || studentUser.username;

    // Update profile header
    document.getElementById('user-name').textContent = userName;
    document.getElementById('user-level').textContent = stats.level;
    document.getElementById('current-level').textContent = stats.level;

    // Update user title based on level
    const title = getUserTitle(stats.level);
    document.getElementById('user-title').textContent = title;

    // Update mini stats
    document.getElementById('total-badges').textContent = window.achievementSystem.getUnlockedCount();
    document.getElementById('streak-days').textContent = stats.streak_days || 0;
    document.getElementById('games-completed').textContent = stats.games_completed || 0;

    // Update XP bar
    const currentXP = stats.xp || 0;
    const nextLevelXP = window.achievementSystem.getXPForLevel(stats.level);
    const xpPercent = (currentXP / nextLevelXP) * 100;

    document.getElementById('current-xp').textContent = currentXP;
    document.getElementById('next-level-xp').textContent = nextLevelXP;
    document.getElementById('xp-fill').style.width = `${xpPercent}%`;

    // Update avatar
    // Use user.avatar if available, otherwise default
    if (studentUser.avatar) {
        document.getElementById('user-avatar').src = studentUser.avatar;
    }
    // Load achievements/stats for this student
    if (window.achievementSystem) {
        window.achievementSystem.loadUser(studentUser.id);
    }

    loadBadges();
    loadStats();
    loadActivities(studentUser);
}

function getUserTitle(level) {
    if (level >= 20) return 'Аса Маман';
    if (level >= 15) return 'Ұстаз';
    if (level >= 10) return 'Білгір';
    if (level >= 5) return 'Үздік оқушы';
    if (level >= 3) return 'Белсенді оқушы';
    return 'Жаңадан бастаған';
}

function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Remove active class from all tabs
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked tab
            button.classList.add('active');
            document.getElementById(`${targetTab}-tab`).classList.add('active');
        });
    });
}

function loadBadges() {
    const container = document.getElementById('badges-container');
    container.innerHTML = '';

    ACHIEVEMENTS.forEach(achievement => {
        const isUnlocked = window.achievementSystem.isUnlocked(achievement.id);
        const progress = window.achievementSystem.getAchievementProgress(achievement.id);

        const badgeCard = document.createElement('div');
        badgeCard.className = `badge-card ${isUnlocked ? 'unlocked' : 'locked'}`;
        badgeCard.setAttribute('data-filter', isUnlocked ? 'unlocked' : 'locked');

        badgeCard.innerHTML = `
            <span class="badge-icon" style="color: ${achievement.color}">${achievement.icon}</span>
            <h4>${achievement.name}</h4>
            <p>${achievement.description}</p>
            ${!isUnlocked ? `
                <div class="badge-progress">
                    <p>Прогресс: ${Math.floor(progress)}%</p>
                    <div class="badge-progress-bar">
                        <div class="badge-progress-fill" style="width: ${progress}%; background: ${achievement.color}"></div>
                    </div>
                </div>
            ` : `<div class="badge-progress"><p style="color: ${achievement.color}; font-weight: bold;">✓ Ашылды!</p></div>`}
        `;

        container.appendChild(badgeCard);
    });

    // Setup filter
    setupBadgeFilter();
}

function setupBadgeFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const badges = document.querySelectorAll('.badge-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter');

            // Update active filter button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Filter badges
            badges.forEach(badge => {
                if (filter === 'all') {
                    badge.style.display = 'block';
                } else {
                    const badgeFilter = badge.getAttribute('data-filter');
                    badge.style.display = badgeFilter === filter ? 'block' : 'none';
                }
            });
        });
    });
}

function loadStats() {
    const stats = window.achievementSystem.stats;

    // Update stat cards
    document.getElementById('total-days').textContent = stats.streak_days || 0;
    document.getElementById('total-achievements').textContent = window.achievementSystem.getUnlockedCount();
    document.getElementById('total-games').textContent = stats.games_completed || 0;
    document.getElementById('total-lessons').textContent = stats.lessons_watched || 0;

    // Create simple chart (you can integrate Chart.js for better charts)
    createWeeklyChart();
}

function createWeeklyChart() {
    // Simple bar chart using div elements
    const canvas = document.getElementById('weekly-chart');
    if (!canvas) return;

    // For a real implementation, use Chart.js
    canvas.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Графикті көру үшін Chart.js кітапханасы қажет</p>';
}

function loadActivities(studentUser) {
    const feed = document.getElementById('activity-feed');
    if (!feed) return;

    if (!studentUser) return;

    // Auth uses 'ba_activity_log' and we have getStudentLogs
    // But we need to make sure we are not reading 'userActivities' anymore
    const activities = Auth.getStudentLogs(studentUser.id);

    if (activities.length === 0) {
        feed.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Әлі белсенділік жоқ</p>';
        return;
    }

    feed.innerHTML = '';

    // Sort by timestamp desc
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    activities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';

        const timeAgo = getTimeAgo(new Date(activity.timestamp));
        // Use FontAwesome icons based on action type
        let icon = '<i class="fas fa-star"></i>';
        if (activity.action === 'login') icon = '<i class="fas fa-sign-in-alt"></i>';
        if (activity.action === 'logout') icon = '<i class="fas fa-sign-out-alt"></i>';
        if (activity.action === 'game_complete') icon = '<i class="fas fa-gamepad"></i>';
        if (activity.action === 'page_view') icon = '<i class="fas fa-eye"></i>';
        if (activity.action === 'achievement') icon = '<i class="fas fa-trophy"></i>';

        activityItem.innerHTML = `
            <div class="activity-icon">
                ${icon}
            </div>
            <div class="activity-content">
                <p><strong>${activity.action === 'login' ? 'Жүйеге кіру' : activity.description}</strong></p>
                <p class="activity-desc">${activity.description}</p>
                <span class="activity-time">${timeAgo}</span>
            </div>
        `;

        feed.appendChild(activityItem);
    });
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);

    if (seconds < 60) return 'Жаңа ғана';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} минут бұрын`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} сағат бұрын`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} күн бұрын`;

    return date.toLocaleDateString('kk-KZ');
}

function setupSettings() {
    const saveBtn = document.querySelector('.save-settings-btn');
    if (!saveBtn) return;

    // Load saved settings
    const user = Auth.getCurrentUser();
    if (!user) return;

    const nameInput = document.getElementById('setting-name');
    const emailInput = document.getElementById('setting-email');

    if (nameInput) nameInput.value = user.name || user.username;
    if (emailInput) emailInput.value = user.email || '';

    saveBtn.addEventListener('click', () => {
        if (nameInput) user.name = nameInput.value;
        if (emailInput) user.email = emailInput.value;

        // Save to DB
        Auth.updateUser(user);

        // Show success message
        showNotification('Баптаулар сақталды!', 'success');

        // Refresh profile info
        initializeProfile();
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = 'simple-notification';
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${type === 'success' ? '#00b894' : '#6c5ce7'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 0.5rem;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideInUp 0.3s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Profile editing functions
function editProfile() {
    const modal = document.getElementById('edit-modal');
    const nameInput = document.getElementById('edit-name');

    const user = Auth.getCurrentUser();
    if (user) {
        nameInput.value = user.name || user.username;
    }

    modal.classList.add('active');
}

function closeEditModal() {
    const modal = document.getElementById('edit-modal');
    modal.classList.remove('active');
}

function saveProfile() {
    const nameInput = document.getElementById('edit-name');
    const newName = nameInput.value.trim();
    const user = Auth.getCurrentUser();

    if (newName && user) {
        user.name = newName;
        Auth.updateUser(user); // Need to implement this in Auth or manually here

        showNotification('Профиль жаңартылды!', 'success');
        initializeProfile();
        closeEditModal();
    }
}

function changeAvatar() {
    // Generate random avatar
    const seeds = ['Student', 'Scholar', 'Learner', 'Reader', 'Thinker', 'Winner', 'Hero', 'Star'];
    const randomSeed = seeds[Math.floor(Math.random() * seeds.length)] + Date.now();
    const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`;

    document.getElementById('user-avatar').src = newAvatar;

    const user = Auth.getCurrentUser();
    if (user) {
        user.avatar = newAvatar;
        Auth.updateUser(user);
    }

    showNotification('Аватар өзгертілді!', 'success');
}

// Close modal on outside click
window.addEventListener('click', (e) => {
    const modal = document.getElementById('edit-modal');
    if (e.target === modal) {
        closeEditModal();
    }
});

// Add simple animations
const animStyle = document.createElement('style');
animStyle.innerHTML = `
@keyframes slideInUp {
    from {
        transform: translateY(100px);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
}
`;
document.head.appendChild(animStyle);
