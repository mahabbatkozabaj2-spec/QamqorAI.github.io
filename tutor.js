/**
 * Kozha AI Assistant - Complete Redesign 2.0
 * Advanced Virtual Tutor with Enhanced Features
 */

class KozhaAssistant {
    constructor() {
        this.isOpen = false;
        this.userName = localStorage.getItem('kz_username') || null;
        this.chatHistory = this.loadChatHistory();
        this.recognition = null;
        this.isListening = false;
        this.isSpeaking = false;
        this.synthesis = window.speechSynthesis;

        // Enhanced knowledge base
        this.knowledgeBase = {
            greetings: {
                keywords: ['сәлем', 'hello', 'қайырлы', 'hi', 'привет'],
                responses: [
                    "Сәлем, достым! 👋 Сені көріп қуаныштымын!",
                    "Қайырлы күн! ☀️ Не көмек керек?",
                    "Сәлем! 😊 Бүгін не білгің келеді?"
                ]
            },
            identity: {
                keywords: ['кімсің', 'кто ты', 'who are you', 'сен кімсің', 'атың'],
                responses: [
                    "Мен Қожамын - сенің виртуалды көмекшің! 🤖 Бердібек Соқпақбаевтың әңгімесінен шабыт алдым. Сабақтарда, ойындарда және оқуда көмектесемін!",
                    "Қожа деп атаймын! 📚 Мен сенің білім серігіңмін. Кез келген сұрақтарыңа жауап беруге дайынмын!"
                ]
            },
            abai: {
                keywords: ['абай', 'құнанбай'],
                responses: [
                    "Абай Құнанбайұлы - қазақтың ұлы ақыны, философы! 📖 'Қара сөздер' оның таңғажайып туындысы. Шығармалар бөліміне барып, оның өлеңдерін оқи аласың!",
                    "Абай - қазақ әдебиетінің атасы! ✨ Оның <strong>45 қара сөзі</strong> мен көптеген өлеңдері бар. Не туралы білгің келеді?"
                ],
                suggestions: ['Қара сөздер', 'Өлеңдер', 'Абай туралы']
            },
            kozha: {
                keywords: ['қожа', 'бердібек', 'соқпақбаев'],
                responses: [
                    "Иә, 'Менің атым Қожа' - Бердібек Соқпақбаевтың ең танымал хикаясы! 📕 Қызықты, қайсар баланың оқиғалары туралы. Ойнап көрші!",
                    "Қожа - өте ақылды және серпілген бала! 😄 Оның басынан өткен қызықты оқиғалар туралы білесің бе?"
                ],
                suggestions: ['Ойын ойнау', 'Хикая оқу']
            },
            lessons: {
                keywords: ['сабақ', 'video', 'урок', 'оқу'],
                responses: [
                    "Сабақтар бөлімінде интерактивті видеолар бар! 🎥 Қазақ әдебиеті, тіл туралы көп нәрсе үйренесің!",
                    "Видео сабақтар арқылы оқу қызықты! 📺 Сабақтар бетіне апарайын ба?"
                ],
                navigation: 'lessons.html',
                suggestions: ['Сабақтарға өту', 'Видео қарау']
            },
            games: {
                keywords: ['ойын', 'game', 'play', 'ойна'],
                responses: [
                    "6 түрлі қызықты ойын бар! 🎮 Логика, есте сақтау, сұрыптау және басқалар. Ойнағың келе ме?",
                    "Ойындар арқылы білімді бекітеміз! 🎯 Қандай ойын ұнайды?"
                ],
                navigation: 'tasks.html',
                suggestions: ['Ойындарға өту', 'Деңгейлер']
            },
            works: {
                keywords: ['шығарма', 'кітап', 'әдебиет', 'оқу'],
                responses: [
                    "Шығармалар бөлімінде Абай, Мұқағали, Мағжан, Ыбырай шығармалары бар! 📚 Кімнің шығармасын оқығың келеді?",
                    "Қазақ әдебиетінің үздік туындылары осында! ✨ Таңдау саған!"
                ],
                navigation: 'works.html',
                suggestions: ['Абай', 'Мұқағали', 'Барлығын көру']
            },
            teachers: {
                keywords: ['мұғалім', 'teacher', 'учитель'],
                responses: [
                    "Мұғалімдер бөлімінде сабақ жоспарлары және әдістемелік материалдар бар! 👨‍🏫",
                    "Мұғалімдерге арналған бөлім басқа жерде! 📋 Апарайын ба?"
                ],
                navigation: 'teachers.html'
            },
            help: {
                keywords: ['көмек', 'help', 'қалай', 'не істеу'],
                responses: [
                    "Мен саған көмектесуге дайынмын! 💡\n\n✅ Сабақтарға апару\n✅ Ойындарға жетелеу\n✅ Шығармалар туралы айту\n✅ Сұрақтарға жауап беру\n\nНе керек?",
                    "Көмек керек пе? 🤝 Мынаны сұрай аласың:\n• 'Абай кім?'\n• 'Ойынға апар'\n• 'Сабақ қарау'\n• 'Шығармалар'"
                ],
                suggestions: ['Сабақтар', 'Ойындар', 'Шығармалар', 'Профиль']
            },
            profile: {
                keywords: ['профиль', 'profile', 'жетістік', 'прогресс', 'бейдж'],
                responses: [
                    "Профильде сенің жетістіктері, бейджтері және прогрессің бар! 🏆 Көрейік бе?",
                    "Сенің профиліңде 📊 статистика, 🎯 жетістіктер және 🔥 streak бар! Өте қызық!"
                ],
                navigation: 'profile.html',
                suggestions: ['Профильге өту', 'Жетістіктер']
            },
            thanks: {
                keywords: ['рахмет', 'спасибо', 'thank', 'алғыс'],
                responses: [
                    "Қош, оқасы жоқ! 😊 Әрқашан көмектесуге дайынмын!",
                    "Мен үшін қуаныш! 🤝 Басқа не керек?",
                    "Міндетім! 💙 Басқа сұрақтарың бар ма?"
                ]
            },
            bye: {
                keywords: ['сау бол', 'пока', 'bye', 'қош'],
                responses: [
                    "Сау бол, дос! 👋 Кез келген уақытта қайта кел!",
                    "Амансың бол! 😊 Жақында кездескенше!",
                    "Қош сағат! 🌟 Сәттілік!"
                ]
            }
        };

        // Quick action shortcuts
        this.quickActions = [
            { icon: '🎯', text: 'Ойын', action: () => this.navigate('tasks.html') },
            { icon: '📚', text: 'Сабақ', action: () => this.navigate('lessons.html') },
            { icon: '📖', text: 'Кітап', action: () => this.navigate('works.html') },
            { icon: '🏆', text: 'Профиль', action: () => this.navigate('profile.html') },
            { icon: '💡', text: 'Көмек', action: () => this.showHelp() }
        ];

        this.init();
    }

    init() {
        console.log('🚀 Kozha AI Assistant 2.0 - Initializing...');
        this.createUI();
        this.setupVoiceRecognition();
        this.setupEventListeners();
        this.loadSettings();

        // Show welcome message after delay
        setTimeout(() => this.showWelcomeMessage(), 2000);
    }

    createUI() {
        // Remove existing if any
        const existing = document.querySelector('.kozha-assistant-widget');
        if (existing) existing.remove();

        const container = document.createElement('div');
        container.className = 'kozha-assistant-widget';
        container.innerHTML = `
            <!-- Chat Window -->
            <div class="chat-container" id="chat-container">
                <!-- Header -->
                <div class="chat-header">
                    <div class="header-left">
                        <img src="kozha_new.jpg" alt="Қожа" class="header-avatar" 
                            onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=Kozha'">
                        <div class="header-info">
                            <h3>Қожа AI</h3>
                            <span class="status-indicator">
                                <span class="status-dot"></span>
                                Онлайн
                            </span>
                        </div>
                    </div>
                    <div class="header-actions">
                        <button class="header-btn" id="voice-toggle" title="Дауыс режимі">
                            <i class="fas fa-volume-up"></i>
                        </button>
                        <button class="header-btn" id="minimize-btn" title="Жасыру">
                            <i class="fas fa-minus"></i>
                        </button>
                        <button class="header-btn" id="close-btn" title="Жабу">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <!-- Quick Actions Bar -->
                <div class="quick-actions-bar" id="quick-actions">
                    ${this.quickActions.map((action, index) => `
                        <button class="quick-action-btn" data-index="${index}">
                            <span class="action-icon">${action.icon}</span>
                            <span class="action-text">${action.text}</span>
                        </button>
                    `).join('')}
                </div>

                <!-- Messages Container -->
                <div class="messages-container" id="messages-container">
                    <div class="welcome-message">
                        <div class="welcome-icon">👋</div>
                        <h4>Сәлем! Мен Қожамын</h4>
                        <p>Сенің виртуалды көмекшің. Не көмек керек?</p>
                    </div>
                </div>

                <!-- Suggestions -->
                <div class="suggestions-container" id="suggestions-container" style="display: none;"></div>

                <!-- Input Area -->
                <div class="input-container">
                    <!-- <button class="input-btn" id="attach-btn" title="Файл тіркеу">
                        <i class="fas fa-paperclip"></i>
                    </button> -->
                    <input 
                        type="text" 
                        class="message-input" 
                        id="message-input" 
                        placeholder="Сұрағыңызды жазыңыз..."
                        autocomplete="off"
                    >
                    <button class="input-btn" id="mic-btn" title="Дауыс енгізу">
                        <i class="fas fa-microphone"></i>
                    </button>
                    <button class="input-btn primary" id="send-btn" title="Жіберу">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>

                <!-- Typing Indicator -->
                <div class="typing-indicator" id="typing-indicator" style="display: none;">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <span>Қожа жазуда...</span>
                </div>
            </div>

            <!-- Floating Assistant Button -->
            <div class="assistant-fab" id="assistant-fab">
                <img src="kozha_new.jpg" alt="Қожа" class="fab-avatar"
                     onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=Kozha'">
                <span class="fab-pulse"></span>
                <span class="notification-badge" id="notif-badge" style="display: none;">1</span>
            </div>
        `;

        document.body.appendChild(container);
    }

    setupEventListeners() {
        // FAB click
        document.getElementById('assistant-fab').addEventListener('click', () => this.toggleChat());

        // Header buttons
        document.getElementById('close-btn').addEventListener('click', () => this.toggleChat());
        document.getElementById('minimize-btn').addEventListener('click', () => this.minimizeChat());
        document.getElementById('voice-toggle').addEventListener('click', () => this.toggleVoice());

        // Send message
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Microphone
        document.getElementById('mic-btn').addEventListener('click', () => this.startVoiceInput());

        // Quick actions
        document.querySelectorAll('.quick-action-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => this.quickActions[index].action());
        });
    }

    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.lang = 'kk-KZ';
            this.recognition.continuous = false;
            this.recognition.interimResults = false;

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                document.getElementById('message-input').value = transcript;
                this.sendMessage();
            };

            this.recognition.onerror = (event) => {
                console.error('Voice recognition error:', event.error);
                this.isListening = false;
                this.updateMicButton(false);
            };

            this.recognition.onend = () => {
                this.isListening = false;
                this.updateMicButton(false);
            };
        } else {
            // Hide mic button if not supported
            const micBtn = document.getElementById('mic-btn');
            if (micBtn) micBtn.style.display = 'none';
        }
    }

    toggleChat() {
        this.isOpen = !this.isOpen;
        const container = document.getElementById('chat-container');

        if (this.isOpen) {
            container.classList.add('open');
            this.hideNotificationBadge();
            setTimeout(() => {
                document.getElementById('message-input').focus();
            }, 300);

            // Mobile check - if mobile, make it full screen-ish or ensure visibility
            if (window.innerWidth < 480) {
                // Logic handled by CSS typically, but can add specifics here
            }
        } else {
            container.classList.remove('open');
        }
    }

    minimizeChat() {
        this.toggleChat(); // Just close it for now as minimize
    }

    sendMessage() {
        const input = document.getElementById('message-input');
        const message = input.value.trim();

        if (!message) return;

        // Add user message
        this.addMessage(message, 'user');
        input.value = '';

        // Check if setting name
        if (!this.userName && !this.isSystemCommand(message)) {
            this.userName = message;
            localStorage.setItem('kz_username', message);
            setTimeout(() => {
                this.addMessage(`Танысқаныма қуаныштымын, ${this.userName}! 🎉\n\nЕнді саған қалай көмектесе аламын?`, 'bot');
                this.showSuggestions(['Ойын ойнау', 'Сабақ қарау', 'Шығармалар']);
            }, 800);
            return;
        }

        // Process message
        this.processMessage(message);
    }

    processMessage(message) {
        this.showTypingIndicator();

        setTimeout(() => {
            const response = this.generateResponse(message);
            this.hideTypingIndicator();
            this.addMessage(response.text, 'bot');

            if (response.suggestions) {
                this.showSuggestions(response.suggestions);
            }

            if (response.navigation) {
                setTimeout(() => this.navigate(response.navigation), 1500);
            }

            // Save to history
            this.saveToHistory(message, response.text);

            // Speak if enabled
            if (this.isSpeaking) {
                this.speak(response.text);
            }
        }, 800 + Math.random() * 700);
    }

    generateResponse(message) {
        const lower = message.toLowerCase();

        // Check each category
        for (const [category, data] of Object.entries(this.knowledgeBase)) {
            if (data.keywords.some(keyword => lower.includes(keyword))) {
                const text = Array.isArray(data.responses)
                    ? data.responses[Math.floor(Math.random() * data.responses.length)]
                    : data.responses;

                return {
                    text: this.personalizeMessage(text),
                    suggestions: data.suggestions || null,
                    navigation: data.navigation || null
                };
            }
        }

        // Default response
        return {
            text: "Түсінбедім... 🤔 Басқаша сұрап көрші? Немесе 'көмек' деп жазыңыз!",
            suggestions: ['Көмек', 'Сабақтар', 'Ойындар']
        };
    }

    personalizeMessage(text) {
        if (this.userName) {
            return text.replace(/достым|дос/g, this.userName);
        }
        return text;
    }

    isSystemCommand(message) {
        const lower = message.toLowerCase();
        return Object.values(this.knowledgeBase).some(data =>
            data.keywords.some(keyword => lower.includes(keyword))
        );
    }

    addMessage(text, sender) {
        const container = document.getElementById('messages-container');
        const welcomeMsg = container.querySelector('.welcome-message');
        if (welcomeMsg) welcomeMsg.remove();

        const messageEl = document.createElement('div');
        messageEl.className = `message ${sender}`;
        messageEl.innerHTML = `
            <div class="message-avatar">
                ${sender === 'bot'
                ? `<img src="kozha_new.jpg" alt="Қожа" onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=Kozha'">`
                : `<div class="user-avatar">${this.userName ? this.userName[0].toUpperCase() : '👤'}</div>`
            }
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    ${this.formatMessage(text)}
                </div>
                <span class="message-time">${this.getTimeString()}</span>
            </div>
        `;

        container.appendChild(messageEl);
        this.scrollToBottom();
    }

    formatMessage(text) {
        // Support for basic HTML formatting
        return text
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
    }

    showSuggestions(suggestions) {
        const container = document.getElementById('suggestions-container');
        if (!container) return; // Safety check

        container.innerHTML = suggestions.map(suggestion => `
            <button class="suggestion-chip" onclick="window.kozhaAssistant.handleSuggestion('${suggestion}')">
                ${suggestion}
            </button>
        `).join('');
        container.style.display = 'flex';

        // Scroll to make sure suggestions are seen
        this.scrollToBottom();
    }

    handleSuggestion(suggestion) {
        document.getElementById('message-input').value = suggestion;
        this.sendMessage();
        document.getElementById('suggestions-container').style.display = 'none';
    }

    showTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.style.display = 'flex';
            // Move it to the bottom of the container to act like a message
            document.getElementById('messages-container').appendChild(indicator);
            this.scrollToBottom();
        }
    }

    hideTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.style.display = 'none';
        }
    }

    startVoiceInput() {
        if (!this.recognition) return;

        if (this.isListening) {
            this.recognition.stop();
        } else {
            this.recognition.start();
            this.isListening = true;
            this.updateMicButton(true);
            this.addMessage("Тыңдап тұрмын... 🎤", 'bot');
        }
    }

    updateMicButton(isListening) {
        const micBtn = document.getElementById('mic-btn');
        if (isListening) {
            micBtn.classList.add('listening');
            micBtn.innerHTML = '<i class="fas fa-stop"></i>';
        } else {
            micBtn.classList.remove('listening');
            micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        }
    }

    toggleVoice() {
        this.isSpeaking = !this.isSpeaking;
        const btn = document.getElementById('voice-toggle');
        btn.innerHTML = this.isSpeaking
            ? '<i class="fas fa-volume-up"></i>'
            : '<i class="fas fa-volume-mute"></i>';

        localStorage.setItem('kozha_voice', this.isSpeaking);
    }

    speak(text) {
        if (!this.synthesis) return;

        const utterance = new SpeechSynthesisUtterance(text.replace(/[🎯📚📖🏆💡👋😊🤖📕🎥📺🎮😄💙🌟🤝🔥⭐✨]/g, ''));
        utterance.lang = 'kk-KZ';
        utterance.rate = 0.9;
        this.synthesis.speak(utterance);
    }

    navigate(url) {
        this.addMessage(`${url.split('.')[0]} бетіне апарып барамын... 🚀`, 'bot');
        setTimeout(() => {
            window.location.href = url;
        }, 1000);
    }

    showHelp() {
        const helpText = `🎯 **Көмек**\n\nМен мынаны жасай аламын:\n\n✅ Сұрақтарға жауап беру\n✅ Беттерге жетелеу\n✅ Шығармалар туралы айту\n✅ Ойындарға көмектесу\n\n**Мысалдар:**\n• "Абай кім?"\n• "Ойынға апар"\n• "Сабақ қарау"\n• "Профильді көрсет"`;

        this.addMessage(helpText, 'bot');
        this.showSuggestions(['Ойындар', 'Сабақтар', 'Шығармалар']);
    }

    showWelcomeMessage() {
        if (this.userName) {
            this.showNotification(`Сәлем, ${this.userName}! 👋`);
        } else {
            // Optional: pulse the fab if no name
        }
    }

    showNotification(message) {
        const badge = document.getElementById('notif-badge');
        if (badge) {
            badge.style.display = 'flex';
            badge.textContent = '1';
        }
    }

    hideNotificationBadge() {
        const badge = document.getElementById('notif-badge');
        if (badge) badge.style.display = 'none';
    }

    scrollToBottom() {
        const container = document.getElementById('messages-container');
        container.scrollTop = container.scrollHeight;
    }

    getTimeString() {
        const now = new Date();
        return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    }

    saveToHistory(userMessage, botResponse) {
        this.chatHistory.push({
            user: userMessage,
            bot: botResponse,
            timestamp: new Date().toISOString()
        });

        // Keep last 50 messages
        if (this.chatHistory.length > 50) {
            this.chatHistory = this.chatHistory.slice(-50);
        }

        localStorage.setItem('kozha_chat_history', JSON.stringify(this.chatHistory));
    }

    loadChatHistory() {
        const saved = localStorage.getItem('kozha_chat_history');
        // Optional: you can choose NOT to load old history to clear state for new design if needed
        return saved ? JSON.parse(saved) : [];
    }

    loadSettings() {
        this.isSpeaking = localStorage.getItem('kozha_voice') === 'true';
        const toggle = document.getElementById('voice-toggle');
        if (this.isSpeaking && toggle) {
            toggle.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    }
}

// Initialize globally
window.kozhaAssistant = null;

document.addEventListener('DOMContentLoaded', () => {
    window.kozhaAssistant = new KozhaAssistant();
});
