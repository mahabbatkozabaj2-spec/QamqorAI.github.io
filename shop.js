class ShopSystem {
    constructor() {
        this.user = Auth.getCurrentUser();
        this.items = [
            // Avatars
            {
                id: 'av_astronaut',
                name: 'Ғарышкер',
                type: 'avatar',
                price: 150,
                img: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Astro&clothing=blazerAndShirt&accessories=eyepatch',
                desc: 'Ғарышты зерттеушіге арналған!'
            },
            {
                id: 'av_wizard',
                name: 'Сиқыршы',
                type: 'avatar',
                price: 300,
                img: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wizard&clothing=collarAndSweater&top=hat',
                desc: 'Сиқырлы күшке ие бол!'
            },
            {
                id: 'av_robot',
                name: 'Робот',
                type: 'avatar',
                price: 500,
                img: 'https://api.dicebear.com/7.x/bottts/svg?seed=Robo',
                desc: 'Болашақтың кейіпкері.'
            },
            // Themes
            {
                id: 'thm_dark',
                name: 'Түнгі режим',
                type: 'theme',
                price: 100,
                img: 'https://cdn-icons-png.flaticon.com/512/547/547433.png',
                desc: 'Көзді қорғайтын қараңғы тақырып.'
            },
            {
                id: 'thm_nature',
                name: 'Табиғат',
                type: 'theme',
                price: 250,
                img: 'https://cdn-icons-png.flaticon.com/512/433/433887.png',
                desc: 'Жасыл желек және тыныштық.'
            },
            // Badges
            {
                id: 'bg_star',
                name: 'Жұлдызды оқушы',
                type: 'badge',
                price: 1000,
                img: 'https://cdn-icons-png.flaticon.com/512/616/616490.png',
                desc: 'Ең үздік оқушыға арналған белгі!'
            }
        ];

        this.init();
    }

    init() {
        console.log("Shop Initializing...");
        if (!this.user) {
            document.getElementById('shop-grid').innerHTML = '<p style="text-align:center; padding:2rem; width:100%;">Дүкенді пайдалану үшін <a href="login.html">кіріңіз</a>.</p>';
            return;
        }

        this.updateBalanceDisplay();
        this.renderItems('all');
        this.bindEvents();
    }

    getUserInventory() {
        // Inventory stored in localStorage per user
        // Or could be part of user object. Let's use user.inventory || []
        // We'll trust Auth to have refreshed the user object
        if (!this.user.inventory) {
            this.user.inventory = [];
        }
        return this.user.inventory;
    }

    updateBalanceDisplay() {
        const xp = this.user.stats ? (this.user.stats.xp || 0) : 0;
        document.getElementById('user-xp-display').textContent = `${xp} XP`;
    }

    renderItems(filter) {
        const container = document.getElementById('shop-grid');
        container.innerHTML = '';

        const inventory = this.getUserInventory();
        const filtered = filter === 'all'
            ? this.items
            : this.items.filter(i => i.type === filter);

        if (filtered.length === 0) {
            container.innerHTML = '<p style="text-align:center; padding:2rem; color:#888;">Тауарлар табылмады.</p>';
            return;
        }

        filtered.forEach(item => {
            const isOwned = inventory.includes(item.id);
            const canAfford = (this.user.stats?.xp || 0) >= item.price;

            const card = document.createElement('div');
            card.className = 'shop-item';
            card.innerHTML = `
                <div class="item-preview">
                    ${item.tags ? `<div class="item-tags"><span class="tag new">NEW</span></div>` : ''}
                    <img src="${item.img}" alt="${item.name}">
                </div>
                <div class="item-content">
                    <h3>${item.name}</h3>
                    <p style="font-size: 0.9rem; color: var(--text-muted); flex-grow: 1;">${item.desc}</p>
                    
                    <div class="price-layer" style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="price-tag" style="${isOwned ? 'opacity:0.5; text-decoration:line-through' : ''}">
                            <i class="fas fa-bolt" style="font-size:0.8rem;"></i> ${item.price} XP
                        </span>
                        
                        ${isOwned
                    ? `<button class="buy-btn owned" disabled><i class="fas fa-check"></i> Алынды</button>`
                    : `<button class="buy-btn" onclick="shop.buyItem('${item.id}')" ${!canAfford ? 'disabled' : ''}>
                                ${canAfford ? 'Сатып алу' : 'XP жетпейді'}
                               </button>`
                }
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    buyItem(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (!item) return;

        const xp = this.user.stats?.xp || 0;
        if (xp < item.price) {
            alert("Кешiрiңiз, XP жеткiлiксiз!");
            return;
        }

        if (confirm(`"${item.name}" сатып алғыңыз келе ме? (-${item.price} XP)`)) {
            // Deduct XP
            this.user.stats.xp -= item.price;

            // Add to Inventory
            if (!this.user.inventory) this.user.inventory = [];
            this.user.inventory.push(item.id);

            // Save User
            Auth.updateUser(this.user);

            // Refresh
            this.updateBalanceDisplay();
            this.renderItems('all'); // Re-render to show "Owned"

            // Show Success Modal
            this.showSuccess(item.name);

            // Log activity
            Auth.logActivity('purchase', `Сатып алды: ${item.name}`);
        }
    }

    showSuccess(itemName) {
        const modal = document.getElementById('purchase-modal');
        const msg = document.getElementById('purchase-msg');
        msg.textContent = `${itemName} сәтті қосылды!`;
        modal.classList.add('active');

        // Confetti effect if possible
        if (typeof confetti === 'function') confetti();
    }

    bindEvents() {
        // Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                // Animate transition could happen here
                this.renderItems(e.target.dataset.filter);
            });
        });
    }
}

// Global instance
let shop;
document.addEventListener('DOMContentLoaded', () => {
    shop = new ShopSystem();
});
