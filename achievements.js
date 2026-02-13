// Achievements and Badges System

const ACHIEVEMENTS = [
    {
        id: 'first_step',
        name: 'Бірінші қадам',
        description: 'Бірінші ойынды аяқтадыңыз!',
        icon: '🎯',
        color: '#6c5ce7',
        requirement: 'games_completed',
        threshold: 1,
        xp: 50
    },
    {
        id: 'game_master',
        name: 'Ойын шебері',
        description: 'Барлық ойындарды өттіңіз!',
        icon: '🏆',
        color: '#fdcb6e',
        requirement: 'games_completed',
        threshold: 6,
        xp: 200
    },
    {
        id: 'kozha_expert',
        name: 'Қожа сарапшысы',
        description: 'Қожа туралы барлық тапсырмаларды орындадыңыз',
        icon: '📚',
        color: '#00b894',
        requirement: 'kozha_tasks',
        threshold: 5,
        xp: 150
    },
    {
        id: 'daily_warrior',
        name: 'Күн сайынғы жауынгер',
        description: '7 күн қатарынан кірдіңіз',
        icon: '🔥',
        color: '#e17055',
        requirement: 'streak_days',
        threshold: 7,
        xp: 100
    },
    {
        id: 'month_champion',
        name: 'Ай чемпионы',
        description: '30 күн қатарынан кірдіңіз',
        icon: '⭐',
        color: '#ff7675',
        requirement: 'streak_days',
        threshold: 30,
        xp: 500
    },
    {
        id: 'quiz_master',
        name: 'Викторина шебері',
        description: '10 тестті 100% дұрыс аяқтадыңыз',
        icon: '🎓',
        color: '#a29bfe',
        requirement: 'perfect_quizzes',
        threshold: 10,
        xp: 300
    },
    {
        id: 'reader',
        name: 'Оқырман',
        description: '5 шығарманы оқып шықтыңыз',
        icon: '📖',
        color: '#74b9ff',
        requirement: 'works_read',
        threshold: 5,
        xp: 100
    },
    {
        id: 'abai_fan',
        name: 'Абай әуесқойы',
        description: 'Абай туралы барлық материалдарды оқыдыңыз',
        icon: '✨',
        color: '#ffeaa7',
        requirement: 'abai_completed',
        threshold: 1,
        xp: 150
    },
    {
        id: 'speed_demon',
        name: 'Жылдам ойыншы',
        description: 'Ойынды 5 минуттан аз уақытта өттіңіз',
        icon: '⚡',
        color: '#fd79a8',
        requirement: 'fast_completion',
        threshold: 1,
        xp: 75
    },
    {
        id: 'perfectionist',
        name: 'Перфекционист',
        description: 'Барлық тапсырмаларды қатесіз орындадыңыз',
        icon: '💎',
        color: '#55efc4',
        requirement: 'perfect_score',
        threshold: 1,
        xp: 250
    },
    {
        id: 'social_butterfly',
        name: 'Белсенді оқушы',
        description: '10 пікір қалдырдыңыз',
        icon: '💬',
        color: '#81ecec',
        requirement: 'comments',
        threshold: 10,
        xp: 80
    },
    {
        id: 'level_10',
        name: '10-деңгей',
        description: '10-деңгейге жеттіңіз!',
        icon: '🌟',
        color: '#fab1a0',
        requirement: 'level',
        threshold: 10,
        xp: 0  // Already rewarded through XP
    }
];

class AchievementSystem {
    constructor() {
        this.currentUserId = null;
        // defer loading until needed or load default
        if (typeof Auth !== 'undefined') {
            const user = Auth.getCurrentUser();
            if (user) this.loadUser(user.id);
        }
        if (!this.unlockedAchievements) this.unlockedAchievements = [];
        if (!this.stats) this.stats = this.getEmptyStats();
    }

    loadUser(userId) {
        this.currentUserId = userId;
        this.unlockedAchievements = this.loadUnlockedAchievements(userId);
        this.stats = this.loadStats(userId);
    }

    getEmptyStats() {
        return {
            games_completed: 0,
            kozha_tasks: 0,
            streak_days: 0,
            perfect_quizzes: 0,
            works_read: 0,
            abai_completed: 0,
            fast_completion: 0,
            perfect_score: 0,
            comments: 0,
            level: 1,
            xp: 0,
            total_xp: 0,
            last_visit: new Date().toDateString()
        };
    }

    loadUnlockedAchievements(userId = null) {
        let key = 'unlockedAchievements';
        const uid = userId || (typeof Auth !== 'undefined' ? Auth.getCurrentUser()?.id : null);

        if (uid) key += `_${uid}`;

        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : [];
    }

    saveUnlockedAchievements() {
        let key = 'unlockedAchievements';
        const uid = this.currentUserId || (typeof Auth !== 'undefined' ? Auth.getCurrentUser()?.id : null);

        if (uid) key += `_${uid}`;

        localStorage.setItem(key, JSON.stringify(this.unlockedAchievements));
    }

    loadStats(userId = null) {
        let key = 'userStats';
        const uid = userId || (typeof Auth !== 'undefined' ? Auth.getCurrentUser()?.id : null);

        if (uid) key += `_${uid}`;

        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : this.getEmptyStats();
    }

    saveStats() {
        let key = 'userStats';
        const uid = this.currentUserId || (typeof Auth !== 'undefined' ? Auth.getCurrentUser()?.id : null);

        if (uid) key += `_${uid}`;

        localStorage.setItem(key, JSON.stringify(this.stats));
    }

    checkAchievements() {
        const newlyUnlocked = [];

        ACHIEVEMENTS.forEach(achievement => {
            // Skip if already unlocked
            if (this.unlockedAchievements.includes(achievement.id)) {
                return;
            }

            // Check if requirement is met
            const currentValue = this.stats[achievement.requirement] || 0;
            if (currentValue >= achievement.threshold) {
                this.unlockAchievement(achievement);
                newlyUnlocked.push(achievement);
            }
        });

        return newlyUnlocked;
    }

    unlockAchievement(achievement) {
        this.unlockedAchievements.push(achievement.id);
        this.saveUnlockedAchievements();

        // Award XP
        if (achievement.xp > 0) {
            this.addXP(achievement.xp);
        }

        // Show notification
        this.showAchievementNotification(achievement);

        // Add to activity feed
        this.addActivity({
            type: 'achievement',
            title: 'Жаңа бейдж алдыңыз!',
            description: `"${achievement.name}" бейджі ашылды`,
            icon: achievement.icon,
            timestamp: new Date()
        });
    }

    showAchievementNotification(achievement) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-notification-content">
                <div class="achievement-notification-icon" style="background: ${achievement.color}">
                    ${achievement.icon}
                </div>
                <div class="achievement-notification-text">
                    <h4>Жаңа жетістік!</h4>
                    <p><strong>${achievement.name}</strong></p>
                    <p class="small">${achievement.description}</p>
                    <p class="xp-reward">+${achievement.xp} XP</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Trigger confetti
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 500);
        }, 5000);
    }

    updateStat(stat, value) {
        if (!this.stats[stat]) {
            this.stats[stat] = 0;
        }
        this.stats[stat] += value;
        this.saveStats();

        // Check for new achievements
        this.checkAchievements();
    }

    addXP(amount) {
        this.stats.xp += amount;
        this.stats.total_xp += amount;

        // Check for level up
        this.checkLevelUp();
        this.saveStats();

        // Update user stats in Auth for consistency (helper visual only in this context)
        // Ideally games.js logic for Auth syncing should be here or centralized.
    }

    checkLevelUp() {
        const xpForNextLevel = this.getXPForLevel(this.stats.level);

        if (this.stats.xp >= xpForNextLevel) {
            this.stats.xp -= xpForNextLevel;
            this.stats.level += 1;
            this.showLevelUpNotification();

            // Check for level-based achievements
            this.checkAchievements();
        }
    }

    getXPForLevel(level) {
        // XP required increases with each level
        return 100 + (level - 1) * 50;
    }

    showLevelUpNotification() {
        const notification = document.createElement('div');
        notification.className = 'level-up-notification';
        notification.innerHTML = `
            <div class="level-up-content">
                <div class="level-up-icon">🎉</div>
                <h3>Деңгей көтерілді!</h3>
                <p>Сіз ${this.stats.level}-деңгейге жеттіңіз!</p>
            </div>
        `;

        document.body.appendChild(notification);

        if (typeof confetti === 'function') {
            confetti({
                particleCount: 200,
                spread: 100,
                origin: { y: 0.5 }
            });
        }

        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 500);
        }, 4000);
    }

    addActivity(activity) {
        // Also log to proper Auth system
        if (typeof Auth !== 'undefined') {
            Auth.logActivity('achievement', activity.description);
        }

        // Saving to local userActivities (legacy support/if different format needed)
        // using user key
        let key = 'userActivities';
        if (typeof Auth !== 'undefined') {
            const user = Auth.getCurrentUser();
            if (user) key += `_${user.id}`;
        }

        let activities = JSON.parse(localStorage.getItem(key) || '[]');
        activities.unshift({
            ...activity,
            timestamp: activity.timestamp.toISOString()
        });

        // Keep only last 50 activities
        if (activities.length > 50) {
            activities = activities.slice(0, 50);
        }

        localStorage.setItem(key, JSON.stringify(activities));
    }

    getAchievementProgress(achievementId) {
        const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
        if (!achievement) return 0;

        const currentValue = this.stats[achievement.requirement] || 0;
        return Math.min((currentValue / achievement.threshold) * 100, 100);
    }

    isUnlocked(achievementId) {
        return this.unlockedAchievements.includes(achievementId);
    }

    getUnlockedCount() {
        return this.unlockedAchievements.length;
    }

    getTotalCount() {
        return ACHIEVEMENTS.length;
    }

    updateStreak() {
        const today = new Date().toDateString();
        const lastVisit = this.stats.last_visit;

        if (lastVisit !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toDateString();

            if (lastVisit === yesterdayStr) {
                // Consecutive day
                this.stats.streak_days += 1;
            } else {
                // Streak broken
                this.stats.streak_days = 1;
            }

            this.stats.last_visit = today;
            this.saveStats();
            this.checkAchievements();
        }
    }
}

// Create global instance
window.achievementSystem = new AchievementSystem();

// Update streak on page load
window.achievementSystem.updateStreak();

// Expose functions for easy access
window.unlockAchievement = (id) => {
    const achievement = ACHIEVEMENTS.find(a => a.id === id);
    if (achievement) {
        window.achievementSystem.unlockAchievement(achievement);
    }
};

window.addXP = (amount) => {
    window.achievementSystem.addXP(amount);
};

window.updateGameProgress = (completed) => {
    window.achievementSystem.updateStat('games_completed', completed ? 1 : 0);
};

// Add notification styles dynamically
const style = document.createElement('style');
style.innerHTML = `
.achievement-notification {
    position: fixed;
    top: 100px;
    right: 20px;
    z-index: 10000;
    background: white;
    border-radius: 1rem;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    padding: 1.5rem;
    min-width: 300px;
    animation: slideInRight 0.5s ease;
}

.achievement-notification-content {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.achievement-notification-icon {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    flex-shrink: 0;
}

.achievement-notification-text h4 {
    margin: 0 0 0.3rem 0;
    color: var(--primary-color);
    font-size: 0.9rem;
}

.achievement-notification-text p {
    margin: 0.2rem 0;
    font-size: 1rem;
}

.achievement-notification-text .small {
    font-size: 0.85rem;
    color: #666;
}

.achievement-notification-text .xp-reward {
    font-weight: bold;
    color: #fdcb6e;
    font-size: 0.9rem;
}

.achievement-notification.fade-out {
    animation: fadeOut 0.5s ease;
}

.level-up-notification {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 10001;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 2rem;
    padding: 3rem;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: scaleIn 0.5s ease;
}

.level-up-icon {
    font-size: 5rem;
    margin-bottom: 1rem;
}

.level-up-content h3 {
    font-size: 2.5rem;
    margin-bottom: 0.5rem;
}

.level-up-content p {
    font-size: 1.3rem;
}

@keyframes slideInRight {
    from {
        transform: translateX(400px);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}

@keyframes scaleIn {
    from {
        transform: translate(-50%, -50%) scale(0.5);
        opacity: 0;
    }
    to {
        transform: translate(-50%, -50%) scale(1);
        opacity: 1;
    }
}

@keyframes fadeOut {
    to {
        opacity: 0;
        transform: translateX(400px);
    }
}
`;
document.head.appendChild(style);
