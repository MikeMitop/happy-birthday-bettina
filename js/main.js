(() => {
  'use strict';

  // ─── STORAGE KEY (must match all node pages) ───────────────
  const STORAGE_KEY = 'pirateUnlocked';

  // Migrate old key if needed
  const oldVal = localStorage.getItem('unlockedNode');
  if (oldVal !== null && localStorage.getItem(STORAGE_KEY) === null) {
    localStorage.setItem(STORAGE_KEY, oldVal);
  }

  // ─── CONFIG ───────────────────────────────────────────────
  const TOTAL_NODES = 20;
  const NODE_URLS = [
    'nodes/node0/index.html',  // 0
    'nodes/node1/index.html',  // 1
    'nodes/node2/index.html',  // 2
    'nodes/node3/index.html',  // 3
    'nodes/node4/index.html',  // 4
    'nodes/node5/index.html',  // 5
    'nodes/node6/index.html',  // 6
    'nodes/node7/index.html',  // 7
    'nodes/node8/index.html',  // 8
    'nodes/node9/index.html',  // 9
    'nodes/node10/index.html', // 10
    'nodes/node11/index.html', // 11
    'nodes/node12/index.html', // 12
    'nodes/node13/index.html', // 13
    'nodes/node14/index.html', // 14
    'nodes/node15/index.html', // 15
    'nodes/node16/index.html', // 16
    'nodes/node17/index.html', // 17
    'nodes/node18/index.html', // 18
    'nodes/node19/index.html', // 19
  ];

  // ─── STATE ─────────────────────────────────────────────────
  let unlockedUpTo = parseInt(localStorage.getItem(STORAGE_KEY) || '0');
  // unlockedUpTo = index of highest node the player has access to

  // ─── NEW YEAR TIME-LOCK (NODES 17, 18, 19 UNLOCK JAN 1 AT 00:00) ───
  const NEW_YEAR_NODES = new Set([17, 18, 19]);
  function getNewYearLockState() {
    const now = new Date();
    if (now.getMonth() === 11) {
      const unlockAt = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
      return { locked: true, unlockAt, msLeft: Math.max(0, unlockAt - now) };
    }
    return { locked: false, unlockAt: null, msLeft: 0 };
  }

  function isNodeTimeLocked(idx) {
    return NEW_YEAR_NODES.has(idx) && getNewYearLockState().locked;
  }

  // ─── DOM REFS ──────────────────────────────────────────────
  const introScreen  = document.getElementById('intro-screen');
  const beginBtn     = document.getElementById('begin-btn');
  const mapWorld     = document.getElementById('map-world');
  const mapContainer = document.getElementById('map-container');
  const pathProgress = document.getElementById('path-progress');
  const pathTrail    = document.getElementById('path-trail');
  const hudBar       = document.getElementById('hud-bar');
  const hudDone      = document.getElementById('hud-nodes-done');
  const hudCoins     = document.getElementById('hud-mikey-coins');
  const hudLogo      = document.querySelector('.hud-logo');
  const btnZoomIn    = document.getElementById('btn-zoom-in');
  const btnZoomOut   = document.getElementById('btn-zoom-out');
  const btnCenter    = document.getElementById('btn-center');
  const btnReset     = document.getElementById('btn-reset');
  const tooltip      = document.getElementById('node-tooltip');
  const tooltipIcon  = document.getElementById('tooltip-icon');
  const tooltipName  = document.getElementById('tooltip-name');
  const tooltipStatus= document.getElementById('tooltip-status');
  const unlockPopup  = document.getElementById('unlock-popup');
  const overlayBg    = document.getElementById('overlay-bg');
  const popupName    = document.getElementById('popup-name');
  const popupGo      = document.getElementById('popup-go');
  const popupClose   = document.getElementById('popup-close');
  const nyLockModal  = document.getElementById('ny-lock-modal');
  const nyLockKicker = document.getElementById('ny-lock-kicker');
  const nyLockTitle  = document.getElementById('ny-lock-title');
  const nyLockDesc   = document.getElementById('ny-lock-desc');
  const nyLockClose  = document.getElementById('ny-lock-close');
  const nyCdD        = document.getElementById('ny-cd-d');
  const nyCdH        = document.getElementById('ny-cd-h');
  const nyCdM        = document.getElementById('ny-cd-m');
  const nyCdS        = document.getElementById('ny-cd-s');

  // Node elements
  const nodeEls = Array.from({ length: TOTAL_NODES }, (_, i) =>
    document.getElementById(`node-${i}`)
  );

  // ─── SECOND ARC PATH ───────────────────────────────────────
  // Nodes 10→19 follow a second arc. Inject into SVG.
  const mapSvg = document.getElementById('map-svg');

  const arc2D = `M 3200 120
    C 3200 230, 3200 290, 3200 340
    C 3150 430, 3050 480, 3000 520
    C 2920 580, 2840 620, 2760 660
    C 2680 695, 2600 730, 2520 760
    C 2440 788, 2360 808, 2280 820
    C 2200 832, 2120 850, 2040 860
    C 1960 868, 1880 864, 1800 860
    C 1720 856, 1640 838, 1560 820
    C 1480 802, 1400 778, 1300 740`;

  const arc2Trail = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  arc2Trail.setAttribute('d', arc2D);
  arc2Trail.setAttribute('fill', 'none');
  arc2Trail.setAttribute('stroke', '#5c3a1e');
  arc2Trail.setAttribute('stroke-width', '5');
  arc2Trail.setAttribute('stroke-dasharray', '18 12');
  arc2Trail.setAttribute('opacity', '0.5');
  mapSvg.appendChild(arc2Trail);

  const arc2Progress = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  arc2Progress.setAttribute('id', 'path-progress-2');
  arc2Progress.setAttribute('d', arc2D);
  arc2Progress.setAttribute('fill', 'none');
  arc2Progress.setAttribute('stroke', '#e8b84b');
  arc2Progress.setAttribute('stroke-width', '6');
  arc2Progress.setAttribute('filter', 'url(#glow-path)');
  arc2Progress.style.strokeDasharray = '10000';
  arc2Progress.style.strokeDashoffset = '10000';
  arc2Progress.style.transition = 'stroke-dashoffset 2s cubic-bezier(0.4,0,0.2,1)';
  mapSvg.appendChild(arc2Progress);

  // ─── PARTICLES ─────────────────────────────────────────────
  function spawnIntroParticles() {
    const container = document.getElementById('intro-particles');
    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.className = 'intro-particle';
      const size = 3 + Math.random() * 6;
      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 100}%;
        top:${60 + Math.random() * 40}%;
        animation-duration:${3 + Math.random() * 4}s;
        animation-delay:${Math.random() * 4}s;
      `;
      container.appendChild(p);
    }
  }

  function spawnMapParticles() {
    const container = document.getElementById('map-particles');
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('div');
      p.className = 'map-particle';
      const size = 2 + Math.random() * 4;
      p.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random() * 3600}px;
        top:${300 + Math.random() * 700}px;
        animation-duration:${4 + Math.random() * 6}s;
        animation-delay:${Math.random() * 6}s;
        opacity:0;
      `;
      container.appendChild(p);
    }
  }

  // ─── COIN BURST ────────────────────────────────────────────
  function burstCoins(x, y) {
    const coins = ['🪙','✨','⭐','💫','🌟'];
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'coin-burst';
      el.textContent = coins[Math.floor(Math.random() * coins.length)];
      const angle = (i / 12) * 2 * Math.PI;
      const dist = 80 + Math.random() * 80;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      el.style.cssText = `
        left:${x}px; top:${y}px;
        --fly-to: translate(${tx}px, ${ty}px);
        animation-delay:${i * 0.04}s;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    }
  }

  // ─── SYNC MIKEYCOINS & EQUIPPED SHOP COSMETICS ON MAP HUD ──
  function syncMapCoinsAndCosmetics() {
    const raw = parseInt(localStorage.getItem('mikeyCoins') || '500', 10);
    const coins = isNaN(raw) ? 500 : raw;
    if (hudCoins) hudCoins.textContent = coins.toLocaleString();

    if (hudLogo) {
      let equipped = [];
      try { equipped = JSON.parse(localStorage.getItem('equipped_shop_items') || '[]'); } catch (_) {}
      let prefix = '☠';
      if (equipped.includes('item_crown')) prefix = '👑';
      else if (equipped.includes('item_dragon_crest')) prefix = '🐉';
      const aura = equipped.includes('item_aura') ? ' ✨' : '';
      hudLogo.textContent = `${prefix} Your adventure${aura}`;
      hudLogo.style.textShadow = equipped.includes('item_aura')
        ? '0 0 14px rgba(250, 204, 21, 0.85), 0 0 28px rgba(192, 132, 252, 0.65)'
        : '';
    }
  }
  window.syncMapCoinsAndCosmetics = syncMapCoinsAndCosmetics;
  syncMapCoinsAndCosmetics();
  window.addEventListener('pageshow', () => {
    unlockedUpTo = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10) || 0;
    syncMapCoinsAndCosmetics();
    applyNodeStates();
  });
  window.addEventListener('storage', syncMapCoinsAndCosmetics);

  // ─── UPDATE NODE STATES ────────────────────────────────────
  function applyNodeStates() {
    const nyLocked = getNewYearLockState().locked;
    nodeEls.forEach((el, i) => {
      if (!el) return;
      el.classList.remove('locked', 'active', 'completed', 'time-locked');
      if (NEW_YEAR_NODES.has(i) && nyLocked) {
        el.classList.add('locked', 'time-locked');
      } else if (i < unlockedUpTo) {
        el.classList.add('completed');
      } else if (i === unlockedUpTo) {
        el.classList.add('active');
      } else {
        el.classList.add('locked');
      }
    });
    // HUD
    const clampedDone = Math.min(TOTAL_NODES, Math.max(0, unlockedUpTo));
    const pct = Math.min(100, (clampedDone / TOTAL_NODES) * 100);
    hudBar.style.width = `${pct}%`;
    hudDone.textContent = clampedDone;
    // Extra stats
    const chestEl = document.getElementById('hud-chests');
    const scrollEl = document.getElementById('hud-scrolls');
    const rankEl = document.getElementById('hud-rank');
    if (chestEl) chestEl.textContent = clampedDone;
    if (scrollEl) scrollEl.textContent = Math.max(0, clampedDone - 1);
    if (rankEl) {
      const ranks = ['Landlubber','Deckhand','Buccaneer','Corsair','Pirate','Sea Dog','Captain','Commodore','Admiral','Pirate King'];
      rankEl.textContent = ranks[Math.min(Math.floor(clampedDone / 2), ranks.length - 1)];
    }
  }

  // ─── PATH ANIMATION ────────────────────────────────────────
  function animatePaths() {
    const arc1Length = pathProgress.getTotalLength();
    const arc2Length = arc2Progress.getTotalLength();

    // Arc 1 covers nodes 0–10
    // Arc 2 covers nodes 10–19
    let arc1Pct = 0;
    let arc2Pct = 0;

    if (unlockedUpTo <= 10) {
      arc1Pct = unlockedUpTo / 10;
      arc2Pct = 0;
    } else {
      arc1Pct = 1;
      arc2Pct = (unlockedUpTo - 10) / 9;
    }

    pathProgress.style.strokeDashoffset = arc1Length - arc1Length * arc1Pct;
    arc2Progress.style.strokeDashoffset = arc2Length - arc2Length * arc2Pct;
  }

  // ─── CENTER ON NODE ────────────────────────────────────────
  let panX = 0, panY = 0;

  // Start with a scale that fits the full map width in the viewport
  const MAP_W = 3600, MAP_H = 1200;
  let scale = Math.min(
    window.innerWidth  / MAP_W,
    window.innerHeight / MAP_H,
    0.85   // never start bigger than 85% zoom
  );
  const MIN_SCALE = Math.min(window.innerWidth / MAP_W, window.innerHeight / MAP_H) * 0.6;
  const MAX_SCALE = 1.6;

  function clampPan() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scaledW = MAP_W * scale;
    const scaledH = MAP_H * scale;
    // Allow panning only within map bounds; if map smaller than viewport, center it
    const minX = scaledW < vw ? (vw - scaledW) / 2 : vw - scaledW;
    const maxX = scaledW < vw ? (vw - scaledW) / 2 : 0;
    const minY = scaledH < vh ? (vh - scaledH) / 2 : vh - scaledH;
    const maxY = scaledH < vh ? (vh - scaledH) / 2 : 0;
    panX = Math.min(maxX, Math.max(minX, panX));
    panY = Math.min(maxY, Math.max(minY, panY));
  }

  function getNodeCoords(el) {
    return {
      x: parseInt(el.style.left) || 0,
      y: parseInt(el.style.top) || 0
    };
  }

  function centerOnNode(el, animate = true) {
    const { x, y } = getNodeCoords(el);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    panX = vw / 2 - x * scale;
    panY = vh / 2 - y * scale;
    clampPan();
    mapContainer.style.transition = animate
      ? 'transform 1s cubic-bezier(0.25,1,0.5,1)'
      : 'none';
    mapContainer.style.transform = `translate(${panX}px,${panY}px) scale(${scale})`;
  }

  // ─── DRAGGING ──────────────────────────────────────────────
  let dragging = false;
  let dragStartX, dragStartY, dragInitX, dragInitY;

  mapWorld.addEventListener('mousedown', e => {
    if (e.target.closest('.node')) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragInitX = panX;
    dragInitY = panY;
    mapContainer.style.transition = 'none';
  });

  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    panX = dragInitX + dx;
    panY = dragInitY + dy;
    clampPan();
    mapContainer.style.transform = `translate(${panX}px,${panY}px) scale(${scale})`;
  });

  window.addEventListener('mouseup', () => { dragging = false; });

  // Touch drag (ignore direct taps on nodes so mobile taps stay crisp)
  let touchDragging = false;
  let touchStartX, touchStartY, touchInitX, touchInitY;
  mapWorld.addEventListener('touchstart', e => {
    if (e.target.closest('.node') || !e.touches || !e.touches[0]) {
      touchDragging = false;
      return;
    }
    touchDragging = true;
    const t = e.touches[0];
    touchStartX = t.clientX; touchStartY = t.clientY;
    touchInitX = panX; touchInitY = panY;
    mapContainer.style.transition = 'none';
  }, { passive: true });

  mapWorld.addEventListener('touchmove', e => {
    if (!touchDragging || !e.touches || !e.touches[0]) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    panX = touchInitX + dx;
    panY = touchInitY + dy;
    clampPan();
    mapContainer.style.transform = `translate(${panX}px,${panY}px) scale(${scale})`;
  }, { passive: true });

  mapWorld.addEventListener('touchend', () => { touchDragging = false; }, { passive: true });

  function zoomByCenter(factor) {
    const oldScale = scale;
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * factor));
    if (scale === oldScale) return;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    panX = cx - (cx - panX) * (scale / oldScale);
    panY = cy - (cy - panY) * (scale / oldScale);
    clampPan();
    mapContainer.style.transition = 'transform 0.2s ease-out';
    mapContainer.style.transform = `translate(${panX}px,${panY}px) scale(${scale})`;
  }
  if (btnZoomIn) btnZoomIn.addEventListener('click', () => zoomByCenter(1.2));
  if (btnZoomOut) btnZoomOut.addEventListener('click', () => zoomByCenter(0.84));

  // ─── ZOOM ──────────────────────────────────────────────────
  mapWorld.addEventListener('wheel', e => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 0.92 : 1.08;
    const oldScale = scale;
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale * zoomFactor));
    if (scale === oldScale) return;

    // Zoom toward mouse cursor
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    panX = mouseX - (mouseX - panX) * (scale / oldScale);
    panY = mouseY - (mouseY - panY) * (scale / oldScale);
    clampPan();

    mapContainer.style.transition = 'transform 0.08s ease-out';
    mapContainer.style.transform = `translate(${panX}px,${panY}px) scale(${scale})`;
  }, { passive: false });

  // ─── TOOLTIP ───────────────────────────────────────────────
  nodeEls.forEach((el, i) => {
    if (!el) return;
    el.addEventListener('mouseenter', evt => {
      const name = el.dataset.name || `Location ${i}`;
      const stateTxt = isNodeTimeLocked(i)
        ? '🔒 Unlocks Jan 1 at 00:00'
        : el.classList.contains('completed') ? '✓ Completed'
        : el.classList.contains('active') ? '▶ Available now!'
        : '🔒 Locked';
      if (tooltipIcon) tooltipIcon.textContent = el.dataset.icon || '⚓';
      tooltipName.textContent = name;
      tooltipStatus.textContent = stateTxt;
      tooltip.style.left = evt.clientX + 'px';
      tooltip.style.top  = evt.clientY + 'px';
      tooltip.classList.remove('hidden');
    });
    el.addEventListener('mousemove', evt => {
      tooltip.style.left = evt.clientX + 'px';
      tooltip.style.top  = (evt.clientY - 10) + 'px';
    });
    el.addEventListener('mouseleave', () => {
      tooltip.classList.add('hidden');
    });
  });

  // ─── NEW YEAR COUNTDOWN MODAL ──────────────────────────────
  let nyCountdownTimer = null;
  function updateNyCountdown() {
    const st = getNewYearLockState();
    if (!st.locked) {
      if (nyCountdownTimer) { clearInterval(nyCountdownTimer); nyCountdownTimer = null; }
      applyNodeStates();
      closeNyLockModal();
      return;
    }
    const sec = Math.floor(st.msLeft / 1000);
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (nyCdD) nyCdD.textContent = String(d).padStart(2, '0');
    if (nyCdH) nyCdH.textContent = String(h).padStart(2, '0');
    if (nyCdM) nyCdM.textContent = String(m).padStart(2, '0');
    if (nyCdS) nyCdS.textContent = String(s).padStart(2, '0');
  }

  function showNyLockModal(nodeIndex, finishedXmas = false) {
    if (!nyLockModal) return;
    const el = nodeEls[nodeIndex];
    const nodeName = el ? el.dataset.name : `Node ${nodeIndex}`;
    if (finishedXmas) {
      if (nyLockKicker) nyLockKicker.textContent = 'Christmas + Birthday Chapter Complete!';
      if (nyLockTitle) nyLockTitle.textContent = 'Nodes 17–19 Unlock Jan 1 at 00:00';
      if (nyLockDesc) nyLockDesc.innerHTML = 'You finished the entire Birthday &amp; Christmas adventure! <strong>Nodes 17, 18, and 19</strong> unlock automatically on <strong>January 1 at 0:00</strong>.';
    } else {
      if (nyLockKicker) nyLockKicker.textContent = `Node ${nodeIndex} · ${nodeName}`;
      if (nyLockTitle) nyLockTitle.textContent = 'Unlocks Jan 1 at 00:00';
      if (nyLockDesc) nyLockDesc.innerHTML = 'This location (along with Nodes 17, 18 &amp; 19) is sealed until <strong>January 1 at 0:00</strong>. Come back at New Year’s midnight to open it!';
    }
    updateNyCountdown();
    if (nyCountdownTimer) clearInterval(nyCountdownTimer);
    nyCountdownTimer = setInterval(updateNyCountdown, 1000);
    overlayBg.classList.remove('hidden');
    nyLockModal.classList.remove('hidden');
  }

  function closeNyLockModal() {
    if (nyCountdownTimer) { clearInterval(nyCountdownTimer); nyCountdownTimer = null; }
    overlayBg.classList.add('hidden');
    if (nyLockModal) nyLockModal.classList.add('hidden');
  }

  if (nyLockClose) nyLockClose.addEventListener('click', closeNyLockModal);
  overlayBg.addEventListener('click', () => {
    closeNyLockModal();
    unlockPopup.classList.add('hidden');
  });

  // ─── NODE CLICK ────────────────────────────────────────────
  nodeEls.forEach((el, i) => {
    if (!el) return;
    el.addEventListener('click', e => {
      if (isNodeTimeLocked(i)) {
        e.preventDefault();
        tooltip.classList.add('hidden');
        showNyLockModal(i, false);
        return;
      }
      if (el.classList.contains('locked')) return;
      e.preventDefault();
      tooltip.classList.add('hidden');

      // Navigate to node page
      const url = NODE_URLS[i] || `nodes/node${i}/index.html`;
      window.location.href = url;
    });
  });

  // ─── UNLOCK POPUP ──────────────────────────────────────────
  let pendingUnlockIndex = -1;

  function showUnlockPopup(index) {
    if (isNodeTimeLocked(index)) {
      showNyLockModal(index, true);
      return;
    }
    const el = nodeEls[index];
    if (!el) return;
    pendingUnlockIndex = index;
    popupName.textContent = el.dataset.name || `Location ${index}`;

    // Coin burst at center screen
    burstCoins(window.innerWidth / 2, window.innerHeight / 2);

    overlayBg.classList.remove('hidden');
    unlockPopup.classList.remove('hidden');
  }

  popupGo.addEventListener('click', () => {
    overlayBg.classList.add('hidden');
    unlockPopup.classList.add('hidden');
    if (pendingUnlockIndex >= 0) {
      const url = NODE_URLS[pendingUnlockIndex] || `nodes/node${pendingUnlockIndex}/index.html`;
      window.location.href = url;
    }
  });

  popupClose.addEventListener('click', () => {
    overlayBg.classList.add('hidden');
    unlockPopup.classList.add('hidden');
  });

  // ─── LISTEN FOR UNLOCK MESSAGE FROM NODE PAGES ─────────────
  window.addEventListener('message', e => {
    if (e.data && e.data.type === 'NODE_COMPLETE') {
      const completedIndex = parseInt(e.data.index);
      if (!isNaN(completedIndex) && completedIndex === unlockedUpTo) {
        const newUnlock = completedIndex + 1;
        if (newUnlock < TOTAL_NODES) {
          unlockedUpTo = newUnlock;
          localStorage.setItem(STORAGE_KEY, String(unlockedUpTo));
          applyNodeStates();
          animatePaths();
          const nextEl = nodeEls[newUnlock];
          if (nextEl) {
            setTimeout(() => centerOnNode(nextEl), 600);
            setTimeout(() => showUnlockPopup(newUnlock), 1200);
          }
        }
      }
    }
  });

  // ─── AUTO-UNLOCK FROM URL PARAM ────────────────────────────
  // Node pages redirect back with ?completed=N
  const urlParams = new URLSearchParams(window.location.search);
  const completedParam = urlParams.get('completed');
  if (completedParam !== null) {
    const cIdx = parseInt(completedParam);
    if (!isNaN(cIdx) && cIdx >= unlockedUpTo) {
      const newUnlock = cIdx + 1;
      if (newUnlock < TOTAL_NODES) {
        unlockedUpTo = newUnlock;
        localStorage.setItem(STORAGE_KEY, String(unlockedUpTo));
      }
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }

  // ─── HUD BUTTONS ───────────────────────────────────────────
  btnCenter.addEventListener('click', () => {
    const targetIdx = Math.min(TOTAL_NODES - 1, Math.max(0, unlockedUpTo));
    const activeEl = nodeEls[targetIdx];
    if (activeEl) centerOnNode(activeEl);
  });

  btnReset.addEventListener('click', () => {
    if (!confirm('Reset all progress? This cannot be undone.')) return;
    unlockedUpTo = 0;
    localStorage.setItem(STORAGE_KEY, '0');
    localStorage.removeItem('unlockedNode');
    applyNodeStates();
    animatePaths();
    const firstEl = nodeEls[0];
    if (firstEl) centerOnNode(firstEl);
  });

  // ─── MAIN MAP MUSIC ────────────────────────────────────────
  const mapMusic = new Audio('songs/On The High Seas (Main Map Song).mp3');
  mapMusic.loop = true;
  mapMusic.volume = 0.35;

  const musicBtn = document.getElementById('btn-music');
  let musicPlaying = false;

  function toggleMusic() {
    if (musicPlaying) {
      mapMusic.pause();
      musicPlaying = false;
      if (musicBtn) musicBtn.classList.remove('active');
    } else {
      mapMusic.play().catch(() => {});
      musicPlaying = true;
      if (musicBtn) musicBtn.classList.add('active');
    }
  }

  if (musicBtn) musicBtn.addEventListener('click', toggleMusic);

  // ─── INTRO FLOW ────────────────────────────────────────────
  spawnIntroParticles();

  beginBtn.addEventListener('click', () => {
    introScreen.classList.add('hidden');
    mapWorld.classList.remove('hidden');
    spawnMapParticles();

    // Set initial transform immediately with correct scale
    mapContainer.style.transition = 'none';
    mapContainer.style.transformOrigin = '0 0';
    // Center the whole map on screen initially
    panX = (window.innerWidth - MAP_W * scale) / 2;
    panY = (window.innerHeight - MAP_H * scale) / 2;
    clampPan();
    mapContainer.style.transform = `translate(${panX}px,${panY}px) scale(${scale})`;

    // Initial state
    applyNodeStates();
    setTimeout(() => {
      // Initialize path lengths after layout
      const arc1Len = pathProgress.getTotalLength();
      pathProgress.style.strokeDasharray = arc1Len;
      pathProgress.style.strokeDashoffset = arc1Len;

      const arc2Len = arc2Progress.getTotalLength();
      arc2Progress.style.strokeDasharray = arc2Len;
      arc2Progress.style.strokeDashoffset = arc2Len;

      setTimeout(() => animatePaths(), 100);

      // Center on active node
      const activeEl = nodeEls[unlockedUpTo];
      if (activeEl) centerOnNode(activeEl);

      // Auto-play music
      mapMusic.play().then(() => {
        musicPlaying = true;
        if (musicBtn) musicBtn.classList.add('active');
      }).catch(() => {});

      // Show unlock popup if just completed
      if (completedParam !== null) {
        const newIdx = unlockedUpTo;
        if (newIdx < TOTAL_NODES) {
          setTimeout(() => showUnlockPopup(newIdx), 1400);
        }
      }
    }, 120);
  });

  // ─── INIT (skip intro if already playing) ──────────────────
  if (unlockedUpTo > 0) {
    // Show "continue" state
    beginBtn.textContent = '';
    beginBtn.innerHTML = `<span class="btn-glow"></span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3l14 9-14 9V3z"/></svg>
      Continue Adventure`;
  }

  // Auto-show map if returning from node page
  if (completedParam !== null) {
    beginBtn.click();
  }

})();
