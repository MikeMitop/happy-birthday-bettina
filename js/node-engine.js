/**
 * node-engine.js — Shared engine for all node pages.
 * Handles:
 *  - Music auto-play during game, fade-out on win
 *  - Cinematic reward reveal overlay
 *  - Coin/star rain particles
 *  - "Continue to Map" redirect with ?completed=N
 */

(function () {
  'use strict';

  /* ── Read config from data attrs on <body> ───────────────── */
  const body      = document.body;
  const SONG_SRC  = body.dataset.song  || '';
  const NODE_IDX  = parseInt(body.dataset.nodeIndex ?? '-1');
  const REWARD_EMOJI   = body.dataset.rewardEmoji   || '🏆';
  const REWARD_TITLE   = body.dataset.rewardTitle   || 'Location Cleared!';
  const REWARD_SUBTITLE= body.dataset.rewardSubtitle|| 'Keep going, adventurer.';
  const REWARD_STORY   = body.dataset.rewardStory   || '';
  const NEXT_BTN_LABEL = body.dataset.nextLabel     || 'Continue to Map →';

  /* ── Build music bar ─────────────────────────────────────── */
  let audio = null;
  let musicBar = null;
  let musicToggleBtn = null;

  if (SONG_SRC) {
    audio = new Audio(SONG_SRC);
    audio.loop = true;
    audio.volume = 0;

    musicBar = document.createElement('div');
    musicBar.className = 'node-music-bar';
    musicBar.id = 'node-music-bar';
    musicBar.innerHTML = `
      <span class="music-icon">♪</span>
      <span class="music-track-name">${body.dataset.songName || 'Adventure Theme'}</span>
      <button class="music-toggle-btn" id="music-toggle-btn">⏸ Playing</button>
    `;
    document.body.appendChild(musicBar);

    musicToggleBtn = musicBar.querySelector('#music-toggle-btn');
    musicToggleBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().catch(() => {});
        fadeAudio(audio, 0, 0.45, 800);
        musicToggleBtn.textContent = '⏸ Playing';
      } else {
        fadeAudio(audio, audio.volume, 0, 600, () => audio.pause());
        musicToggleBtn.textContent = '▶ Paused';
      }
    });

    // Auto-start music right away (requires user gesture — will catch if blocked)
    const tryPlayMusic = () => {
      if (!audio || !audio.paused) return;
      audio.play().then(() => {
        fadeAudio(audio, 0, 0.45, 1200);
        if (musicToggleBtn) musicToggleBtn.textContent = '⏸ Playing';
      }).catch(() => {
        // Autoplay blocked: show a "play" prompt
        if (musicToggleBtn) musicToggleBtn.textContent = '▶ Play Music';
      });
    };

    tryPlayMusic();

    // Ensure music plays on first user interaction if blocked initially
    const onFirstInteraction = () => {
      tryPlayMusic();
      document.removeEventListener('click', onFirstInteraction);
      document.removeEventListener('keydown', onFirstInteraction);
    };
    document.addEventListener('click', onFirstInteraction);
    document.addEventListener('keydown', onFirstInteraction);
  }

  /* ── Helpers ─────────────────────────────────────────────── */
  function fadeAudio(aud, from, to, durationMs, onDone) {
    const steps = 30;
    const interval = durationMs / steps;
    const delta = (to - from) / steps;
    let current = from;
    aud.volume = Math.max(0, Math.min(1, from));
    let i = 0;
    const t = setInterval(() => {
      i++;
      current += delta;
      aud.volume = Math.max(0, Math.min(1, current));
      if (i >= steps) {
        clearInterval(t);
        if (onDone) onDone();
      }
    }, interval);
  }

  function stopMusicDramatically() {
    if (!audio) return;
    // Add fading class for visual
    if (musicBar) musicBar.classList.add('fading');
    fadeAudio(audio, audio.volume, 0, 1200, () => {
      audio.pause();
      audio.currentTime = 0;
    });
  }

  function spawnCoinRain() {
    const coins = ['🪙','✨','⭐','💫','🌟','🏆','💎','🎉'];
    for (let i = 0; i < 22; i++) {
      const el = document.createElement('div');
      el.className = 'reward-coin';
      el.textContent = coins[Math.floor(Math.random() * coins.length)];
      const startX = 5 + Math.random() * 90; // vw %
      const duration = 1.2 + Math.random() * 1.6;
      el.style.cssText = `
        left: ${startX}vw;
        top: -3rem;
        animation-duration: ${duration}s;
        animation-delay: ${Math.random() * 0.8}s;
        font-size: ${1.2 + Math.random() * 1.4}rem;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), (duration + 1) * 1000);
    }
  }

  /* ── Build Reward Overlay ────────────────────────────────── */
  const overlay = document.createElement('div');
  overlay.id = 'reward-overlay';
  overlay.innerHTML = `
    <div class="reward-card">
      <div class="reward-rays"></div>
      <span class="reward-emoji">${REWARD_EMOJI}</span>
      <div class="reward-title">${REWARD_TITLE}</div>
      <p class="reward-subtitle">${REWARD_SUBTITLE}</p>
      ${REWARD_STORY ? `<p class="reward-story-text">"${REWARD_STORY}"</p>` : ''}
      <div class="reward-btn-row">
        <button class="reward-btn-primary" id="reward-continue-btn">${NEXT_BTN_LABEL}</button>
        <button class="reward-btn-secondary" id="reward-stay-btn">Keep Exploring Here</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Continue to map (or invoke custom page handler if registered)
  overlay.querySelector('#reward-continue-btn').addEventListener('click', (e) => {
    const stored = parseInt(localStorage.getItem('pirateUnlocked') || '0', 10);
    if (NODE_IDX >= 0 && stored <= NODE_IDX) {
      localStorage.setItem('pirateUnlocked', String(NODE_IDX + 1));
    }
    if (typeof window.onRewardContinue === 'function') {
      window.onRewardContinue(e, overlay);
      return;
    }
    const url = NODE_IDX >= 0
      ? `../../index.html?completed=${NODE_IDX}`
      : '../../index.html';
    window.location.href = url;
  });

  // Stay on page
  overlay.querySelector('#reward-stay-btn').addEventListener('click', () => {
    overlay.classList.remove('active');
    // Restore hidden game section if present
    const gameSec = document.querySelector('#game-section');
    if (gameSec) {
      gameSec.classList.remove('hidden');
      gameSec.style.opacity = '1';
    }
    // Call custom page callback if registered
    if (typeof window.onKeepExploring === 'function') {
      window.onKeepExploring();
    }
  });

  /* ── MIKEYCOINS CURRENCY SYSTEM ──────────────────────────── */
  const COIN_STORAGE_KEY = 'mikeyCoins';

  function getMikeyCoins() {
    const val = parseInt(localStorage.getItem(COIN_STORAGE_KEY) || '500', 10);
    return isNaN(val) ? 500 : Math.max(0, val);
  }

  function setMikeyCoins(amount) {
    localStorage.setItem(COIN_STORAGE_KEY, String(amount));
    updateCoinDisplays();
  }

  function addMikeyCoins(amount, sourceTitle) {
    const current = getMikeyCoins();
    const updated = current + amount;
    setMikeyCoins(updated);
    triggerToast('🪙', `+${amount} MikeyCoins!`, sourceTitle || 'Reward earned');
  }

  function spendMikeyCoins(amount) {
    const current = getMikeyCoins();
    if (current >= amount) {
      setMikeyCoins(current - amount);
      triggerToast('💸', `-${amount} MikeyCoins`, 'Item purchased / bet placed');
      return true;
    } else {
      triggerToast('❌', 'Not enough MikeyCoins!', `Need ${amount} coins.`);
      return false;
    }
  }

  function updateCoinDisplays() {
    const val = getMikeyCoins();
    document.querySelectorAll('.mikey-coins-val, #mikey-coins-count').forEach(el => {
      el.textContent = val.toLocaleString();
    });
  }

  // Inject MikeyCoins Node Header Bar
  const coinBar = document.createElement('div');
  coinBar.className = 'mikey-coins-header-bar';
  coinBar.style.cssText = `
    position: fixed;
    top: 15px;
    left: 20px;
    z-index: 99999;
    background: linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(30,27,75,0.92) 100%);
    border: 2px solid #ffd700;
    border-radius: 20px;
    padding: 6px 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 0 15px rgba(255,215,0,0.4), 0 4px 15px rgba(0,0,0,0.6);
    font-family: 'Press Start 2P', cursive;
    font-size: 0.7rem;
    color: #ffd700;
    backdrop-filter: blur(8px);
  `;
  coinBar.innerHTML = `
    <span style="font-size:1.1rem; filter:drop-shadow(0 0 5px #ffd700);">🪙</span>
    <span id="mikey-coins-count" class="mikey-coins-val">${getMikeyCoins().toLocaleString()}</span>
    <span style="font-size:0.6rem; color:#cbd5e1;">MC</span>
  `;
  document.body.appendChild(coinBar);

  /* ── ACHIEVEMENT TOAST NOTIFICATION ENGINE ──────────────── */
  const toastStyle = document.createElement('style');
  toastStyle.textContent = `
    .achievement-toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 999999;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: none;
    }
    .achievement-toast {
      background: linear-gradient(135deg, rgba(20, 10, 35, 0.95) 0%, rgba(45, 15, 60, 0.95) 100%);
      border: 2.5px solid #ffd700;
      border-radius: 14px;
      padding: 12px 18px;
      box-shadow: 0 0 30px rgba(255, 215, 0, 0.7), 0 10px 30px rgba(0,0,0,0.9);
      backdrop-filter: blur(12px);
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 290px;
      max-width: 390px;
      transform: translateX(130%);
      transition: transform 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.27), opacity 0.4s ease;
      opacity: 0;
      pointer-events: auto;
      font-family: 'Fredoka', 'Chakra Petch', sans-serif;
    }
    .achievement-toast.show {
      transform: translateX(0);
      opacity: 1;
    }
    .achievement-icon-box {
      font-size: 2.3rem;
      filter: drop-shadow(0 0 12px rgba(255,215,0,0.9));
      animation: toastIconPulse 0.9s infinite alternate ease-in-out;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    @keyframes toastIconPulse {
      0% { transform: scale(0.92); }
      100% { transform: scale(1.12); }
    }
    .achievement-toast-body {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .achievement-toast-tag {
      font-size: 0.65rem;
      font-weight: 800;
      color: #ffd700;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      text-shadow: 0 0 8px rgba(255,215,0,0.8);
    }
    .achievement-toast-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #ffffff;
    }
    .achievement-toast-desc {
      font-size: 0.75rem;
      color: #cbd5e1;
    }
  `;
  document.head.appendChild(toastStyle);

  const toastContainer = document.createElement('div');
  toastContainer.className = 'achievement-toast-container';
  document.body.appendChild(toastContainer);

  function triggerToast(icon, title, desc) {
    const toast = document.createElement('div');
    toast.className = 'achievement-toast';
    toast.innerHTML = `
      <div class="achievement-icon-box">${icon || '🏆'}</div>
      <div class="achievement-toast-body">
        <div class="achievement-toast-tag">🏆 NOTIFICATION</div>
        <div class="achievement-toast-title">${title}</div>
        <div class="achievement-toast-desc">${desc || 'Updated!'}</div>
      </div>
    `;
    toastContainer.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    spawnCoinRain();

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 500);
    }, 3800);
  }

  /* ── Public API on window ────────────────────────────────── */
  window.NodeEngine = {
    getMikeyCoins,
    addMikeyCoins,
    spendMikeyCoins,
    updateCoinDisplays,

    /**
     * Call this when the player wins their minigame.
     * Fades music, waits, awards coins, unlocks progress, then shows reward overlay.
     */
    showReward() {
      // Persist unlock immediately so refreshing during the prize flow never loses progress
      const stored = parseInt(localStorage.getItem('pirateUnlocked') || '0', 10);
      if (NODE_IDX >= 0 && stored <= NODE_IDX) {
        localStorage.setItem('pirateUnlocked', String(NODE_IDX + 1));
      }

      // Award +200 MikeyCoins for game victory
      addMikeyCoins(200, 'Game Victory Bonus!');
      stopMusicDramatically();

      // Play Royal Victory Fanfare if purchased in the MikeyCoins Shop
      try {
        const owned = JSON.parse(localStorage.getItem('purchased_shop_items') || '[]');
        if (owned.includes('item_victory_fanfare')) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) {
            const ctx = new AC();
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((freq, idx) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'triangle';
              const start = ctx.currentTime + idx * 0.12;
              osc.frequency.setValueAtTime(freq, start);
              gain.gain.setValueAtTime(0.08, start);
              gain.gain.exponentialRampToValueAtTime(0.001, start + (idx === 3 ? 0.65 : 0.24));
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(start);
              osc.stop(start + (idx === 3 ? 0.68 : 0.26));
            });
          }
        }
      } catch (_) {}

      setTimeout(() => {
        overlay.classList.add('active');
        spawnCoinRain();
        setTimeout(() => spawnCoinRain(), 600);
        setTimeout(() => spawnCoinRain(), 1300);
      }, 900);
    },

    /** Optionally hide game section (pass element or selector string) */
    hideGame(el) {
      const target = typeof el === 'string' ? document.querySelector(el) : el;
      if (target) {
        target.style.transition = 'opacity 0.4s ease';
        target.style.opacity = '0';
        setTimeout(() => target.classList.add('hidden'), 400);
      }
    },

    /** Unlock achievement with top-right Toast notification & local storage persistence */
    unlockAchievement(nodeIdx, advId, title, desc, icon) {
      const storageKey = `node${nodeIdx}_advancements`;
      const unlocked = JSON.parse(localStorage.getItem(storageKey) || '[]');

      if (!unlocked.includes(advId)) {
        unlocked.push(advId);
        localStorage.setItem(storageKey, JSON.stringify(unlocked));
        triggerToast(icon, title, desc);

        // Award +150 MikeyCoins per advancement unlock
        addMikeyCoins(150, `Advancement: ${title}`);

        // Call page re-render callback if present
        if (typeof window.renderAdvancements === 'function') {
          window.renderAdvancements();
        }
        if (typeof window.renderNode7Advancements === 'function') {
          window.renderNode7Advancements();
        }
      }
    },

    showToast: triggerToast,
    stopMusic: stopMusicDramatically,
    spawnCoins: spawnCoinRain,
  };

})();
