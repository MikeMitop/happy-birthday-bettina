/**
 * shop.js — Global MikeyCoins Boutique & Inventory System
 * Accessible from the Main Treasure Map & Node Pages.
 * Features:
 *  - Equippable Map HUD Cosmetics (live-syncs with Main Map HUD)
 *  - Working Minigame Buffs (Node 6 Slot Luck, Node 8 Extra Life, Global Victory Fanfare)
 *  - Readable Secret Clues & Bonus Note
 *  - Collectible Long-Distance Love Vouchers with unique voucher codes
 *  - Dedicated Inventory ("Owned") tab + built-in toast notifications (works with or without NodeEngine)
 */

(function () {
    'use strict';

    const SHOP_ITEMS = [
        // ── MAP COSMETICS (Equippable!) ──
        {
            id: 'item_crown',
            category: 'cosmetics',
            equippable: true,
            slot: 'emblem',
            icon: '👑',
            title: 'Golden Pirate Crown',
            desc: 'Adorn your Map HUD title with a gleaming 24k Captain’s Crown.',
            price: 300
        },
        {
            id: 'item_dragon_crest',
            category: 'cosmetics',
            equippable: true,
            slot: 'emblem',
            icon: '🐉',
            title: 'Dragon Slayer Crest',
            desc: 'Display the mythical Guardian Wyrm crest beside your Captain title.',
            price: 400
        },
        {
            id: 'item_aura',
            category: 'cosmetics',
            equippable: true,
            slot: 'aura',
            icon: '✨',
            title: 'Starlight Gold Aura',
            desc: 'Wraps your Map HUD title in a shimmering golden-violet stardust glow.',
            price: 250
        },

        // ── MINIGAME BUFFS (Active Gameplay Effects!) ──
        {
            id: 'item_slot_luck',
            category: 'buffs',
            icon: '🎰',
            title: 'Slot Machine Luck Charm',
            desc: 'Boosts rare Scatter symbol odds in Node 6 Sovereign Slots (+36% luck).',
            price: 350
        },
        {
            id: 'item_tiki_heart',
            category: 'buffs',
            icon: '💖',
            title: 'Tiki Extra Life',
            desc: 'Start Node 8 Cannibal Cove with 4 Hearts instead of 3.',
            price: 200
        },
        {
            id: 'item_victory_fanfare',
            category: 'buffs',
            icon: '🎺',
            title: 'Royal Victory Fanfare',
            desc: 'Plays a shimmering golden celebration chord whenever you win a challenge!',
            price: 350
        },

        // ── SECRET CLUES & BONUS NOTES (Readable After Purchase!) ──
        {
            id: 'item_hint_12',
            category: 'secrets',
            icon: '⭐',
            title: 'Secret Star Clue (Node 12)',
            desc: 'Unlocks a hidden secret tucked away inside the Frosted Pine Tree.',
            secretText: 'Clue: In Node 12 (Silent Night Frosted Pine), tap the glowing Golden Star at the very top of the tree to open a hidden white linen envelope!',
            price: 150
        },
        {
            id: 'item_hint_ny',
            category: 'secrets',
            icon: '🎆',
            title: 'New Year’s Eve Preview',
            desc: 'Peek at what waits behind the Jan 1 at 00:00 lock on Nodes 17–19.',
            secretText: 'Preview: At midnight on January 1 (00:00), Nodes 17, 18 & 19 unlock automatically: the Solstice Advent Calendar, North Pole Telegram, and the Golden Master Key Finale!',
            price: 400
        },
        {
            id: 'item_secret_note',
            category: 'secrets',
            icon: '💌',
            title: 'Hidden Bonus Note',
            desc: 'A tiny secret love note Mikey tucked away inside the shop itself.',
            secretText: '“Even inside the shop I hid something for you — thank you for exploring every little corner of this gift, Tina. Every single smile of yours is worth a million MikeyCoins.”',
            price: 300
        },

        // ── COLLECTIBLE LONG-DISTANCE LOVE VOUCHERS ──
        {
            id: 'voucher_gaming',
            category: 'vouchers',
            icon: '🎮',
            title: 'Guaranteed Gaming Night',
            desc: 'Redeem anytime for a dedicated Roblox or Minecraft session together — zero excuses!',
            voucherCode: 'MIKEY-PLAY-20',
            price: 800
        },
        {
            id: 'voucher_voicenote',
            category: 'vouchers',
            icon: '🎙️',
            title: 'Emergency Sweet Voice Note',
            desc: 'Redeem anytime you miss me or feel low — instant heartfelt voice note delivered.',
            voucherCode: 'MIKEY-VOICE-20',
            price: 1000
        },
        {
            id: 'voucher_movie',
            category: 'vouchers',
            icon: '🎬',
            title: 'Movie Night Veto Pass',
            desc: 'You pick any movie, series, or anime for our next watch party — instant yes!',
            voucherCode: 'MIKEY-CINE-20',
            price: 1200
        },
        {
            id: 'voucher_playlist',
            category: 'vouchers',
            icon: '🎵',
            title: 'Custom Playlist Made For You',
            desc: 'I’ll hand-craft a brand-new playlist tailored to whatever mood you choose.',
            voucherCode: 'MIKEY-TUNE-20',
            price: 1500
        },
        {
            id: 'voucher_pfp',
            category: 'vouchers',
            icon: '📸',
            title: 'You Pick My PFP (24h)',
            desc: 'Send any photo (cute or silly) and I MUST wear it as my profile pic for 24 hours!',
            voucherCode: 'MIKEY-PFP-24H',
            price: 2000
        }
    ];

    let currentCategory = 'all';

    /* ── STORAGE HELPERS ── */
    function getCoins() {
        const val = parseInt(localStorage.getItem('mikeyCoins') || '500', 10);
        return isNaN(val) ? 500 : Math.max(0, val);
    }

    function setCoins(val) {
        const clean = Math.max(0, Math.floor(val));
        localStorage.setItem('mikeyCoins', String(clean));
        if (window.NodeEngine && window.NodeEngine.updateCoinDisplays) {
            window.NodeEngine.updateCoinDisplays();
        }
        const hudVal = document.getElementById('hud-mikey-coins');
        if (hudVal) hudVal.textContent = clean.toLocaleString();
        const modalCoins = document.getElementById('shop-coins-display');
        if (modalCoins) modalCoins.textContent = clean.toLocaleString();
    }

    function getPurchasedItems() {
        try {
            const arr = JSON.parse(localStorage.getItem('purchased_shop_items') || '[]');
            // Backwards compatibility if legacy item_epic_boss was purchased
            if (Array.isArray(arr) && arr.includes('item_epic_boss') && !arr.includes('item_victory_fanfare')) {
                arr.push('item_victory_fanfare');
            }
            return Array.isArray(arr) ? arr : [];
        } catch (_) {
            return [];
        }
    }

    function getEquippedItems() {
        try {
            const arr = JSON.parse(localStorage.getItem('equipped_shop_items') || '[]');
            return Array.isArray(arr) ? arr : [];
        } catch (_) {
            return [];
        }
    }

    /* ── SUBTLE AUDIO CHIME ── */
    let shopAudioCtx = null;
    function playShopChime(notes = [659.25, 880, 1046.5]) {
        try {
            if (!shopAudioCtx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (AC) shopAudioCtx = new AC();
            }
            if (!shopAudioCtx) return;
            if (shopAudioCtx.state === 'suspended') shopAudioCtx.resume().catch(() => {});
            notes.forEach((freq, idx) => {
                const osc = shopAudioCtx.createOscillator();
                const gain = shopAudioCtx.createGain();
                osc.type = 'triangle';
                const t = shopAudioCtx.currentTime + idx * 0.08;
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.06, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
                osc.connect(gain);
                gain.connect(shopAudioCtx.destination);
                osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch (_) {} };
                osc.start(t);
                osc.stop(t + 0.3);
            });
        } catch (_) {}
    }

    /* ── BUILT-IN TOAST (Works even on index.html without NodeEngine!) ── */
    let shopToastTimer = null;
    function showShopToast(icon, title, desc, isError = false) {
        if (window.NodeEngine && typeof window.NodeEngine.showToast === 'function') {
            window.NodeEngine.showToast(icon, title, desc);
            return;
        }
        let toast = document.getElementById('shop-inline-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'shop-inline-toast';
            toast.className = 'shop-inline-toast';
            document.body.appendChild(toast);
        }
        toast.classList.toggle('is-error', isError);
        toast.innerHTML = `
            <span class="shop-toast-icon">${icon}</span>
            <div>
                <div class="shop-toast-title">${title}</div>
                <div class="shop-toast-desc">${desc}</div>
            </div>
        `;
        toast.classList.add('visible');
        if (shopToastTimer) clearTimeout(shopToastTimer);
        shopToastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
    }

    /* ── BUY & EQUIP ACTIONS ── */
    function buyItem(id) {
        const item = SHOP_ITEMS.find(i => i.id === id);
        if (!item) return;

        const purchased = getPurchasedItems();
        if (purchased.includes(id)) {
            showShopToast('✅', 'Already Owned', `${item.title} is already in your collection.`);
            return;
        }

        const currentCoins = getCoins();
        if (currentCoins < item.price) {
            playShopChime([280, 220]);
            showShopToast('❌', 'Not enough MikeyCoins!', `You need ${(item.price - currentCoins).toLocaleString()} more MC.`, true);
            return;
        }

        // Deduct & Save
        setCoins(currentCoins - item.price);
        purchased.push(id);
        localStorage.setItem('purchased_shop_items', JSON.stringify(purchased));

        // Auto-equip cosmetic on purchase!
        if (item.equippable) {
            toggleEquip(id, true);
        }

        playShopChime(purchased.includes('item_victory_fanfare')
            ? [523.25, 659.25, 783.99, 1046.5]
            : [659.25, 880, 1046.5]);

        if (window.NodeEngine && window.NodeEngine.spawnCoins) {
            window.NodeEngine.spawnCoins();
        }

        const successDesc = item.voucherCode
            ? `Voucher unlocked! Screenshot code ${item.voucherCode} & send it to Mikey!`
            : item.secretText
                ? `Unlocked! Read your secret right on the card.`
                : `Unlocked ${item.title}!`;
        showShopToast(item.icon, 'Purchase Complete!', successDesc);

        if (typeof window.syncMapCoinsAndCosmetics === 'function') {
            window.syncMapCoinsAndCosmetics();
        }
        renderShopItems();
    }

    function toggleEquip(id, forceEquip = false) {
        const item = SHOP_ITEMS.find(i => i.id === id);
        if (!item || !item.equippable) return;
        const purchased = getPurchasedItems();
        if (!purchased.includes(id)) return;

        let equipped = getEquippedItems();
        const currentlyEquipped = equipped.includes(id);

        if (currentlyEquipped && !forceEquip) {
            equipped = equipped.filter(x => x !== id);
            showShopToast('✨', 'Cosmetic Unequipped', `${item.title} removed from Map HUD.`);
        } else {
            // If emblem slot (crown vs dragon crest), swap cleanly
            if (item.slot === 'emblem') {
                const otherEmblems = SHOP_ITEMS.filter(x => x.slot === 'emblem').map(x => x.id);
                equipped = equipped.filter(x => !otherEmblems.includes(x));
            }
            if (!equipped.includes(id)) equipped.push(id);
            if (!forceEquip) {
                playShopChime([783.99, 1046.5]);
                showShopToast(item.icon, 'Equipped on Map!', `${item.title} is now active on your HUD.`);
            }
        }

        localStorage.setItem('equipped_shop_items', JSON.stringify(equipped));
        if (typeof window.syncMapCoinsAndCosmetics === 'function') {
            window.syncMapCoinsAndCosmetics();
        }
        renderShopItems();
    }

    /* ── RENDER CARDS ── */
    function renderShopItems() {
        const grid = document.getElementById('shop-items-grid');
        if (!grid) return;

        const purchased = getPurchasedItems();
        const equipped = getEquippedItems();
        const currentCoins = getCoins();

        const modalCoins = document.getElementById('shop-coins-display');
        if (modalCoins) modalCoins.textContent = currentCoins.toLocaleString();

        const ownedCountEl = document.getElementById('shop-owned-count');
        if (ownedCountEl) ownedCountEl.textContent = `${purchased.length}/${SHOP_ITEMS.length}`;

        let itemsToDisplay = SHOP_ITEMS;
        if (currentCategory === 'owned') {
            itemsToDisplay = SHOP_ITEMS.filter(i => purchased.includes(i.id));
        } else if (currentCategory !== 'all') {
            itemsToDisplay = SHOP_ITEMS.filter(i => i.category === currentCategory);
        }

        if (itemsToDisplay.length === 0) {
            grid.innerHTML = `
                <div class="shop-empty-state">
                    <div style="font-size:2.4rem;margin-bottom:0.5rem;">🎒</div>
                    <div style="font-family:'Playfair Display',Georgia,serif;font-size:1.15rem;color:#E2C275;margin-bottom:0.35rem;">Your collection is empty so far</div>
                    <div style="font-size:0.84rem;color:#A89A8C;">Earn MikeyCoins by beating minigames, unlocking advancements, and finding secrets — then spend them on cosmetics, buffs, clues, and Love Vouchers!</div>
                </div>
            `;
            return;
        }

        grid.innerHTML = itemsToDisplay.map(item => {
            const isOwned = purchased.includes(item.id);
            const isEquipped = equipped.includes(item.id);
            const canAfford = currentCoins >= item.price;

            let extraContent = '';
            if (isOwned && item.secretText) {
                extraContent = `<div class="shop-secret-reveal">${item.secretText}</div>`;
            } else if (isOwned && item.voucherCode) {
                extraContent = `
                    <div class="shop-voucher-ticket">
                        <span class="shop-voucher-label">VALID REDEEMABLE VOUCHER</span>
                        <span class="shop-voucher-code">${item.voucherCode}</span>
                        <span class="shop-voucher-hint">Screenshot &amp; send to Mikey anytime!</span>
                    </div>
                `;
            } else if (isOwned && item.category === 'buffs') {
                extraContent = `<div class="shop-buff-active">⚡ ACTIVE AUTOMATICALLY</div>`;
            }

            let actionBtn = '';
            if (!isOwned) {
                actionBtn = `
                    <button class="shop-buy-btn ${canAfford ? '' : 'cant-afford'}"
                            onclick="window.ShopEngine.buyItem('${item.id}')">
                        ${canAfford ? 'Purchase' : 'Need More MC'}
                    </button>
                `;
            } else if (item.equippable) {
                actionBtn = `
                    <button class="shop-buy-btn ${isEquipped ? 'equipped-btn' : 'equip-btn'}"
                            onclick="window.ShopEngine.toggleEquip('${item.id}')">
                        ${isEquipped ? '★ Equipped' : 'Equip'}
                    </button>
                `;
            } else {
                actionBtn = `<span class="shop-owned-pill">✓ Owned</span>`;
            }

            return `
                <div class="shop-card ${isOwned ? 'owned' : ''} ${isEquipped ? 'equipped' : ''}">
                    <div class="shop-card-top">
                        <div class="shop-item-icon">${item.icon}</div>
                        <span class="shop-cat-tag">${item.category}</span>
                    </div>
                    <div class="shop-item-title">${item.title}</div>
                    <div class="shop-item-desc">${item.desc}</div>
                    ${extraContent}
                    <div class="shop-item-footer">
                        <span class="shop-price">🪙 ${item.price.toLocaleString()} MC</span>
                        ${actionBtn}
                    </div>
                </div>
            `;
        }).join('');
    }

    /* ── MODAL CONSTRUCTION ── */
    function buildShopModal() {
        if (document.getElementById('shop-modal')) return;

        const modalStyle = document.createElement('style');
        modalStyle.id = 'shop-engine-styles';
        modalStyle.textContent = `
            .shop-modal-overlay {
                position: fixed;
                inset: 0;
                background: rgba(8, 5, 3, 0.86);
                backdrop-filter: blur(10px);
                z-index: 9999999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1rem;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.28s ease;
            }
            .shop-modal-overlay.active {
                opacity: 1;
                pointer-events: auto;
            }
            .shop-card-wrapper {
                width: 100%;
                max-width: 920px;
                max-height: 88vh;
                background:
                    radial-gradient(circle at 12% 0%, rgba(226, 194, 117, 0.14), transparent 45%),
                    linear-gradient(155deg, #17100B 0%, #0E0907 100%);
                border: 1.5px solid rgba(226, 194, 117, 0.55);
                border-radius: 20px;
                box-shadow: 0 30px 90px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(226, 194, 117, 0.14) inset;
                padding: 1.5rem 1.75rem;
                display: flex;
                flex-direction: column;
                color: #F7F1E8;
                font-family: 'Nunito', 'Inter', system-ui, sans-serif;
                overflow: hidden;
                transform: translateY(14px) scale(0.97);
                transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .shop-modal-overlay.active .shop-card-wrapper {
                transform: translateY(0) scale(1);
            }
            .shop-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 1rem;
                border-bottom: 1px solid rgba(226, 194, 117, 0.22);
                padding-bottom: 1rem;
                margin-bottom: 1rem;
                flex-wrap: wrap;
            }
            .shop-brand {
                display: flex;
                flex-direction: column;
                gap: 0.15rem;
            }
            .shop-kicker {
                font-size: 0.68rem;
                letter-spacing: 0.2em;
                text-transform: uppercase;
                color: #C4A25D;
                font-weight: 700;
            }
            .shop-title-text {
                font-family: 'Pirata One', 'Playfair Display', Georgia, serif;
                font-size: 1.65rem;
                color: #F2D68B;
                letter-spacing: 0.5px;
                line-height: 1.1;
            }
            .shop-header-right {
                display: flex;
                align-items: center;
                gap: 0.85rem;
            }
            .shop-balance-pill {
                display: inline-flex;
                align-items: center;
                gap: 0.45rem;
                padding: 0.45rem 0.95rem;
                border-radius: 99px;
                background: rgba(226, 194, 117, 0.12);
                border: 1px solid rgba(226, 194, 117, 0.45);
                font-size: 0.9rem;
                font-weight: 700;
                color: #F8DF9D;
            }
            .shop-close-btn {
                width: 36px;
                height: 36px;
                border-radius: 50%;
                border: 1px solid rgba(255, 255, 255, 0.18);
                background: rgba(255, 255, 255, 0.05);
                color: #E7DDD0;
                font-size: 1.35rem;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
            }
            .shop-close-btn:hover {
                background: rgba(185, 28, 28, 0.35);
                border-color: #f87171;
                color: #fff;
            }
            .shop-tabs {
                display: flex;
                gap: 0.5rem;
                margin-bottom: 1.1rem;
                overflow-x: auto;
                padding-bottom: 0.25rem;
                scrollbar-width: thin;
            }
            .shop-tab-btn {
                background: rgba(255, 255, 255, 0.04);
                border: 1px solid rgba(226, 194, 117, 0.2);
                color: #C7B9A8;
                padding: 0.48rem 0.92rem;
                border-radius: 99px;
                font-size: 0.8rem;
                font-weight: 700;
                cursor: pointer;
                transition: all 0.2s ease;
                white-space: nowrap;
            }
            .shop-tab-btn:hover {
                border-color: rgba(226, 194, 117, 0.55);
                color: #FFF7E6;
            }
            .shop-tab-btn.active {
                border-color: #E2C275;
                background: linear-gradient(135deg, #8B1E24 0%, #591116 100%);
                color: #FDE68A;
                box-shadow: 0 4px 14px rgba(139, 30, 36, 0.45);
            }
            .shop-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
                gap: 0.95rem;
                overflow-y: auto;
                padding-right: 0.35rem;
                max-height: 58vh;
            }
            .shop-card {
                background: rgba(255, 248, 238, 0.04);
                border: 1px solid rgba(226, 194, 117, 0.2);
                border-radius: 14px;
                padding: 1.05rem;
                display: flex;
                flex-direction: column;
                gap: 0.45rem;
                transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
            }
            .shop-card:hover {
                border-color: rgba(226, 194, 117, 0.65);
                transform: translateY(-2px);
                box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
            }
            .shop-card.owned {
                border-color: rgba(74, 222, 128, 0.42);
                background: rgba(34, 197, 94, 0.06);
            }
            .shop-card.equipped {
                border-color: #F2D68B;
                box-shadow: 0 0 18px rgba(242, 214, 139, 0.22);
            }
            .shop-card-top {
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            .shop-item-icon {
                font-size: 1.9rem;
                line-height: 1;
            }
            .shop-cat-tag {
                font-size: 0.62rem;
                text-transform: uppercase;
                letter-spacing: 0.14em;
                color: #A99883;
                background: rgba(255, 255, 255, 0.06);
                padding: 0.2rem 0.5rem;
                border-radius: 6px;
                font-weight: 700;
            }
            .shop-item-title {
                font-family: 'Playfair Display', Georgia, serif;
                font-weight: 700;
                font-size: 1.02rem;
                color: #F6DF9F;
            }
            .shop-item-desc {
                font-size: 0.8rem;
                line-height: 1.48;
                color: #C7B9A8;
                flex-grow: 1;
            }
            .shop-secret-reveal {
                margin-top: 0.35rem;
                padding: 0.65rem 0.75rem;
                border-radius: 10px;
                background: rgba(226, 194, 117, 0.11);
                border-left: 3px solid #E2C275;
                font-size: 0.78rem;
                line-height: 1.5;
                color: #FFF3D1;
                font-style: italic;
            }
            .shop-voucher-ticket {
                margin-top: 0.35rem;
                padding: 0.65rem 0.75rem;
                border-radius: 10px;
                background: linear-gradient(135deg, rgba(226, 194, 117, 0.18), rgba(139, 30, 36, 0.24));
                border: 1px dashed #E2C275;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 0.2rem;
                text-align: center;
            }
            .shop-voucher-label {
                font-size: 0.6rem;
                letter-spacing: 0.16em;
                color: #F2D68B;
                font-weight: 800;
            }
            .shop-voucher-code {
                font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
                font-size: 0.88rem;
                font-weight: 800;
                letter-spacing: 0.08em;
                color: #FFFFFF;
            }
            .shop-voucher-hint {
                font-size: 0.68rem;
                color: #E7D5B8;
            }
            .shop-buff-active {
                margin-top: 0.25rem;
                font-size: 0.7rem;
                font-weight: 800;
                letter-spacing: 0.1em;
                color: #4ADE80;
            }
            .shop-item-footer {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-top: 0.55rem;
                padding-top: 0.65rem;
                border-top: 1px solid rgba(255, 255, 255, 0.07);
            }
            .shop-price {
                font-weight: 800;
                font-size: 0.86rem;
                color: #F2D68B;
            }
            .shop-buy-btn {
                background: linear-gradient(135deg, #D4A13E 0%, #9E6E1B 100%);
                border: 1px solid #F6E09E;
                color: #1A0F05;
                font-weight: 800;
                font-size: 0.76rem;
                padding: 0.42rem 0.9rem;
                border-radius: 8px;
                cursor: pointer;
                transition: transform 0.18s ease, filter 0.18s ease;
            }
            .shop-buy-btn:hover {
                transform: translateY(-1px);
                filter: brightness(1.08);
            }
            .shop-buy-btn.cant-afford {
                background: rgba(255, 255, 255, 0.08);
                border-color: rgba(255, 255, 255, 0.18);
                color: #9E8F80;
            }
            .shop-buy-btn.equip-btn {
                background: rgba(226, 194, 117, 0.15);
                border-color: #E2C275;
                color: #F8DF9D;
            }
            .shop-buy-btn.equipped-btn {
                background: linear-gradient(135deg, #166534 0%, #14532D 100%);
                border-color: #4ADE80;
                color: #DCFCE7;
            }
            .shop-owned-pill {
                font-size: 0.75rem;
                font-weight: 800;
                color: #4ADE80;
                padding: 0.3rem 0.65rem;
                border-radius: 99px;
                background: rgba(34, 197, 94, 0.14);
                border: 1px solid rgba(74, 222, 128, 0.4);
            }
            .shop-empty-state {
                grid-column: 1 / -1;
                text-align: center;
                padding: 2.5rem 1.25rem;
                background: rgba(255, 255, 255, 0.03);
                border: 1px dashed rgba(226, 194, 117, 0.28);
                border-radius: 14px;
            }
            .shop-inline-toast {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 99999999;
                display: flex;
                align-items: center;
                gap: 0.75rem;
                padding: 0.85rem 1.15rem;
                border-radius: 12px;
                background: rgba(20, 12, 8, 0.96);
                border: 1.5px solid #E2C275;
                box-shadow: 0 14px 40px rgba(0, 0, 0, 0.7);
                color: #F7F1E8;
                font-family: 'Nunito', system-ui, sans-serif;
                max-width: 340px;
                opacity: 0;
                transform: translateY(-12px);
                pointer-events: none;
                transition: opacity 0.25s ease, transform 0.25s ease;
            }
            .shop-inline-toast.is-error {
                border-color: #f87171;
            }
            .shop-inline-toast.visible {
                opacity: 1;
                transform: translateY(0);
            }
            .shop-toast-icon { font-size: 1.5rem; }
            .shop-toast-title { font-weight: 800; font-size: 0.9rem; color: #F2D68B; }
            .shop-inline-toast.is-error .shop-toast-title { color: #fca5a5; }
            .shop-toast-desc { font-size: 0.78rem; color: #D6C9B8; line-height: 1.35; }
            @media (max-width: 600px) {
                .shop-card-wrapper { padding: 1.1rem; max-height: 92vh; }
                .shop-title-text { font-size: 1.3rem; }
                .shop-grid { grid-template-columns: 1fr; max-height: 62vh; }
            }
        `;
        document.head.appendChild(modalStyle);

        const modal = document.createElement('div');
        modal.id = 'shop-modal';
        modal.className = 'shop-modal-overlay';
        modal.innerHTML = `
            <div class="shop-card-wrapper" role="dialog" aria-modal="true" aria-label="MikeyCoins Boutique">
                <div class="shop-header">
                    <div class="shop-brand">
                        <span class="shop-kicker">Tina’s Royal Treasury</span>
                        <div class="shop-title-text">MikeyCoins Boutique</div>
                    </div>
                    <div class="shop-header-right">
                        <div class="shop-balance-pill">
                            <span>🪙</span>
                            <span id="shop-coins-display">500</span>
                            <span style="font-size:0.75rem;color:#C4A25D;">MC</span>
                        </div>
                        <button class="shop-close-btn" type="button" aria-label="Close shop" onclick="window.ShopEngine.closeShop()">&times;</button>
                    </div>
                </div>
                <div class="shop-tabs">
                    <button class="shop-tab-btn active" type="button" onclick="window.ShopEngine.setCategory('all', this)">🌟 All</button>
                    <button class="shop-tab-btn" type="button" onclick="window.ShopEngine.setCategory('cosmetics', this)">👑 Map Cosmetics</button>
                    <button class="shop-tab-btn" type="button" onclick="window.ShopEngine.setCategory('buffs', this)">⚡ Minigame Buffs</button>
                    <button class="shop-tab-btn" type="button" onclick="window.ShopEngine.setCategory('secrets', this)">💡 Secret Clues</button>
                    <button class="shop-tab-btn" type="button" onclick="window.ShopEngine.setCategory('vouchers', this)">🎟️ Love Vouchers</button>
                    <button class="shop-tab-btn" type="button" onclick="window.ShopEngine.setCategory('owned', this)">🎒 Owned (<span id="shop-owned-count">0/14</span>)</button>
                </div>
                <div class="shop-grid" id="shop-items-grid"></div>
            </div>
        `;

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeShop();
        });
        document.body.appendChild(modal);

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeShop();
            }
        });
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
        toggleEquip,
        setCategory,
        SHOP_ITEMS
    };

    window.openShopModal = openShop;
})();
