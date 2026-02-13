
document.addEventListener('DOMContentLoaded', () => {
    // 1. Auth Check
    const user = Auth.getCurrentUser();
    if (!user || user.role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }

    // 2. Navigation Logic
    const navItems = document.querySelectorAll('.nav-item[data-target]');
    const sections = document.querySelectorAll('.view-section');

    function switchView(targetId) {
        // Update nav
        navItems.forEach(n => n.classList.toggle('active', n.dataset.target === targetId));
        // Update sections
        sections.forEach(s => s.classList.toggle('active', s.id === targetId));

        // Refresh data
        if (targetId === 'monitoring') refreshLogs();
        if (targetId === 'create-parent') populateStudentDropdown();
        if (targetId === 'dashboard') { refreshUserList(); updateStats(); }
        if (targetId === 'assignments') { populateTaskStudentDropdown(); refreshTasksList(); }
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.target;
            switchView(target);
        });
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
        Auth.logout();
    });

    // 3. User List Logic
    function refreshUserList() {
        const users = Auth.getUsers();
        const tbody = document.getElementById('users-list-body');
        tbody.innerHTML = '';

        users.forEach(u => {
            let extra = '-';
            if (u.role === 'student') extra = `Сынып: ${u.class || ''}, Жасы: ${u.age || ''}`;
            if (u.role === 'parent') extra = `Байланысқан: ${getStudentName(u.linkedStudentIds?.[0])}`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${u.name}</td>
                <td>${u.username}</td>
                <td><span class="role-badge role-${u.role}">${getRoleName(u.role)}</span></td>
                <td>${extra}</td>
                <td style="text-align:center;">
                    ${u.role !== 'admin' ? `
                        <button onclick="deleteUser('${u.id}')" class="action-btn delete-btn" title="Өшіру">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : '-'}
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function getRoleName(role) {
        if (role === 'admin') return 'Әкімші';
        if (role === 'student') return 'Оқушы';
        if (role === 'parent') return 'Ата-ана';
        return role;
    }

    function getStudentName(id) {
        if (!id) return '-';
        const users = Auth.getUsers();
        const s = users.find(u => u.id === id);
        return s ? s.name : 'Unknown';
    }

    // 4. Create Student
    const studentForm = document.getElementById('create-student-form');
    if (studentForm) {
        studentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = new FormData(studentForm);

            try {
                const newUser = {
                    name: data.get('name'),
                    username: data.get('username'),
                    password: data.get('password'),
                    role: 'student',
                    age: data.get('age'),
                    class: data.get('class'),
                    details: {
                        diagnosis: data.get('diagnosis')
                    }
                };

                Auth.createUser(newUser);
                document.getElementById('student-msg').textContent = 'Оқушы сәтті құрылды!';
                studentForm.reset();
                setTimeout(() => { document.getElementById('student-msg').textContent = ''; }, 3000);
            } catch (err) {
                alert(err.message);
            }
        });
    }

    // 5. Create Parent
    function populateStudentDropdown() {
        const users = Auth.getUsers();
        const students = users.filter(u => u.role === 'student');
        const select = document.getElementById('link-student-select');
        select.innerHTML = '<option value="">Таңдаңыз...</option>';

        students.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = `${s.name} (${s.class}-сынып)`;
            select.appendChild(opt);
        });
    }

    const parentForm = document.getElementById('create-parent-form');
    if (parentForm) {
        parentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = new FormData(parentForm);
            const studentId = document.getElementById('link-student-select').value;

            if (!studentId) {
                alert('Оқушыны таңдаңыз!');
                return;
            }

            try {
                const newUser = {
                    name: data.get('name'),
                    username: data.get('username'),
                    password: data.get('password'),
                    role: 'parent',
                    linkedStudentIds: [studentId]
                };

                Auth.createUser(newUser);
                document.getElementById('parent-msg').textContent = 'Ата-ана сәтті құрылды!';
                parentForm.reset();
                setTimeout(() => { document.getElementById('parent-msg').textContent = ''; }, 3000);
            } catch (err) {
                alert(err.message);
            }
        });
    }

    // 6. Monitoring
    function refreshLogs() {
        const logs = JSON.parse(localStorage.getItem(Auth.KEYS.ACTIVITY_LOG) || '[]');
        const tbody = document.getElementById('activity-log-body');
        const filterUser = document.getElementById('monitor-filter')?.value;

        if (!tbody) return;
        tbody.innerHTML = '';

        // Populate filter dropdown if needed
        const filterSelect = document.getElementById('monitor-filter');
        if (filterSelect && filterSelect.options.length <= 1) {
            const users = Auth.getUsers().filter(u => u.role === 'student');
            users.forEach(u => {
                const opt = document.createElement('option');
                opt.value = u.id;
                opt.textContent = u.name;
                filterSelect.appendChild(opt);
            });
        }

        // Filter logic
        const filteredLogs = (!filterUser || filterUser === 'all')
            ? logs
            : logs.filter(l => l.userId === filterUser);

        // Show logs
        filteredLogs.forEach(log => {
            const tr = document.createElement('tr');
            const date = new Date(log.timestamp).toLocaleString('kk-KZ');
            tr.innerHTML = `
                <td>${date}</td>
                <td>${log.userName}</td>
                <td>${log.action}</td>
                <td>${log.description}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    if (document.getElementById('monitor-filter')) {
        document.getElementById('monitor-filter').addEventListener('change', refreshLogs);
    }

    // 7. Stats
    function updateStats() {
        const users = Auth.getUsers();
        const logs = JSON.parse(localStorage.getItem(Auth.KEYS.ACTIVITY_LOG) || '[]');

        const students = users.filter(u => u.role === 'student');
        const totalEl = document.getElementById('total-students');
        if (totalEl) totalEl.textContent = students.length;

        // Active today
        const today = new Date().toISOString().split('T')[0];
        const activeCount = new Set(logs.filter(l => l.timestamp.startsWith(today)).map(l => l.userId)).size;
        document.getElementById('active-today').textContent = activeCount;
    }

    // 8. Delete User
    window.deleteUser = function (id) {
        if (confirm('Бұл қолданушыны өшіруге сенімдісіз бе?')) {
            let users = Auth.getUsers();
            users = users.filter(u => u.id !== id);
            localStorage.setItem(Auth.KEYS.USERS, JSON.stringify(users));
            refreshUserList();
            updateStats();
        }
    };

    // 9. Assignments Logic
    function populateTaskStudentDropdown() {
        const users = Auth.getUsers();
        const students = users.filter(u => u.role === 'student');
        const select = document.getElementById('task-student-select');
        select.innerHTML = '<option value="">Оқушыны таңдаңыз...</option>';

        students.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s.id;
            opt.textContent = `${s.name}`;
            select.appendChild(opt);
        });
    }

    function refreshTasksList() {
        const tasks = JSON.parse(localStorage.getItem('bilimAlemiTasks') || '[]');
        const list = document.getElementById('tasks-list');
        list.innerHTML = '';

        if (tasks.length === 0) {
            list.innerHTML = '<p style="color:#999;">Тапсырмалар жоқ.</p>';
            return;
        }

        tasks.reverse().forEach(task => { // Newest first
            const div = document.createElement('div');
            div.className = 'card';
            div.style.padding = '1rem';
            div.style.borderLeft = '4px solid #6c5ce7';
            div.innerHTML = `
                <div style="font-weight:bold;">${getStudentName(task.studentId)}</div>
                <div>${task.description} <span style="font-size:0.8rem; color:#666;">(${task.type})</span></div>
                <div style="font-size:0.8rem; color:#999;">${new Date(task.date).toLocaleString()}</div>
            `;
            list.appendChild(div);
        });
    }

    const taskForm = document.getElementById('assign-task-form');
    if (taskForm) {
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const studentId = document.getElementById('task-student-select').value;
            const type = document.getElementById('task-type').value;
            const desc = document.getElementById('task-desc').value;

            if (!studentId) return;

            const newTask = {
                id: Date.now(),
                studentId,
                type,
                description: desc,
                date: new Date().toISOString(),
                status: 'pending' // or 'completed'
            };

            const tasks = JSON.parse(localStorage.getItem('bilimAlemiTasks') || '[]');
            tasks.push(newTask);
            localStorage.setItem('bilimAlemiTasks', JSON.stringify(tasks));

            document.getElementById('task-msg').textContent = "Тапсырма жіберілді!";
            taskForm.reset();
            setTimeout(() => document.getElementById('task-msg').textContent = "", 3000);
            refreshTasksList();
        });
    }

    // Modified switchView to handle new sections
    const originalSwitchView = switchView;
    switchView = function (targetId) {
        // Call original update UI logic (or replicate it here if scope issues)
        navItems.forEach(n => n.classList.toggle('active', n.dataset.target === targetId));
        sections.forEach(s => s.classList.toggle('active', s.id === targetId));

        if (targetId === 'monitoring') refreshLogs();
        if (targetId === 'create-parent') populateStudentDropdown();
        if (targetId === 'dashboard') { refreshUserList(); updateStats(); }
        if (targetId === 'assignments') { populateTaskStudentDropdown(); refreshTasksList(); }
    };

    // Update refreshUserList to include Delete button
    const originalRefreshUserList = refreshUserList;
    refreshUserList = function () {
        const users = Auth.getUsers();
        const tbody = document.getElementById('users-list-body');
        tbody.innerHTML = '';

        users.forEach(u => {
            let extra = '-';
            if (u.role === 'student') extra = `Сынып: ${u.class || ''}, Жасы: ${u.age || ''}`;
            if (u.role === 'parent') extra = `Байланысқан: ${getStudentName(u.linkedStudentIds?.[0])}`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${u.name}</td>
                <td>${u.username}</td>
                <td><span class="role-badge role-${u.role}">${getRoleName(u.role)}</span></td>
                <td>${extra}</td>
                <td>
                    ${u.role !== 'admin' ? `<button onclick="deleteUser('${u.id}')" style="background:none; border:none; color:red; cursor:pointer;" title="Өшіру"><i class="fas fa-trash"></i></button>` : ''}
                </td>
            `;
            tbody.appendChild(tr);
        });
    };

    // Initial load
    refreshUserList();
    updateStats();
});
