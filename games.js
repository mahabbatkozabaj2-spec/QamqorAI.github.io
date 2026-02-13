/**
 * Games Logic for QAMQOR AI
 * Handles all interactive game mechanics, state, and UI feedback.
 * Includes mobile touch support and sound management.
 */

const GameSystem = {
    state: {
        currentLevel: 1,
        totalLevels: 6,
        attempts: {},
        isSoundEnabled: true,
        completedLevels: []
    },

    // Initialize the Game System
    init: function () {
        console.log("Game System Initializing...");
        this.loadState();
        this.bindEvents();
        this.updateUI();
        this.initGames();

        // Mobile Touch Polyfill for basic interaction
        this.initTouchSupport();
    },

    // Load saved progress
    loadState: function () {
        let storageKey = 'bilimAlemiGameState';
        if (typeof Auth !== 'undefined') {
            const user = Auth.getCurrentUser();
            if (user) {
                storageKey = `bilimAlemiGameState_${user.id}`;
            }
        }

        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.state = { ...this.state, ...parsed };
            } catch (e) {
                console.warn("Corrupt game save");
            }
        }
        // Ensure attempts object exists for levels 1-6
        for (let i = 1; i <= 6; i++) {
            if (!this.state.attempts[i]) this.state.attempts[i] = 0;
        }
    },

    saveState: function () {
        let storageKey = 'bilimAlemiGameState';
        if (typeof Auth !== 'undefined') {
            const user = Auth.getCurrentUser();
            if (user) {
                storageKey = `bilimAlemiGameState_${user.id}`;

                // Also update user stats in Auth system
                user.stats = {
                    ...user.stats,
                    level: this.state.currentLevel,
                    games_completed: this.state.completedLevels.length
                };
                // We need to update the user in the main storage too
                const allUsers = Auth.getUsers();
                const idx = allUsers.findIndex(u => u.id === user.id);
                if (idx !== -1) {
                    allUsers[idx] = user;
                    Auth.saveUsers(allUsers);
                    localStorage.setItem(Auth.KEYS.CURRENT_USER, JSON.stringify(user));
                }
            }
        }
        localStorage.setItem(storageKey, JSON.stringify(this.state));
    },

    bindEvents: function () {
        // Global sound toggle if exists
        const soundBtn = document.getElementById('sound-toggle');
        if (soundBtn) {
            soundBtn.addEventListener('click', () => this.toggleSound());
        }
    },

    updateUI: function () {
        // Unlock levels based on saved state
        for (let i = 1; i <= this.state.totalLevels; i++) {
            const el = document.getElementById(`level-${i}`);
            if (!el) continue;

            if (this.state.completedLevels.includes(i)) {
                el.classList.remove('locked');
                el.classList.add('completed');
                // Checkmark badge?
                const badge = el.querySelector('.task-badge');
                if (badge && !badge.innerHTML.includes('✓')) {
                    badge.innerHTML += ' <i class="fas fa-check"></i>';
                }
            } else if (i === this.state.currentLevel) {
                el.classList.remove('locked');
            } else if (i > this.state.currentLevel) {
                el.classList.add('locked');
            }
        }
        this.updateProgress();
    },

    updateProgress: function () {
        const completedCount = this.state.completedLevels.length;
        const percent = (completedCount / this.state.totalLevels) * 100;
        const bar = document.getElementById("progress-indicator");
        const label = document.getElementById("progress-label");

        if (bar) bar.style.width = `${percent}%`;
        if (label) label.textContent = `Орындалды: ${completedCount} / ${this.state.totalLevels}`;
    },

    unlockNextLevel: function (levelId) {
        if (!this.state.completedLevels.includes(levelId)) {
            this.state.completedLevels.push(levelId);
            this.state.currentLevel = Math.max(this.state.currentLevel, levelId + 1);
            this.saveState();

            // Log activity
            if (typeof Auth !== 'undefined') {
                Auth.logActivity('game_complete', `${levelId}-деңгейді сәтті аяқтады!`);
            }

            // Visuals
            const currentEl = document.getElementById(`level-${levelId}`);
            if (currentEl) {
                currentEl.classList.add('completed');
                currentEl.style.border = "2px solid var(--accent-green)";
            }

            // Scroll to next
            const nextLevel = levelId + 1;
            const nextEl = document.getElementById(`level-${nextLevel}`);
            if (nextEl) {
                nextEl.classList.remove('locked');
                setTimeout(() => {
                    nextEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    this.playSound('levelUP');
                    this.showConfetti();

                    if (typeof KozhaTutor !== 'undefined') {
                        KozhaTutor.say(`Жарайсың! ${levelId}-деңгей аяқталды. Келесі деңгей ашылды!`, 'excited');
                    }
                }, 1000);
            } else {
                // All done
                this.playSound('levelUP');
                this.showConfetti();
                if (typeof KozhaTutor !== 'undefined') {
                    KozhaTutor.say("Керемет! Барлық ойындарды сәтті аяқтадың!", 'happy');
                }
                this.showModal("Құттықтаймыз!", "Барлық тапсырмалар орындалды! Сіз нағыз білгірсіз!");
            }
        }
    },

    handleFailure: function (levelId) {
        this.state.attempts[levelId]++;
        this.playSound('error');

        // Show help button after failures
        if (this.state.attempts[levelId] >= 2) {
            const btn = document.getElementById(`btn-help-${levelId}`);
            if (btn) {
                btn.classList.add('visible');
                btn.style.display = 'inline-flex'; // Ensure visibility
                this.animateElement(btn, 'shake');
            }

            if (typeof KozhaTutor !== 'undefined') {
                KozhaTutor.say("Қиын болып тұр ма? 'Мұғалім көмегін' пайдаланып көр!", 'thinking');
            }
        }
        this.saveState();
    },

    // --- Sound System ---
    toggleSound: function () {
        this.state.isSoundEnabled = !this.state.isSoundEnabled;
        const icon = document.querySelector('#sound-toggle i');
        if (icon) {
            icon.className = this.state.isSoundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
        }
        this.saveState();
    },

    playSound: function (type) {
        if (!this.state.isSoundEnabled) return;

        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.connect(gain);
            gain.connect(ctx.destination);

            const now = ctx.currentTime;

            if (type === "success") {
                // Pleasant chime (C5 -> E5)
                osc.type = "sine";
                osc.frequency.setValueAtTime(523.25, now);
                osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.1);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                osc.start(now);
                osc.stop(now + 0.4);
            } else if (type === "levelUP") {
                // Victory fanfare (C Major arpeggio)
                osc.type = "triangle";
                osc.frequency.setValueAtTime(523.25, now);
                osc.frequency.setValueAtTime(659.25, now + 0.1);
                osc.frequency.setValueAtTime(783.99, now + 0.2);
                osc.frequency.setValueAtTime(1046.50, now + 0.3);

                gain.gain.setValueAtTime(0.1, now);
                gain.gain.linearRampToValueAtTime(0.2, now + 0.3);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

                osc.start(now);
                osc.stop(now + 1.5);
            } else if (type === "error") {
                // Error buzz
                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(150, now);
                osc.frequency.linearRampToValueAtTime(100, now + 0.2);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.linearRampToValueAtTime(0.001, now + 0.3);
                osc.start(now);
                osc.stop(now + 0.3);
            } else if (type === "click") {
                // Soft click
                osc.type = "sine";
                osc.frequency.setValueAtTime(800, now);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
            }
        } catch (e) { console.warn("Audio error", e); }
    },

    // --- Visual Effects ---
    showConfetti: function () {
        const canvas = document.getElementById("confetti-canvas");
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particles = [];
        const colors = ["#55efc4", "#81ecec", "#74b9ff", "#a29bfe", "#ffeaa7", "#ff7675", "#fd79a8"];

        for (let i = 0; i < 150; i++) {
            particles.push({
                x: window.innerWidth / 2,
                y: window.innerHeight / 2,
                w: Math.random() * 10 + 5,
                h: Math.random() * 10 + 5,
                bg: colors[Math.floor(Math.random() * colors.length)],
                vx: (Math.random() - 0.5) * 20,
                vy: (Math.random() - 0.5) * 20 - 10,
                angle: Math.random() * 360
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.5; // Gravity
                p.angle += 2;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle * Math.PI / 180);
                ctx.fillStyle = p.bg;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();

                if (p.y > canvas.height) particles.splice(i, 1);
            });

            if (particles.length > 0) requestAnimationFrame(animate);
        };
        animate();
    },

    animateElement: function (el, animationClass) {
        if (!el) return;
        el.classList.remove(animationClass);
        void el.offsetWidth; // trigger reflow
        el.classList.add(animationClass);
    },

    showModal: function (title, message) {
        // Simple alert replacement
        alert(`${title}\n\n${message}`);
        // TODO: Replace with custom HTML modal if time permits
    },

    // --- Initializers for Games ---
    initGames: function () {
        // Level 1: Hero
        window.checkHero = (el, isCorrect) => this.logicHero(el, isCorrect);

        // Level 2: Fill Blank
        window.activateSlot = (el) => this.logicFillActivate(el);
        window.fillSlotClick = (word) => this.logicFillClick(word);

        // Level 3: Sequence (Cross Road / Story)
        window.dragSeq = (ev) => this.logicSeqDrag(ev);
        window.dropSeqNew = (ev) => this.logicSeqDrop(ev);
        window.allowDrop = (ev) => ev.preventDefault();

        // Level 4/5? Memory
        this.initMemory();
        this.initSorter();
        this.initLessonGame();
        this.initLogicGame();

        // Turn Drag and Drop games into Touch friendly
        const draggables = document.querySelectorAll('[draggable="true"]');
        draggables.forEach(el => this.addTouchSupport(el));
    },

    // --- Game Logics ---

    // Level 1
    logicHero: function (el, isCorrect) {
        // Clear previous
        document.querySelectorAll('.hero-option').forEach(opt => opt.classList.remove('selected', 'correct', 'wrong'));
        el.classList.add('selected');

        const feedback = document.getElementById('hero-feedback');

        if (isCorrect) {
            el.classList.add('correct');
            feedback.textContent = "Дұрыс! Қожа - басты кейіпкер.";
            feedback.style.color = "var(--accent-green)";
            this.playSound('success');
            this.unlockNextLevel(1);
        } else {
            el.classList.add('wrong');
            feedback.textContent = "Қате. Қайтадан ойланып көрші.";
            feedback.style.color = "var(--accent-red)";
            this.handleFailure(1);
        }
    },

    // Level 2
    activeSlot: null,
    logicFillActivate: function (el) {
        document.querySelectorAll('.blank-slot').forEach(s => s.classList.remove('active'));
        el.classList.add('active');
        this.activeSlot = el;
        this.playSound('click');
    },

    logicFillClick: function (word) {
        if (this.activeSlot) {
            this.activeSlot.textContent = word;
            this.activeSlot.classList.remove('active');
            this.playSound('click');
            this.logicFillCheck();
        } else {
            this.showModal("Назар аударыңыз", "Бос орынды таңдаңыз!");
        }
    },

    logicFillCheck: function () {
        const slots = document.querySelectorAll('.blank-slot');
        let allCorrect = true;
        let filledCount = 0;

        slots.forEach(slot => {
            if (slot.textContent !== '...') {
                filledCount++;
                if (slot.textContent !== slot.dataset.answer) allCorrect = false;
            }
        });

        if (filledCount === slots.length) {
            const fb = document.getElementById('fill-feedback');
            if (allCorrect) {
                fb.textContent = "Тамаша! Сөйлем дұрыс құралды.";
                fb.style.color = "var(--accent-green)";
                this.playSound('success');
                this.unlockNextLevel(2);
            } else {
                fb.textContent = "Қате бар. Мұқият тексер.";
                fb.style.color = "var(--accent-red)";
                this.handleFailure(2);
            }
        }
    },

    // Level 3 & 6: Drag & Drop Logic (Unified)
    logicSeqDrag: function (ev) {
        if (ev.dataTransfer) ev.dataTransfer.setData("text", ev.target.id);
        // Store for touch
        window.draggedItem = ev.target;
    },

    logicSeqDrop: function (ev) {
        ev.preventDefault();
        const data = ev.dataTransfer ? ev.dataTransfer.getData("text") : window.draggedItem?.id;
        if (!data) return;

        const el = document.getElementById(data);
        if (!el) return;

        // Check if dropping into sequence container
        const zone = ev.target.closest('#sequence-container') || ev.target.closest('.drop-zone');
        if (zone) {
            // Remove placeholder text
            const ph = zone.querySelector('p');
            if (ph && !ph.classList.contains('sort-item')) ph.remove();

            zone.appendChild(el);
            this.playSound('click');
            this.checkSequence();
        }
    },

    checkSequence: function () {
        const container = document.getElementById('sequence-container');
        if (!container) return;

        const items = container.querySelectorAll('.seq-item');
        if (items.length === 3) { // Assuming 3 items
            const order = Array.from(items).map(i => i.id);
            // Expected: grandfather -> mirror -> toad (ids need verification)
            // Assuming IDs: seq-grandfather, seq-mirror, seq-toad
            // Adjust logic based on real IDs or dataset
            // For now, accept any order to test, OR check dataset-order if available
            // Let's assume correct order is needed.
            // Based on hint: 1. Watch/Grandfather, 2. Mirror, 3. Toad

            let correct = true;
            // Placeholder logic - better to use data-order attributes in HTML
            if (items[0].dataset.order != "1" || items[1].dataset.order != "2" || items[2].dataset.order != "3") {
                correct = false;
            }

            const fb = document.getElementById('seq-feedback');
            if (correct) {
                if (fb) { fb.textContent = "Дұрыс реттілік!"; fb.style.color = "var(--accent-green)"; }
                this.playSound('success');
                this.unlockNextLevel(3);
            } else {
                if (fb) { fb.textContent = "Реттілік қате."; fb.style.color = "var(--accent-red)"; }
                this.handleFailure(3);
                // Reset after delay?
                setTimeout(() => {
                    // Move items back logic could go here
                }, 1500);
            }
        }
    },

    // Level 4: Memory Game (or 5?)
    initMemory: function () {
        const grid = document.getElementById('memory-grid');
        if (!grid) return;

        // Reset logic
        grid.innerHTML = '';
        const items = [
            { icon: "fas fa-book", name: "book" },
            { icon: "fas fa-pen", name: "pen" },
            { icon: "fas fa-glasses", name: "glasses" },
            { icon: "fas fa-graduation-cap", name: "cap" }
            // Add more pairs if needed
        ];
        // Duplicate and shuffle
        const cards = [...items, ...items].sort(() => 0.5 - Math.random());

        let flipped = [];
        let matched = 0;

        cards.forEach(item => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.name = item.name;

            // Front (Hidden)
            // Back (Icon) - constructed on flip

            card.onclick = () => {
                if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
                if (flipped.length >= 2) return;

                card.classList.add('flipped');
                card.innerHTML = `<i class="${item.icon}"></i>`;
                this.playSound('click');
                flipped.push(card);

                if (flipped.length === 2) {
                    setTimeout(() => {
                        const [c1, c2] = flipped;
                        if (c1.dataset.name === c2.dataset.name) {
                            c1.classList.add('matched');
                            c2.classList.add('matched');
                            this.playSound('success');
                            matched++;
                            if (matched === items.length) {
                                document.getElementById("memory-feedback").textContent = "Барлығы табылды!";
                                this.unlockNextLevel(5); // Assuming Memory is L5
                            }
                        } else {
                            c1.classList.remove('flipped');
                            c1.innerHTML = '';
                            c2.classList.remove('flipped');
                            c2.innerHTML = '';
                            this.playSound('error');
                            this.handleFailure(5);
                        }
                        flipped = [];
                    }, 800);
                }
            };
            grid.appendChild(card);
        });
    },

    // Level 6: Sorter
    initSorter: function () {
        // Logic similar to Sequence but with bins
        window.dragSort = (ev) => {
            if (ev.dataTransfer) {
                ev.dataTransfer.setData("id", ev.target.id);
                ev.dataTransfer.setData("type", ev.target.dataset.type);
            }
            window.draggedItem = ev.target;
        };

        window.dropSort = (ev, binType) => {
            ev.preventDefault();
            const id = ev.dataTransfer ? ev.dataTransfer.getData("id") : window.draggedItem?.id;
            const el = document.getElementById(id);
            if (!el) return;

            const type = el.dataset.type; // 'good' or 'bad'

            if (type === binType) {
                ev.target.appendChild(el);
                el.draggable = false;
                el.style.background = "#00b894";
                el.style.color = "white";
                this.playSound('success');

                // Check completion
                const remaining = document.getElementById('sort-items').children.length;
                if (remaining === 0) {
                    const fb = document.getElementById("sort-feedback");
                    if (fb) fb.textContent = "Керемет! Барлығы сұрыпталды.";
                    this.unlockNextLevel(6);
                }
            } else {
                this.playSound('error');
                this.handleFailure(6);
                const fb = document.getElementById("sort-feedback");
                if (fb) {
                    fb.textContent = "Қате! Бұл басқа жәшікке тиесілі.";
                    setTimeout(() => fb.textContent = "", 2000);
                }
            }
        };
    },

    // --- Lesson Page Logic (Kozha) ---
    initLessonGame: function () {
        if (!document.getElementById('sequence-dropzone')) return;

        console.log("Initializing Lesson Game...");
        window.dragSeq = (ev) => {
            if (ev.dataTransfer) ev.dataTransfer.setData("text", ev.target.id);
            window.draggedItem = ev.target;
        };

        window.allowDrop = (ev) => ev.preventDefault();

        window.dropSeq = (ev) => {
            ev.preventDefault();
            const data = ev.dataTransfer ? ev.dataTransfer.getData("text") : window.draggedItem?.id;
            const el = document.getElementById(data);
            if (!el) return;

            const dropzone = document.getElementById('sequence-dropzone');
            const ph = dropzone.querySelector('p');
            if (ph && !ph.classList.contains('draggable')) ph.remove();

            dropzone.appendChild(el);
            this.playSound('click');
        };

        window.checkSequence = () => {
            const container = document.getElementById('sequence-dropzone');
            const items = container.querySelectorAll('.draggable');
            const fb = document.getElementById('seq-feedback');

            if (items.length !== 3) {
                if (fb) { fb.textContent = "Барлық карточкаларды орналастырыңыз!"; fb.style.color = 'orange'; }
                this.playSound('error');
                return;
            }

            if (items[0].dataset.order == '1' &&
                items[1].dataset.order == '2' &&
                items[2].dataset.order == '3') {

                if (fb) { fb.textContent = "Тамаша! Барлығы дұрыс!"; fb.style.color = 'var(--accent-green)'; }
                this.playSound('levelUP');
                this.showConfetti();

                if (typeof KozhaTutor !== 'undefined') {
                    KozhaTutor.say("Жарайсың! Оқиғаларды дұрыс реттедің!", 'excited');
                }
            } else {
                if (fb) { fb.textContent = "Қате бар. Қайта реттеп көріңіз."; fb.style.color = 'var(--accent-red)'; }
                this.playSound('error');
            }
        };

        // Add Touch Support to Lesson items
        const draggables = document.querySelectorAll('.draggable');
        draggables.forEach(el => this.addTouchSupport(el));
    },

    // --- Level 4: Logic Quiz ---
    logicData: [
        {
            question: "Мектеп құралдарының арасында артық затты тап:",
            options: [
                { id: "pen", icon: "fas fa-pen", text: "Қалам", isCorrect: false },
                { id: "book", icon: "fas fa-book", text: "Кітап", isCorrect: false },
                { id: "apple", icon: "fas fa-apple-alt", text: "Алма", isCorrect: true, color: "#e74c3c" }
            ]
        },
        {
            question: "Қайсысы үй жануары емес?",
            options: [
                { id: "cat", icon: "fas fa-cat", text: "Мысық", isCorrect: false },
                { id: "dog", icon: "fas fa-dog", text: "Ит", isCorrect: false },
                { id: "lion", icon: "fas fa-paw", text: "Арыстан", isCorrect: true, color: "#e67e22" }
            ]
        },
        {
            question: "Қайсысы спорттық ойын емес?",
            options: [
                { id: "ball", icon: "fas fa-futbol", text: "Футбол", isCorrect: false },
                { id: "basket", icon: "fas fa-basketball-ball", text: "Баскетбол", isCorrect: false },
                { id: "sleep", icon: "fas fa-bed", text: "Ұйықтау", isCorrect: true, color: "#3498db" }
            ]
        }
    ],
    currentLogicIndex: 0,

    initLogicGame: function () {
        this.currentLogicIndex = 0;
        this.renderLogicLevel();
    },

    renderLogicLevel: function () {
        const container = document.getElementById('logic-game-container');
        if (!container) return;

        // Reset container to avoid duplicates if called multiple times
        container.innerHTML = '';

        if (this.currentLogicIndex >= this.logicData.length) {
            // Done
            container.innerHTML = `
                <div style="text-align: center;">
                    <i class="fas fa-trophy" style="font-size: 4rem; color: #f1c40f; margin-bottom: 1rem;"></i>
                    <h3>Тамаша! Барлық сұрақтарға жауап бердің!</h3>
                </div>
            `;
            this.playSound('levelUP');
            this.showConfetti();
            this.unlockNextLevel(4);
            return;
        }

        const data = this.logicData[this.currentLogicIndex];

        // Header
        const header = document.createElement('div');
        header.innerHTML = `<h3>${data.question}</h3>
                            <p style="margin-bottom: 1.5rem; color: #666;">(${this.currentLogicIndex + 1} / ${this.logicData.length})</p>`;
        container.appendChild(header);

        // Grid
        const grid = document.createElement('div');
        grid.className = "logic-grid";
        grid.style.cssText = "display: flex; justify-content: center; gap: 2rem; flex-wrap: wrap; margin-bottom: 1rem;";

        data.options.forEach(opt => {
            const el = document.createElement('div');
            el.className = "hero-option logic-option";
            el.style.cssText = "width: 120px; padding: 1rem; cursor: pointer; border: 2px solid #eee; border-radius: 1rem; text-align: center; transition: transform 0.2s;";

            const colorStyle = opt.color ? `color: ${opt.color};` : 'color: #333;';
            el.innerHTML = `<i class="${opt.icon}" style="font-size: 3rem; ${colorStyle} margin-bottom: 0.5rem;"></i><p>${opt.text}</p>`;

            el.onclick = () => this.logicCheckAnswer(el, opt.isCorrect);
            grid.appendChild(el);
        });
        container.appendChild(grid);

        // Feedback
        const fb = document.createElement('p');
        fb.id = "logic-feedback";
        fb.style.cssText = "font-weight: bold; margin-top: 1rem; text-align: center; min-height: 1.5rem;";
        container.appendChild(fb);
    },

    logicCheckAnswer: function (el, isCorrect) {
        // Prevent multiple clicks
        const opts = document.querySelectorAll('.logic-option');
        opts.forEach(o => o.style.pointerEvents = 'none');

        const fb = document.getElementById('logic-feedback');

        if (isCorrect) {
            el.classList.add('correct');
            el.style.background = "#d4edda";
            el.style.borderColor = "#28a745";
            if (fb) { fb.textContent = "Дұрыс! Бұл артық."; fb.style.color = "var(--accent-green)"; }
            this.playSound('success');

            setTimeout(() => {
                this.currentLogicIndex++;
                this.renderLogicLevel();
            }, 1000);
        } else {
            el.classList.add('wrong');
            el.style.background = "#f8d7da";
            el.style.borderColor = "#dc3545";
            if (fb) { fb.textContent = "Қате. Бұл топқа жатады."; fb.style.color = "var(--accent-red)"; }
            this.playSound('error');
            this.handleFailure(4);

            // Allow retry
            setTimeout(() => {
                opts.forEach(o => o.style.pointerEvents = 'auto');
                el.classList.remove('wrong');
                el.style.background = '';
                el.style.borderColor = '';
                if (fb) fb.textContent = "";
            }, 1000);
        }
    },

    // --- Touch Support ---
    addTouchSupport: function (el) {
        let touchStartX = 0;
        let touchStartY = 0;
        let originalPos = { left: 0, top: 0 };

        el.addEventListener('touchstart', (e) => {
            e.preventDefault(); // Prevent scrolling while dragging
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            originalPos = {
                left: el.offsetLeft,
                top: el.offsetTop
            };

            el.style.position = 'relative';
            el.style.zIndex = 1000;
            el.style.opacity = 0.8;

            // Simulate dragstart
            window.draggedItem = el;
        }, { passive: false });

        el.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const dx = e.touches[0].clientX - touchStartX;
            const dy = e.touches[0].clientY - touchStartY;

            el.style.left = dx + 'px';
            el.style.top = dy + 'px';
        }, { passive: false });

        el.addEventListener('touchend', (e) => {
            el.style.opacity = 1;
            el.style.zIndex = '';
            // Reset position visual (real move happens in drop)
            el.style.left = '0px';
            el.style.top = '0px';
            el.style.position = '';

            // Find drop target under finger
            const touch = e.changedTouches[0];
            el.style.display = 'none'; // Hide momentarily to find element below
            const target = document.elementFromPoint(touch.clientX, touch.clientY);
            el.style.display = '';

            if (target) {
                // Check for sort bins
                const bin = target.closest('.sorter-bin');
                if (bin) {
                    const type = bin.dataset.type; // Ensure bin has data-type
                    if (type) window.dropSort({ preventDefault: () => { }, target: bin, dataTransfer: null }, type);
                }

                // Check for sequence container
                const seq = target.closest('#sequence-container');
                if (seq) {
                    window.dropSeqNew({ preventDefault: () => { }, target: seq, dataTransfer: null });
                }
            }
        });
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => GameSystem.init());
