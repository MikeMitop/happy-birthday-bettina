/**
 * shop.js — Global MikeyCoins Shop System
 * Accessible from Main Treasure Map & Node Pages.
 */

(function () {
    'use strict';

    const SHOP_ITEMS = [
        // Category 1: Frames & Avatars
        { id: 'item_crown', category: 'frames', icon: '👑', title: 'Golden Pirate Crown', desc: 'A glowing 24k gold crown frame for your adventure.', price: 300 },
        { id: 'item_dragon_crest', category: 'frames', icon: '🐉', title: 'Dragon Slayer Crest', desc: 'A legendary dragon crest earned from Node 7.', price: 400 },
        { id: 'item_aura', category: 'frames', icon: '✨', title: 'Alchemist Particle Aura', desc: 'Glowing magical sparkles around your avatar.', price: 250 },

        // Category 2: Audio Tracks
        { id: 'item_synthwave', category: 'audio', icon: '🎶', title: 'Casino Synthwave Theme', desc: 'Unlocks a futuristic neon synthwave track for Node 6.', price: 250 },
        { id: 'item_epic_boss', category: 'audio', icon: '🎺', title: 'Royal Victory Fanfare', desc: 'Unlocks an orchestral fanfare when beating any boss.', price: 350 },

        // Category 3: Birthday Hints & Secrets
        { id: 'item_hint_12', category: 'hints', icon: '💡', title: 'Secret Clue: Node 12', desc: 'Reveals the sunken cavern password hint.', price: 150 },
        { id: 'item_hint_20', category: 'hints', icon: '🎁', title: 'Ultimate Birthday Surprise Clue', desc: 'Top secret hint about the Node 20 grand finale!', price: 500 },

        // Category 4: Minigame Buffs
        { id: 'item_slot_luck', category: 'buffs', icon: '🎰', title: 'Slot Machine Luck Charm', desc: 'Increases Scatter appearance rate in Node 6 slots.', price: 350 },
        { id: 'item_tiki_heart', category: 'buffs', icon: '💖', title: 'Tiki Extra Life', desc: 'Start Node 8 Cannibal Cove with 4 starting lives.', price: 200 }
    ];

    let currentCategory = 'all';

    function getPurchasedItems() {
        return JSON.parse(localStorage.getItem('purchased_shop_items') || '[]');
    }

    function buyItem(id) {
        const item = SHOP_ITEMS.find(i => i.id === id);
        if (!item) return;

        const purchased = getPurchasedItems();
        if (purchased.includes(id)) {
            alert("You already own this item!");
            return;
        }

        const currentCoins = parseInt(localStorage.getItem('mikeyCoins') || '500', 10);
        if (currentCoins < item.price) {
            if (window.NodeEngine) {
                window.NodeEngine.showToast('❌', 'Not enough MikeyCoins!', `Need ${item.price} coins.`);
            } else {
                alert(`Not enough MikeyCoins! You need ${item.price} coins.`);
            }
            return;
        }

        // Deduct & Save
        const newBalance = currentCoins - item.price;
        localStorage.setItem('mikeyCoins', String(newBalance));
        purchased.push(id);
        localStorage.setItem('purchased_shop_items', JSON.stringify(purchased));

        // Update HUD
        if (window.NodeEngine) {
            window.NodeEngine.updateCoinDisplays();
            window.NodeEngine.showToast('🛍️', 'Item Unlocked!', `Purchased ${item.title}`);
        }

        const hudVal = document.getElementById('hud-mikey-coins');
        if (hudVal) hudVal.textContent = newBalance.toLocaleString();

        renderShopItems();
    }

    function renderShopItems() {
        const grid = document.getElementById('shop-items-grid');
        if (!grid) return;

        const purchased = getPurchasedItems();
        const itemsToDisplay = currentCategory === 'all'
            ? SHOP_ITEMS
            : SHOP_ITEMS.filter(i => i.category === currentCategory);

        grid.innerHTML = itemsToDisplay.map(item => {
            const isOwned = purchased.includes(item.id);
            return `
                <div class="shop-card ${isOwned ? 'owned' : ''}">
                    <div class="shop-item-icon">${item.icon}</div>
                    <div class="shop-item-title">${item.title}</div>
                    <div class="shop-item-desc">${item.desc}</div>
                    <div class="shop-item-footer">
                        <span class="shop-price">🪙 ${item.price} MC</span>
                        <button class="shop-buy-btn ${isOwned ? 'owned-btn' : ''}" 
                                onclick="window.ShopEngine.buyItem('${item.id}')" 
                                ${isOwned ? 'disabled' : ''}>
                            ${isOwned ? '✅ Owned' : '🛒 Buy'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        const modalCoins = document.getElementById('shop-coins-display');
        if (modalCoins) {
            const currentCoins = parseInt(localStorage.getItem('mikeyCoins') || '500', 10);
            modalCoins.textContent = currentCoins.toLocaleString();
        }
    }

    function buildShopModal() {
        if (document.getElementById('shop-modal')) return;

        const modalStyle = document.createElement('style');
        modalStyle.textContent = `
            .shop-modal-overlay {
                position: fixed;
                top: 0; left: 0; width: 100vw; height: 100vh;
                background: rgba(5, 2, 12, 0.88);
                backdrop-filter: blur(10px);
                z-index: 9999999;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.3s ease;
            }
            .shop-modal-overlay.active {
                opacity: 1;
                pointer-events: auto;
            }
            .shop-card-wrapper {
                width: 90%;
                max-width: 820px;
                max-height: 85vh;
                background: linear-gradient(135deg, rgba(20, 10, 35, 0.98) 0%, rgba(35, 12, 55, 0.98) 100%);
                border: 3px solid #ffd700;
                border-radius: 20px;
                box-shadow: 0 0 40px rgba(255, 215, 0, 0.5), 0 20px 60px rgba(0,0,0,0.9);
                padding: 1.5rem;
                display: flex;
                flex-direction: column;
                color: #ffffff;
                font-family: 'Fredoka', 'Chakra Petch', sans-serif;
                overflow: hidden;
            }
            .shop-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 2px solid rgba(255,215,0,0.3);
                padding-bottom: 1rem;
                margin-bottom: 1rem;
            }
            .shop-title-text {
                font-family: 'Press Start 2P', cursive;
                font-size: 1.1rem;
                color: #ffd700;
                text-shadow: 0 0 10px rgba(255,215,0,0.6);
            }
            .shop-tabs {
                display: flex;
                gap: 0.5rem;
                margin-bottom: 1rem;
                overflow-x: auto;
            }
            .shop-tab-btn {
                background: rgba(30, 27, 75, 0.8);
                border: 1.5px solid #475569;
                color: #cbd5e1;
                padding: 0.5rem 1rem;
                border-radius: 10px;
                font-size: 0.8rem;
                font-weight: bold;
                cursor: pointer;
                transition: all 0.2s;
                white-space: nowrap;
            }
            .shop-tab-btn.active, .shop-tab-btn:hover {
                border-color: #ffd700;
                background: linear-gradient(180deg, #9333ea 0%, #581c87 100%);
                color: #ffffff;
                box-shadow: 0 0 12px rgba(147, 51, 234, 0.5);
            }
            .shop-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
                gap: 1rem;
                overflow-y: auto;
                padding-right: 0.5rem;
                max-height: 52vh;
            }
            .shop-card {
                background: rgba(15, 23, 42, 0.85);
                border: 2px solid #334155;
                border-radius: 14px;
                padding: 1rem;
                display: flex;
                flex-direction: column;
                transition: all 0.25s ease;
            }
            .shop-card:hover {
                border-color: #ffd700;
                transform: translateY(-3px);
                box-shadow: 0 8px 20px rgba(0,0,0,0.6);
            }
            .shop-card.owned {
                border-color: #22c55e;
                background: rgba(34, 197, 94, 0.1);
            }
            .shop-item-icon {
                font-size: 2.2rem;
                text-align: center;
                margin-bottom: 0.5rem;
            }
            .shop-item-title {
                font-weight: bold;
                font-size: 0.9rem;
                color: #ffd700;
                margin-bottom: 0.3rem;
            }
            .shop-item-desc {
                font-size: 0.75rem;
                color: #94a3b8;
                margin-bottom: 1rem;
                flex-grow: 1;
            }
            .shop-item-footer {
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            .shop-price {
                font-weight: bold;
                font-size: 0.85rem;
                color: #facc15;
            }
            .shop-buy-btn {
                background: linear-gradient(180deg, #f59e0b 0%, #b45309 100%);
                border: 1px solid #fef08a;
                color: #fff;
                font-weight: bold;
                font-size: 0.75rem;
                padding: 0.4rem 0.8rem;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.2s;
            }
            .shop-buy-btn.owned-btn {
                background: #15803d;
                border-color: #4ade80;
                cursor: default;
            }
        `;
        document.head.appendChild(modalStyle);

        const modal = document.createElement('div');
        modal.id = 'shop-modal';
        modal.className = 'shop-modal-overlay';
        modal.innerHTML = `
            <div class="shop-card-wrapper">
                <div class="shop-header">
                    <div class="shop-title-text">🛒 MIKEYCOINS SHOP</div>
                    <div style="display:flex; align-items:center; gap:1rem;">
                        <div style="font-size:0.85rem; font-weight:bold; color:#ffd700;">
                            BALANCE: 🪙 <span id="shop-coins-display">500</span> MC
                        </div>
                        <button style="background:none; border:none; color:#ef4444; font-size:1.8rem; cursor:pointer;" onclick="window.ShopEngine.closeShop()">&times;</button>
                    </div>
                </div>
                <div class="shop-tabs">
                    <button class="shop-tab-btn active" onclick="window.ShopEngine.setCategory('all', this)">🌟 All Items</button>
                    <button class="shop-tab-btn" onclick="window.ShopEngine.setCategory('frames', this)">🎨 Avatar & Frames</button>
                    <button class="shop-tab-btn" onclick="window.ShopEngine.setCategory('audio', this)">🎵 Audio Themes</button>
                    <button class="shop-tab-btn" onclick="window.ShopEngine.setCategory('hints', this)">💡 Secret Clues</button>
                    <button class="shop-tab-btn" onclick="window.ShopEngine.setCategory('buffs', this)">⚡ Minigame Buffs</button>
                </div>
                <div class="shop-grid" id="shop-items-grid"></div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    function openShop() {
        buildShopModal();
        renderShopItems();
        document.getElementById('shop-modal').classList.add('active');
    }

    function closeShop() {
        const modal = document.getElementById('shop-modal');
        if (modal) modal.classList.remove('active');
    }

    function setCategory(cat, btn) {
        currentCategory = cat;
        document.querySelectorAll('.shop-tab-btn').forEach(b => b.classList.remove('active'));
        if (btn) btn.classList.add('active');
        renderShopItems();
    }

    window.ShopEngine = {
        openShop,
        closeShop,
        buyItem,
        setCategory
    };

    window.openShopModal = openShop;
})();
