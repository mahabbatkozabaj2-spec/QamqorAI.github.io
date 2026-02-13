document.addEventListener('DOMContentLoaded', () => {
    // 1. Auth Check - Parent Only
    const user = Auth.getCurrentUser();
    if (!user || user.role !== 'parent') {
        window.location.href = 'login.html';
        return;
    }

    // 2. Navigation Logic
    const navItems = document.querySelectorAll('.nav-item[data-target]');
    const sections = document.querySelectorAll('.view-section');

    function switchView(target) {
        navItems.forEach(n => n.classList.toggle('active', n.dataset.target === target));
        sections.forEach(s => s.classList.toggle('active', s.id === target));
        if (target === 'assignments') renderTasks(linkedStudentId);
        if (target === 'monitoring') renderLogs(linkedStudentId);
        if (target === 'achievements') renderAchievements(linkedStudentId);
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => switchView(item.dataset.target));
    });

    document.getElementById('logout-btn').addEventListener('click', () => Auth.logout());

    // 3. Load Child Data
    // Assuming single child for now, or take the first one
    const linkedStudentId = user.linkedStudentIds && user.linkedStudentIds.length > 0 ? user.linkedStudentIds[0] : null;

    if (!linkedStudentId) {
        document.getElementById('child-info-container').innerHTML = '<p style="color:red;">Бала тіркелмеген. Админге хабарласыңыз.</p>';
        return;
    }

    const allUsers = Auth.getUsers();
    const student = allUsers.find(u => u.id === linkedStudentId);

    if (!student) {
        document.getElementById('child-info-container').innerHTML = '<p style="color:red;">Бала деректері табылмады.</p>';
        return;
    }

    // 4. Populate Info
    renderChildInfo(student);
    renderStats(student);
    renderLogs(student.id);
});

function renderChildInfo(student) {
    const container = document.getElementById('child-info-container');
    const diagnosis = student.details && student.details.diagnosis ? student.details.diagnosis : 'Жоқ';

    container.innerHTML = `
        <div class="info-row">
            <span class="info-label">Аты-жөні:</span>
            <span class="info-value">${student.name}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Логин:</span>
            <span class="info-value">${student.username}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Жасы:</span>
            <span class="info-value">${student.age || '-'}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Сыныбы:</span>
            <span class="info-value">${student.class || '-'}</span>
        </div>
        <div class="info-row" style="border-bottom: none;">
            <span class="info-label">Ерекшеліктері:</span>
            <span class="info-value" style="color: #e17055; font-weight: bold;">${diagnosis}</span>
        </div>
    `;
}

function renderStats(student) {
    const stats = student.stats || { xp: 0, level: 1, games_completed: 0, streak_days: 0 };

    document.getElementById('stat-level').textContent = stats.level;
    document.getElementById('stat-xp').textContent = stats.xp;
    document.getElementById('stat-games').textContent = stats.games_completed;
    document.getElementById('stat-streak').textContent = stats.streak_days;
}

function renderLogs(studentId) {
    // Use Auth helper
    const studentLogs = Auth.getStudentLogs(studentId);
    const tbody = document.getElementById('activity-log-body');

    tbody.innerHTML = '';

    if (studentLogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center; color:#999;">Әрекеттер жоқ</td></tr>';
        return;
    }

    // Sort descending
    studentLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    studentLogs.forEach(log => {
        const tr = document.createElement('tr');
        const date = new Date(log.timestamp).toLocaleString('kk-KZ');

        // Translate common actions
        let actionText = log.action;
        let badgeClass = 'role-student'; // Just for color

        if (actionText === 'login') actionText = 'Кіру';
        if (actionText === 'logout') actionText = 'Шығу';
        if (actionText === 'game_complete') actionText = 'Ойын аяқталды';
        if (actionText === 'page_view') actionText = 'Бетті қарау';
        if (actionText === 'achievement') {
            actionText = 'Жетістік';
            badgeClass = 'role-admin'; // Purple/Different color
        }

        tr.innerHTML = `
            <td>${date}</td>
            <td><span class="role-badge ${badgeClass}" style="background: #e0f7fa; color: #006064; padding: 4px 8px; border-radius: 4px;">${actionText}</span></td>
            <td>${log.description}</td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAchievements(studentId) {
    if (!window.achievementSystem) return;

    // Load student context
    window.achievementSystem.loadUser(studentId);
    const unlockedIds = window.achievementSystem.unlockedAchievements;

    const container = document.getElementById('achievements-list'); // Ensure this ID exists in HTML
    if (!container) return; // Wait, parent.html has id="achievements-list"

    container.innerHTML = '';

    if (unlockedIds.length === 0) {
        container.innerHTML = '<p style="color:#999;">Әзірге жетістіктер жоқ.</p>';
        return;
    }

    // Need ACHIEVEMENTS constant. It's in achievements.js which is loaded.
    // assuming ACHIEVEMENTS is global
    if (typeof ACHIEVEMENTS === 'undefined') return;

    unlockedIds.forEach(id => {
        const ach = ACHIEVEMENTS.find(a => a.id === id);
        if (ach) {
            const card = document.createElement('div');
            card.className = 'achievement-mini-card';
            card.style.cssText = `
                display: flex; align-items: center; gap: 10px; 
                background: #fff; padding: 10px; border-radius: 8px; 
                border: 1px solid #eee; box-shadow: 0 2px 5px rgba(0,0,0,0.05);
                width: calc(50% - 0.5rem);
            `;
            card.innerHTML = `
                <div style="font-size: 2rem;">${ach.icon}</div>
                <div>
                    <div style="font-weight: bold; color: ${ach.color}">${ach.name}</div>
                    <div style="font-size: 0.8rem; color: #666;">${ach.description}</div>
                </div>
            `;
            container.appendChild(card);
        }
    });
}

function renderTasks(studentId) {
    const tasks = JSON.parse(localStorage.getItem('bilimAlemiTasks') || '[]');
    const studentTasks = tasks.filter(t => t.studentId === studentId).reverse();
    const list = document.getElementById('parent-tasks-list');

    list.innerHTML = '';

    if (studentTasks.length === 0) {
        list.innerHTML = '<p style="color:#999;">Тапсырмалар жоқ.</p>';
        return;
    }

    studentTasks.forEach(task => {
        const div = document.createElement('div');
        div.className = 'card';
        // Check if task is completed (naive check against logs or status)
        // For now, just display status
        const isDone = task.status === 'completed';
        const color = isDone ? '#00b894' : '#fdcb6e';
        const statusText = isDone ? 'Орындалды' : 'Орындалуда';

        div.style = `padding: 1rem; border-left: 5px solid ${color}; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); margin-bottom: 1rem;`;
        div.innerHTML = `
            <div style="font-weight:bold; color: #333; font-size: 1.1rem;">${task.description}</div>
            <div style="margin: 0.5rem 0; color: #666;">Түрі: ${task.type}</div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
                <span style="font-size:0.8rem; color:#999;">${new Date(task.date).toLocaleString()}</span>
                <span style="font-weight: bold; color: ${color};">${statusText}</span>
            </div>
        `;
        list.appendChild(div);
    });
}

// Update switchView to call renderTasks
// Modify the original switchView call in DOMContentLoaded
// Since we can't easily replace inside the event listener without rewriting the whole file,
// we will just append a new listener that hooks into clicks if we can, or we can rewrite the file.
// Actually, rewriting the whole file is cleaner to integrate renderTasks into the flow.

