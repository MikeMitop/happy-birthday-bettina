/**
 * rewards-arc2.js — Bespoke UI-UX Pro Max Reward Experiences for Nodes 8–19
 * Nodes 8–10: Three distinct Lovey / Romantic Editorial keepsakes
 * Nodes 11–19: Nine distinct Christmas / Winter Luxury keepsakes
 * Automatically hooks into NodeEngine.showReward() and supports ?reward preview.
 */
(function () {
  'use strict';

  const nodeIdx = parseInt(document.body.dataset.nodeIndex ?? '-1', 10);
  if (nodeIdx < 8 || nodeIdx > 19) return;
  const isDirectNode = document.body.dataset.directArc2 === 'true';

  /* ── NEW YEAR TIME-LOCK CHECK (NODES 17, 18, 19 UNLOCK JAN 1 AT 00:00) ── */
  function getNewYearLock() {
    const now = new Date();
    if (now.getMonth() === 11) {
      const unlockAt = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
      return { locked: true, unlockAt, msLeft: Math.max(0, unlockAt - now) };
    }
    return { locked: false, unlockAt: null, msLeft: 0 };
  }

  function formatCountdownParts(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    return {
      d: String(Math.floor(sec / 86400)).padStart(2, '0'),
      h: String(Math.floor((sec % 86400) / 3600)).padStart(2, '0'),
      m: String(Math.floor((sec % 3600) / 60)).padStart(2, '0'),
      s: String(sec % 60).padStart(2, '0')
    };
  }

  /* ── Subtle Synthesized Web Audio Chimes ── */
  let sfxCtx = null;
  function playChime(freq = 660, type = 'sine', dur = 0.22, vol = 0.06, delay = 0) {
    try {
      if (!sfxCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) sfxCtx = new AC();
      }
      if (!sfxCtx) return;
      if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => { });
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, sfxCtx.currentTime + delay);
      gain.gain.setValueAtTime(vol, sfxCtx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, sfxCtx.currentTime + delay + dur);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.onended = () => {
        try { osc.disconnect(); gain.disconnect(); } catch (_) { }
      };
      osc.start(sfxCtx.currentTime + delay);
      osc.stop(sfxCtx.currentTime + delay + dur);
    } catch (_) { }
  }

  function playChord(notes, type = 'triangle', vol = 0.05) {
    notes.forEach((n, idx) => playChime(n, type, 0.35, vol, idx * 0.075));
  }

  function awardCoinsOnce(flagKey, amount, reason) {
    const storageKey = `arc2_coin_${flagKey}`;
    try {
      if (localStorage.getItem(storageKey) === '1') return false;
      localStorage.setItem(storageKey, '1');
    } catch (_) { }
    if (window.NodeEngine && typeof window.NodeEngine.addMikeyCoins === 'function') {
      window.NodeEngine.addMikeyCoins(amount, reason);
      if (window.NodeEngine.spawnCoins) window.NodeEngine.spawnCoins();
    }
    return true;
  }

  function finishNodeAndReturn() {
    const stored = parseInt(localStorage.getItem('pirateUnlocked') || '0', 10);
    if (stored <= nodeIdx) {
      localStorage.setItem('pirateUnlocked', String(nodeIdx + 1));
    }
    window.location.href = `../../index.html?completed=${nodeIdx}`;
  }

  /* ── Ambient Canvas Particle Engine (Stars / Embers / Snow / Gala Gold) ── */
  let ambientRAF = null;
  function startAmbientCanvas(canvas, mode) {
    if (!canvas) return;
    if (ambientRAF) { cancelAnimationFrame(ambientRAF); ambientRAF = null; }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const count = mode === 'stars' ? 90 : mode === 'embers' ? 36 : mode === 'gala' ? 70 : 56;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: mode === 'stars' ? 0.7 + Math.random() * 1.8 : 1.2 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * (mode === 'embers' ? 0.6 : 0.45),
        vy: mode === 'embers' ? -(0.6 + Math.random() * 1.4) : (0.45 + Math.random() * 1.15),
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        isGold: mode === 'gala' && Math.random() < 0.42
      });
    }

    let shootingStar = null;
    let lastDraw = 0;

    function frame(ts) {
      if (!document.body.contains(canvas)) {
        window.removeEventListener('resize', resize);
        ambientRAF = null;
        return;
      }
      // Throttle ambient background canvas to ~30fps to save GPU fillrate
      if (ts - lastDraw < 32) {
        ambientRAF = requestAnimationFrame(frame);
        return;
      }
      lastDraw = ts;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (mode === 'stars') {
        if (!shootingStar && Math.random() < 0.012) {
          shootingStar = {
            x: Math.random() * canvas.width * 0.7,
            y: Math.random() * canvas.height * 0.35,
            vx: 8 + Math.random() * 4,
            vy: 3 + Math.random() * 2,
            life: 1
          };
        }
        if (shootingStar) {
          ctx.save();
          const grad = ctx.createLinearGradient(
            shootingStar.x, shootingStar.y,
            shootingStar.x - shootingStar.vx * 8, shootingStar.y - shootingStar.vy * 8
          );
          grad.addColorStop(0, `rgba(242, 210, 197, ${shootingStar.life})`);
          grad.addColorStop(1, 'rgba(242, 210, 197, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - shootingStar.vx * 8, shootingStar.y - shootingStar.vy * 8);
          ctx.stroke();
          ctx.restore();
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life -= 0.025;
          if (shootingStar.life <= 0) shootingStar = null;
        }
      }

      for (const p of particles) {
        p.phase += 0.03;
        if (mode === 'stars') {
          const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(p.phase));
          ctx.fillStyle = `rgba(247, 232, 224, ${p.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === 'embers') {
          p.x += p.vx + Math.sin(p.phase) * 0.3;
          p.y += p.vy;
          if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
          ctx.fillStyle = `rgba(234, 152, 62, ${p.alpha * (0.6 + 0.4 * Math.sin(p.phase))})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Snow or Gala snow + gold dust
          p.x += p.vx + Math.sin(p.phase) * 0.35;
          p.y += p.vy;
          if (p.y > canvas.height + 10) { p.y = -10; p.x = Math.random() * canvas.width; }
          if (p.x > canvas.width + 10) p.x = -10;
          if (p.x < -10) p.x = canvas.width + 10;
          ctx.fillStyle = p.isGold
            ? `rgba(223, 189, 105, ${p.alpha})`
            : `rgba(241, 246, 249, ${p.alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ambientRAF = requestAnimationFrame(frame);
    }

    if (ambientRAF) cancelAnimationFrame(ambientRAF);
    ambientRAF = requestAnimationFrame(frame);
  }

  /* ── Shared Footer Buttons HTML ── */
  function footerButtonsHTML(primaryLabel = 'Continue to Map') {
    return `
      <div class="arc2-footer-actions">
        ${isDirectNode ? '' : '<button class="arc2-btn-secondary" id="arc2-replay-btn" type="button">Replay Challenge</button>'}
        <button class="arc2-btn-primary" id="arc2-continue-btn" type="button">
          <span>${primaryLabel}</span>
          <svg class="arc2-svg" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </button>
      </div>
    `;
  }

  /* ========================================================================
     12 BESPOKE REWARD BUILDERS (NODES 8–19)
     ======================================================================== */

  /* ── NODE 8: LOVEY #1 — PARISIAN WAX-SEALED ENVELOPES ── */
  function buildNode8(container) {
    container.classList.add('theme-node8');
    const petals = Array.from({ length: 18 }, (_, i) => {
      const left = (i * 5.7) % 100;
      const dur = 9 + (i % 6) * 1.8;
      const delay = -(i * 0.9);
      return `<div class="n8-petal" style="left:${left}vw; animation-duration:${dur}s; animation-delay:${delay}s;"></div>`;
    }).join('');

    const notes = [
      { tag: 'Envelope I', text: 'Here comes the first one, where i can fully admit i love to see ur cute smile, tbh its something also makes me feel happy because awww, i js love when u are that happy to send me a smiling pic LOL, i love those pics btw (you owe me some bc i said so)' },
      { tag: 'Envelope II', text: 'I really love all the time we spend together, even if theyre small moments because of the distance and the timezone differences, but the thing is that u usually rescue me in my most sad moments with some simple messages, which makes me feel pretty important to u' },
      { tag: 'Envelope III', text: 'Ur actually like my safe place, because it doesnt matter how far we are, i always feel you so close because all the things weve been through, and i hope that we can build more things together hehe.' },
      { tag: 'Envelope IV', text: 'omg thanks for being so patient with me because i know my personality isnt for everyone HAHAHAHi might be silly a lot of times and somehow u just dont care and bc on how silly i am u act like uhhh ok whatever kid HAHAHAH I appreciate that.' },
      { tag: 'Envelope V', text: 'I want to tell you that ill be there anytime u need me, because ur still my priority and my #1 person, as always, so dont worry about writting me anytime ill answer as soon as possible and help u with anything u want me to, even if its only to heart u :P' },
      { tag: 'Envelope VI', text: 'Thanks for everything, i love you more than anything else' }
    ];

    const romanLabels = ['I', 'II', 'III', 'IV', 'V', 'VI'];

    container.innerHTML = `
      <div class="n8-petal-layer">${petals}</div>
      <div class="arc2-inner">
        <div class="arc2-eyebrow">Node 8 Keepsake</div>
        <h1 class="arc2-title">6 little notes i wanted to tell u</h1>
        <p class="arc2-subtitle">Tap each one of them to reveal a note i made for you, Tina</p>

        <div class="n8-envelopes-grid">
          ${notes.map((n, idx) => `
            <div class="n8-envelope-card" data-idx="${idx}" role="button" tabindex="0">
              <div class="n8-envelope-body">
                <div class="n8-pocket-left"></div>
                <div class="n8-pocket-right"></div>
                <div class="n8-pocket-bottom"></div>
                <div class="n8-flap"></div>
                <div class="n8-seal-ripple"></div>
                <div class="n8-wax-seal">${romanLabels[idx]}</div>
                <div class="n8-envelope-label">Tap Seal ${romanLabels[idx]} to Open</div>
                <div class="n8-letter-sheet">
                  <div class="n8-letter-tag">${n.tag}</div>
                  <div class="n8-letter-quote">“${n.text}”</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="arc2-status-bar" id="n8-status">0 of 6 wax seals opened</div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    function spawnEnvelopeBurst(bodyEl) {
      const palette = ['#D68A98', '#C5A059', '#F3C4CB', '#8C1D35', '#E8C98A'];
      for (let i = 0; i < 16; i++) {
        const p = document.createElement('span');
        p.className = 'n8-burst-particle';
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
        const dist = 55 + Math.random() * 85;
        p.style.setProperty('--bx', `${Math.round(Math.cos(angle) * dist)}px`);
        p.style.setProperty('--by', `${Math.round(Math.sin(angle) * dist - 18)}px`);
        p.style.setProperty('--brot', `${Math.round(120 + Math.random() * 240)}deg`);
        p.style.background = palette[i % palette.length];
        bodyEl.appendChild(p);
        setTimeout(() => p.remove(), 1000);
      }
    }

    const opened = new Set();
    let bonusGiven = false;
    container.querySelectorAll('.n8-envelope-card').forEach(card => {
      card.addEventListener('click', () => {
        const idx = card.dataset.idx;
        if (opened.has(idx)) return;
        opened.add(idx);

        // Stage 1: Crack wax seal + burst rose/gold particles
        card.classList.add('opening');
        spawnEnvelopeBurst(card.querySelector('.n8-envelope-body'));
        playChime(440 + opened.size * 55, 'sine', 0.14, 0.06);

        // Stage 2 & 3: Unfold flap & pull letter out in 3D
        setTimeout(() => {
          card.classList.add('opened');
          playChime(659.25 + opened.size * 55, 'triangle', 0.28, 0.07);
        }, 120);

        const status = container.querySelector('#n8-status');
        if (opened.size === notes.length) {
          status.textContent = 'All 6 letters unfolded - +500 MikeyCoins added to your balance';
          if (!bonusGiven) {
            bonusGiven = true;
            setTimeout(() => {
              playChord([523.25, 659.25, 783.99, 1046.5, 1318.5]);
              awardCoinsOnce('n8_bonus', 500, 'Node 8: 6 Little Notes');
            }, 450);
          }
        } else {
          status.textContent = `${opened.size} of 6 wax seals opened`;
        }
      });
    });
  }

  /* ── NODE 9: LOVEY #2 — CELESTIAL REAL CONSTELLATIONS & TRUE LOVE MEANINGS ── */
  function buildNode9(container) {
    container.classList.add('theme-node9');
    const constellations = [
      {
        id: 'corona',
        short: 'Corona Borealis',
        title: 'Corona Borealis · The Northern Crown',
        trueMeaning: 'In real Greek mythology, this curved arc of seven stars is the celestial wedding crown Dionysus gave to Ariadne—placed forever in the heavens as a lasting tribute to love.',
        loveyMeaning: 'A real crown written into the stars for someone like u. If I could set a crown in the night sky for you, Bettina, it would shine just like this MUEHEHEHEHE',
        stars: [
          { x: 165, y: 120, r: 4.5, label: 'Theta' },
          { x: 215, y: 168, r: 5, label: 'Nusakan' },
          { x: 285, y: 196, r: 7.5, label: 'Alphecca' },
          { x: 355, y: 194, r: 5, label: 'Gamma' },
          { x: 418, y: 170, r: 4.5, label: 'Delta' },
          { x: 465, y: 134, r: 4.5, label: 'Epsilon' },
          { x: 492, y: 92, r: 4, label: 'Iota' }
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]
      },
      {
        id: 'lyra',
        short: 'Lyra',
        title: 'Lyra · The Celestial Harp & Vega',
        trueMeaning: 'Anchored by Vega—one of the brightest stars in the night sky—Lyra represents the harp of Orpheus, whose devotion was strong enough to cross any boundary, and in the Qixi/Tanabata legend, Vega is the Weaver star whose love endures even across the Milky Way.',
        loveyMeaning: 'A true star legend about love that stays bright even across a wide sky, just like us across every mile between us. OFC OFC OFCCCC',
        stars: [
          { x: 225, y: 82, r: 8, label: 'Vega' },
          { x: 295, y: 112, r: 5, label: 'Epsilon' },
          { x: 325, y: 145, r: 5, label: 'Zeta' },
          { x: 395, y: 132, r: 4.5, label: 'Delta' },
          { x: 438, y: 205, r: 5.5, label: 'Sulafat' },
          { x: 356, y: 218, r: 5.5, label: 'Sheliak' }
        ],
        edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]]
      },
      {
        id: 'cygnus',
        short: 'Cygnus',
        title: 'Cygnus · The Eternal Swan',
        trueMeaning: 'Gliding straight down the Milky Way, Cygnus is the constellation of the swan—a real symbol of lifelong loyalty and devotion because swans mate for life.',
        loveyMeaning: 'Just like Cygnus flies faithfully across the Milky Way, my heart stays steady and loyal to you no matter how far apart we are.',
        stars: [
          { x: 185, y: 78, r: 7.5, label: 'Deneb' },
          { x: 320, y: 148, r: 6.5, label: 'Sadr' },
          { x: 472, y: 222, r: 5.5, label: 'Albireo' },
          { x: 245, y: 226, r: 5, label: 'Gienah' },
          { x: 398, y: 72, r: 5, label: 'Fawaris' }
        ],
        edges: [[0, 1], [1, 2], [3, 1], [1, 4]]
      },
      {
        id: 'cassiopeia',
        short: 'Cassiopeia',
        title: 'Cassiopeia · The Unsetting Queen',
        trueMeaning: 'In northern skies, Cassiopeia’s unmistakable five-star “W” is circumpolar—meaning it literally never sets below the horizon, shining faithfully every single night of the year.',
        loveyMeaning: 'Just like Cassiopeia never disappears from the sky, you never leave my mind, morning, midnight, or any season.',
        stars: [
          { x: 135, y: 112, r: 6, label: 'Caph' },
          { x: 228, y: 192, r: 7, label: 'Schedar' },
          { x: 322, y: 134, r: 6.5, label: 'Gamma Cas' },
          { x: 420, y: 202, r: 6, label: 'Ruchbah' },
          { x: 505, y: 118, r: 5, label: 'Segin' }
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]]
      },
      {
        id: 'orion',
        short: 'Orion',
        title: 'Orion · The Shared Horizon',
        trueMeaning: 'Sitting directly on the celestial equator, Orion and its three famous Belt stars (Alnitak, Alnilam, Mintaka) are visible from nearly everywhere on Earth—Northern and Southern hemispheres alike.',
        loveyMeaning: 'No matter how many miles separate our cities, whenever you spot those three Belt stars in the night sky, know I can look up and see the exact same ones.',
        stars: [
          { x: 225, y: 66, r: 7.5, label: 'Betelgeuse' },
          { x: 400, y: 80, r: 6, label: 'Bellatrix' },
          { x: 282, y: 152, r: 5.5, label: 'Alnitak' },
          { x: 320, y: 146, r: 6, label: 'Alnilam' },
          { x: 358, y: 140, r: 5.5, label: 'Mintaka' },
          { x: 245, y: 235, r: 5.5, label: 'Saiph' },
          { x: 416, y: 228, r: 7.5, label: 'Rigel' }
        ],
        edges: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]]
      }
    ];

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n9-canvas"></canvas>
      <div class="arc2-inner">
        <div class="arc2-eyebrow">Node 9 Keepsake</div>
        <h1 class="arc2-title">Constellations of Us</h1>
        <p class="arc2-subtitle">Switch through five real constellations in our night sky to trace their true star patterns and read the real romantic meaning behind each one.</p>

        <div class="n9-sky-stage">
          <div class="n9-sky-viewport">
            <svg class="n9-constellation-svg" id="n9-svg" viewBox="0 0 640 270"></svg>
          </div>

          <div class="n9-selector-row" id="n9-selector-row">
            ${constellations.map((c, i) => `
              <button type="button" class="n9-const-btn ${i === 0 ? 'active' : ''}" data-cidx="${i}">${c.short}</button>
            `).join('')}
          </div>

          <div class="n9-star-card" id="n9-star-card">
            <div class="n9-star-card-title" id="n9-star-title"></div>
            <div class="n9-true-meaning" id="n9-true-meaning"></div>
            <div class="n9-lovey-meaning" id="n9-lovey-meaning"></div>
          </div>

          <div style="text-align:center;">
            <button class="n9-miss-btn" id="n9-miss-btn" type="button">Open When You Miss Me</button>
          </div>
          <div class="n9-secret-drawer" id="n9-secret-drawer">
            <div class="n9-secret-letter">
              “Whenever the distance feels heavy, remember that I am looking up at the exact same sky and thinking of you. Text me or call me anytime—I am always right here for you, Bettina.”
            </div>
          </div>
        </div>

        <div class="arc2-status-bar" id="n9-status" style="color:#E4B7A6;">1 of 5 real constellations explored</div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n9-canvas'), 'stars');
    const seen = new Set();
    let bonusGiven = false;

    function renderConstellation(idx) {
      const c = constellations[idx];
      seen.add(idx);

      const svg = container.querySelector('#n9-svg');
      // Subtle celestial coordinate rings + animated constellation lines + real named stars
      const bgRings = `
        <circle cx="320" cy="135" r="115" fill="none" stroke="rgba(228,183,166,0.08)" stroke-dasharray="4 6"/>
        <circle cx="320" cy="135" r="185" fill="none" stroke="rgba(228,183,166,0.06)"/>
        <line x1="20" y1="135" x2="620" y2="135" stroke="rgba(228,183,166,0.05)"/>
        <line x1="320" y1="10" x2="320" y2="260" stroke="rgba(228,183,166,0.05)"/>
      `;

      const linesMarkup = c.edges.map(([a, b], edgeIdx) => {
        const sA = c.stars[a];
        const sB = c.stars[b];
        return `<line class="n9-const-line" x1="${sA.x}" y1="${sA.y}" x2="${sB.x}" y2="${sB.y}" style="animation-delay:${0.12 + edgeIdx * 0.11}s"/>`;
      }).join('');

      const starsMarkup = c.stars.map((s, sIdx) => `
        <g class="n9-star-pop" style="animation-delay:${sIdx * 0.08}s">
          <circle class="n9-star-halo" cx="${s.x}" cy="${s.y}" r="${s.r * 2.6}"/>
          <circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="#FAF3EE" stroke="#E4B7A6" stroke-width="1.4"/>
          <text x="${s.x}" y="${s.y + s.r + 16}" text-anchor="middle" fill="#D5B9AE" font-family="Montserrat, sans-serif" font-size="10.5" letter-spacing="0.9">${s.label}</text>
        </g>
      `).join('');

      svg.innerHTML = bgRings + linesMarkup + starsMarkup;

      const card = container.querySelector('#n9-star-card');
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = '';

      container.querySelector('#n9-star-title').textContent = c.title;
      container.querySelector('#n9-true-meaning').innerHTML = `<strong style="color:#E8C0B0;">True Sky Meaning:</strong> ${c.trueMeaning}`;
      container.querySelector('#n9-lovey-meaning').textContent = `“${c.loveyMeaning}”`;

      container.querySelectorAll('.n9-const-btn').forEach(btn => {
        const bIdx = parseInt(btn.dataset.cidx, 10);
        btn.classList.toggle('active', bIdx === idx);
        btn.classList.toggle('seen', seen.has(bIdx));
      });

      const st = container.querySelector('#n9-status');
      if (seen.size === constellations.length) {
        st.textContent = 'All 5 real constellations charted — +500 MikeyCoins starlight bonus!';
        if (!bonusGiven) {
          bonusGiven = true;
          playChord([523.25, 659.25, 783.99, 1046.5]);
          awardCoinsOnce('n9_bonus', 500, 'Node 9: Real Constellations Explored');
        }
      } else {
        st.textContent = `${seen.size} of ${constellations.length} real constellations explored`;
      }
    }

    container.querySelectorAll('.n9-const-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.cidx, 10);
        playChime(587 + idx * 75, 'sine', 0.28, 0.06);
        renderConstellation(idx);
      });
    });

    container.querySelector('#n9-miss-btn').addEventListener('click', () => {
      const drawer = container.querySelector('#n9-secret-drawer');
      drawer.classList.toggle('open');
      playChime(523.25, 'triangle', 0.25, 0.06);
    });

    renderConstellation(0);
  }

  /* ── NODE 10: LOVEY #3 — ENCHANTED GLASS ROSE HEARTBEAT RHYTHM GAME ── */
  function buildNode10(container) {
    container.classList.add('theme-node10');

    const DIFFICULTIES = {
      easy: {
        id: 'easy',
        label: 'Gentle Waltz',
        durationSec: 95, // 1:35
        bpm: 78,
        scrollSec: 2.35,
        perfectMs: 95,
        greatMs: 175,
        goodMs: 255,
        rewardCoins: 200,
        advId: 'rose_rhythm_easy',
        advTitle: 'Gentle Waltz Clear',
        advDesc: 'Finish Gentle Waltz with 50%+ accuracy',
        advIcon: '🌹',
        patternLevel: 1
      },
      normal: {
        id: 'normal',
        label: 'Serenade',
        durationSec: 120, // 2:00
        bpm: 96,
        scrollSec: 1.9,
        perfectMs: 80,
        greatMs: 150,
        goodMs: 225,
        rewardCoins: 400,
        advId: 'rose_rhythm_normal',
        advTitle: 'Serenade Clear',
        advDesc: 'Finish Serenade with 50%+ accuracy',
        advIcon: '💓',
        patternLevel: 2
      },
      hard: {
        id: 'hard',
        label: 'Allegro',
        durationSec: 140, // 2:20
        bpm: 118,
        scrollSec: 1.5,
        perfectMs: 68,
        greatMs: 130,
        goodMs: 195,
        rewardCoins: 700,
        advId: 'rose_rhythm_hard',
        advTitle: 'Allegro Clear',
        advDesc: 'Finish Allegro with 50%+ accuracy',
        advIcon: '🔥',
        patternLevel: 3
      },
      master: {
        id: 'master',
        label: 'Devotion',
        durationSec: 165, // 2:45
        bpm: 138,
        scrollSec: 1.22,
        perfectMs: 56,
        greatMs: 110,
        goodMs: 165,
        rewardCoins: 1000,
        advId: 'rose_rhythm_master',
        advTitle: 'Devotion Master',
        advDesc: 'Finish Devotion with 50%+ accuracy',
        advIcon: '👑',
        patternLevel: 4
      }
    };

    const bloomStages = [
      {
        stage: 'Bloom I · 20%',
        text: "I love you so hard, each time we talk i feel like all my surroundings look perfectly, keep going, you are doing great my love"
      },
      {
        stage: 'Bloom II · 40%',
        text: "I hope you aren't doing this in the easiest difficulty huh, You are almost there, keep going, i'm so proud of youuu"
      },
      {
        stage: 'Bloom III · 60%',
        text: "Damn u really are doing a hard effort there hun, i knew u had good skills with ur keyboard HAHAHAH, this is how things have to be made!!!"
      },
      {
        stage: 'Bloom IV · 80%',
        text: "Woaah, there's no way u are taking this seriously huh, ur almost finishing so this is the last 20% of the song, prepare"
      },
      {
        stage: 'Full Enchanted Bloom · 100%',
        text: "Nice work bettina, i hope you enjoyed it and i really made everything of this with love, from the next one it's the christmas part so i hope you enjoy it smmm and well have fun with all the things i built there"
      }
    ];

    const fmtClock = (sec) => {
      const s = Math.max(0, Math.floor(sec));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m}:${r < 10 ? '0' : ''}${r}`;
    };

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n10-bg-canvas"></canvas>
      <div class="arc2-inner" style="max-width:940px;">
        <div class="arc2-eyebrow">Node 10 Keepsake · Heartbeat Rhythm</div>
        <h1 class="arc2-title">The Enchanted Glass Rose</h1>
        <p class="arc2-subtitle">Choose a difficulty chart and tap in rhythm (click the button or press <strong>SPACE</strong> / <strong>J</strong>) as each glowing heartbeat crosses the target ring to bloom all 5 rose layers.</p>

        <div class="n10-conservatory" id="n10-conservatory" style="max-width:920px;">
          <!-- LEFT: CRYSTAL BELL JAR WITH 5-STAGE BLOOMING SVG ROSE -->
          <div class="n10-jar-column">
            <div class="n10-bell-jar" id="n10-bell-jar">
              <div class="n10-combo-badge" id="n10-combo-badge">5x · Blooming</div>
              <div class="n10-sunburst-halo" id="n10-sunburst-halo"></div>
              <div class="n10-orbit-ring" id="n10-orbit-ring">
                <span class="n10-orbit-orb"></span>
                <span class="n10-orbit-orb"></span>
                <span class="n10-orbit-orb"></span>
                <span class="n10-orbit-orb"></span>
              </div>
              <div class="n10-rose-glow" id="n10-rose-glow"></div>
              <svg class="n10-rose-svg" id="n10-rose-svg" viewBox="0 0 220 280">
                <defs>
                  <linearGradient id="n10StemGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#3F7A54"/>
                    <stop offset="100%" stop-color="#1E422C"/>
                  </linearGradient>
                  <radialGradient id="n10PetalDeep" cx="45%" cy="35%" r="65%">
                    <stop offset="0%" stop-color="#F43F5E"/>
                    <stop offset="65%" stop-color="#9F1239"/>
                    <stop offset="100%" stop-color="#5B0920"/>
                  </radialGradient>
                  <radialGradient id="n10PetalSoft" cx="45%" cy="30%" r="65%">
                    <stop offset="0%" stop-color="#FDA4AF"/>
                    <stop offset="55%" stop-color="#E11D48"/>
                    <stop offset="100%" stop-color="#881337"/>
                  </radialGradient>
                  <radialGradient id="n10PetalBlush" cx="50%" cy="35%" r="65%">
                    <stop offset="0%" stop-color="#FFE4E6"/>
                    <stop offset="50%" stop-color="#FB7185"/>
                    <stop offset="100%" stop-color="#BE123C"/>
                  </radialGradient>
                </defs>

                <path d="M110 120 Q104 185 112 252" fill="none" stroke="url(#n10StemGrad)" stroke-width="5.5" stroke-linecap="round"/>
                <path d="M108 175 C82 162, 66 174, 72 192 C86 196, 102 188, 108 175 Z" fill="#2F6242" stroke="#538D69" stroke-width="1"/>
                <path d="M109 205 C136 190, 152 204, 146 222 C132 226, 116 218, 109 205 Z" fill="#29583B" stroke="#4D8461" stroke-width="1"/>
                <path d="M98 122 Q110 132 122 122 L110 140 Z" fill="#2F6242"/>

                <g class="n10-petal-layer hidden-stage" id="n10-layer-5">
                  <path d="M110 112 C48 118, 42 56, 86 58 C100 59, 108 82, 110 112 Z" fill="url(#n10PetalDeep)" stroke="rgba(255,228,230,0.3)" stroke-width="1"/>
                  <path d="M110 112 C172 118, 178 56, 134 58 C120 59, 112 82, 110 112 Z" fill="url(#n10PetalDeep)" stroke="rgba(255,228,230,0.3)" stroke-width="1"/>
                  <path d="M110 118 C64 140, 156 140, 110 118 Z" fill="#881337"/>
                </g>

                <g class="n10-petal-layer hidden-stage" id="n10-layer-4">
                  <path d="M110 112 C62 104, 62 48, 102 52 C110 53, 112 80, 110 112 Z" fill="url(#n10PetalSoft)" stroke="rgba(255,228,230,0.35)" stroke-width="1"/>
                  <path d="M110 112 C158 104, 158 48, 118 52 C110 53, 108 80, 110 112 Z" fill="url(#n10PetalSoft)" stroke="rgba(255,228,230,0.35)" stroke-width="1"/>
                </g>

                <g class="n10-petal-layer hidden-stage" id="n10-layer-3">
                  <path d="M110 108 C76 80, 88 36, 110 42 C132 36, 144 80, 110 108 Z" fill="url(#n10PetalBlush)" stroke="rgba(255,241,242,0.45)" stroke-width="1"/>
                </g>

                <g class="n10-petal-layer hidden-stage" id="n10-layer-2">
                  <path d="M110 114 C80 105, 82 64, 108 66 C114 67, 114 92, 110 114 Z" fill="url(#n10PetalBlush)" stroke="rgba(255,241,242,0.45)" stroke-width="1"/>
                  <path d="M110 114 C140 105, 138 64, 112 66 C106 67, 106 92, 110 114 Z" fill="url(#n10PetalSoft)" stroke="rgba(255,241,242,0.4)" stroke-width="1"/>
                </g>

                <g class="n10-petal-layer" id="n10-layer-1" style="transform:scale(0.84);">
                  <path d="M110 114 C92 104, 94 74, 110 74 C126 74, 128 104, 110 114 Z" fill="url(#n10PetalDeep)" stroke="rgba(255,228,230,0.5)" stroke-width="1.2"/>
                  <path d="M103 90 Q110 82 117 90 Q110 98 103 90 Z" fill="#FFE4E6" opacity="0.65"/>
                </g>
              </svg>
            </div>
            <div class="n10-jar-base">Forever Blooming · Tina</div>
          </div>

          <!-- RIGHT: DIFFICULTY CHART SELECTOR, RHYTHM TRACK, STATS & WHISPER CARD -->
          <div class="n10-story-column">
            <!-- Difficulty Chart Selector -->
            <div class="n10-diff-bar" id="n10-diff-bar">
              ${Object.values(DIFFICULTIES).map(d => `
                <button type="button" class="n10-diff-btn ${d.id === 'normal' ? 'active' : ''}" data-diff="${d.id}">
                  <span class="n10-diff-name">${d.label}</span>
                  <span class="n10-diff-meta">${fmtClock(d.durationSec)} · +${d.rewardCoins} MC</span>
                </button>
              `).join('')}
            </div>

            <!-- Live Rhythm Stats -->
            <div class="n10-rhythm-hud">
              <div class="n10-hud-stat">
                <div class="n10-hud-lbl">Time</div>
                <div class="n10-hud-val" id="n10-time-val">0:00 / 2:00</div>
              </div>
              <div class="n10-hud-stat">
                <div class="n10-hud-lbl">Combo</div>
                <div class="n10-hud-val" id="n10-combo-val">0x</div>
              </div>
              <div class="n10-hud-stat">
                <div class="n10-hud-lbl">Accuracy</div>
                <div class="n10-hud-val" id="n10-acc-val">100%</div>
              </div>
              <div class="n10-hud-stat">
                <div class="n10-hud-lbl">Score</div>
                <div class="n10-hud-val" id="n10-score-val">0</div>
              </div>
            </div>

            <!-- Scrolling Heartbeat Rhythm Track -->
            <div class="n10-track-box">
              <div class="n10-track-head">
                <span id="n10-chart-name">Chart: Serenade (2:00 · 96 BPM)</span>
                <span id="n10-hit-hint">Tap Heart or Press SPACE / J</span>
              </div>
              <canvas id="n10-rhythm-canvas" width="520" height="82"></canvas>
              <div class="n10-judge-pop" id="n10-judge-pop">PERFECT</div>
              <div class="n10-progress-rail"><div class="n10-progress-fill" id="n10-progress-fill"></div></div>
            </div>

            <!-- Bloom Progress Dots -->
            <div class="n10-bloom-dots" id="n10-bloom-dots">
              <span class="n10-dot"></span>
              <span class="n10-dot"></span>
              <span class="n10-dot"></span>
              <span class="n10-dot"></span>
              <span class="n10-dot"></span>
            </div>

            <!-- Whisper Note Display -->
            <div class="n10-whisper-card" id="n10-whisper-card" style="min-height:118px; padding:1.05rem 1.25rem;">
              <div class="n10-whisper-stage" id="n10-whisper-stage">Ready to Play · Serenade (2:00)</div>
              <div class="n10-whisper-text" id="n10-whisper-text" style="font-size:1.22rem;">“Press Start Heartbeat Song below—every 20% of the rhythm chart blooms a new velvet petal and unlocks a love whisper.”</div>
              <div class="n10-finale-signature" id="n10-signature">Always yours, Mikey</div>
            </div>

            <!-- Action Controls -->
            <div class="n10-controls-row">
              <button type="button" class="n10-heart-trigger" id="n10-heart-btn" style="flex:1;">
                <svg class="arc2-svg n10-heart-icon-beat" style="fill:currentColor;" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                <span id="n10-heart-btn-label">Start Heartbeat Song (2:00)</span>
              </button>
              <button type="button" class="n10-stop-btn" id="n10-reset-btn" style="display:none;">Restart</button>
            </div>
          </div>
        </div>

        <div class="n10-adv-strip" id="n10-adv-strip"></div>
        <div class="arc2-status-bar" id="n10-status" style="color:#F2B5C0;">50%+ Accuracy unlocks each difficulty’s Advancement · 75%+ Accuracy awards +200 / +400 / +700 / +1,000 MC</div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    /* ── 1. BACKGROUND FLOATING BOKEH CANVAS ── */
    const bgCanvas = container.querySelector('#n10-bg-canvas');
    const bgCtx = bgCanvas.getContext('2d');
    const resizeBg = () => { bgCanvas.width = window.innerWidth; bgCanvas.height = window.innerHeight; };
    resizeBg();
    window.addEventListener('resize', resizeBg);
    const fireflies = Array.from({ length: 48 }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      r: 1.5 + Math.random() * 4.2,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(0.2 + Math.random() * 0.5),
      phase: Math.random() * Math.PI * 2,
      rose: Math.random() < 0.65
    }));
    function drawBg() {
      if (!document.body.contains(bgCanvas)) return;
      bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
      const speedMult = combo >= 35 ? 2.6 : combo >= 22 ? 1.9 : combo >= 12 ? 1.45 : combo >= 5 ? 1.18 : 1.0;
      for (const f of fireflies) {
        f.phase += 0.025 * speedMult;
        f.x += (f.vx + Math.sin(f.phase) * 0.35) * speedMult;
        f.y += f.vy * speedMult;
        if (f.y < -20) { f.y = bgCanvas.height + 20; f.x = Math.random() * bgCanvas.width; }
        const a = Math.min(0.85, (0.14 + 0.32 * Math.abs(Math.sin(f.phase))) * (combo >= 22 ? 1.55 : 1));
        const isFeverGold = combo >= 35 && !f.rose;
        bgCtx.fillStyle = isFeverGold
          ? `rgba(253, 224, 71, ${a})`
          : f.rose ? `rgba(251, 113, 133, ${a})` : `rgba(243, 211, 189, ${a})`;
        bgCtx.beginPath();
        bgCtx.arc(f.x, f.y, f.r * (combo >= 22 ? 1.25 : 1), 0, Math.PI * 2);
        bgCtx.fill();
      }
      requestAnimationFrame(drawBg);
    }
    requestAnimationFrame(drawBg);

    /* ── 2. HEARTBEAT RHYTHM CHART GENERATOR (2-MINUTE MUSICAL PATTERNS) ── */
    // Warm romantic pentatonic chord progression in D Major / B Minor
    const MELODY_SCALE = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]; // D5, E5, F#5, A5, B5, D6
    const BASS_PROG = [146.83, 110.0, 123.47, 98.0]; // D3, A2, B2, G2

    function generateRhythmChart(diff) {
      const beatSec = 60 / diff.bpm;
      const notes = [];
      let t = 2.2; // 2.2s gentle lead-in so she sees the first heartbeat coming!
      let barIdx = 0;

      // Phrase-structured heartbeat patterns so the 2-minute song feels musical & evolving!
      const patternsByLevel = {
        1: [ // Gentle Waltz: steady calm pulses
          [0, 1, 2, 3],
          [0, 2, 3],
          [0, 1, 2],
          [0, 1.5, 3]
        ],
        2: [ // Serenade (2:00): real lub-dub heartbeat rhythm + gentle syncopation
          [0, 0.5, 2, 2.5],
          [0, 1, 2, 2.5, 3],
          [0, 0.5, 1.5, 2, 3],
          [0, 1, 1.5, 2.5, 3, 3.5]
        ],
        3: [ // Allegro (2:20): energetic doubles, offbeats & climbs
          [0, 0.5, 1, 2, 2.5, 3],
          [0, 0.5, 1.5, 2, 2.5, 3.5],
          [0, 0.5, 1, 1.5, 2, 3, 3.5],
          [0, 0.33, 0.66, 1.5, 2, 2.5, 3, 3.5]
        ],
        4: [ // Devotion (2:45): intricate cascades, rapid heartbeats & triplets
          [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
          [0, 0.33, 0.66, 1, 1.5, 2, 2.33, 2.66, 3, 3.5],
          [0, 0.5, 0.75, 1.5, 2, 2.5, 2.75, 3, 3.5],
          [0, 0.25, 0.5, 1, 1.5, 2, 2.25, 2.5, 3, 3.25, 3.5]
        ]
      };

      const bank = patternsByLevel[diff.patternLevel] || patternsByLevel[2];
      const endLimit = diff.durationSec - 2.0;

      while (t < endLimit) {
        // Choose phrase intensity by song section (Intro -> Verse -> Chorus -> Bridge -> Finale)
        const progress = t / diff.durationSec;
        let patIdx = barIdx % bank.length;
        if (progress < 0.15) patIdx = 0; // Gentle intro
        else if (progress > 0.72 && progress < 0.92) patIdx = bank.length - 1; // Climax chorus

        const barPattern = bank[patIdx];
        barPattern.forEach((beatOffset, k) => {
          const noteTime = t + beatOffset * beatSec;
          if (noteTime < endLimit) {
            const isAccent = beatOffset === 0 || beatOffset === 2;
            notes.push({
              time: noteTime,
              freq: MELODY_SCALE[(barIdx * 2 + k) % MELODY_SCALE.length],
              accent: isAccent,
              judged: false,
              result: null
            });
          }
        });

        t += 4 * beatSec;
        barIdx++;
      }
      return notes;
    }

    /* ── 3. LIVE RHYTHM ENGINE STATE & CANVAS RENDERER ── */
    const rCanvas = container.querySelector('#n10-rhythm-canvas');
    const rCtx = rCanvas.getContext('2d');
    const jarEl = container.querySelector('#n10-bell-jar');
    const roseSvgEl = container.querySelector('#n10-rose-svg');
    const comboBadgeEl = container.querySelector('#n10-combo-badge');
    const glowEl = container.querySelector('#n10-rose-glow');
    const dots = container.querySelectorAll('.n10-dot');
    const btnMain = container.querySelector('#n10-heart-btn');
    const btnLabel = container.querySelector('#n10-heart-btn-label');
    const btnReset = container.querySelector('#n10-reset-btn');
    const judgePop = container.querySelector('#n10-judge-pop');
    const progressFill = container.querySelector('#n10-progress-fill');

    let selectedDiff = DIFFICULTIES.normal;
    let chartNotes = [];
    let isPlaying = false;
    let isCompleted = false;
    let startPerfMs = 0;
    let lastMetronomeBeat = -1;
    let bloomStep = 0;
    let score = 0;
    let combo = 0;
    let maxCombo = 0;
    let hitsPerfect = 0;
    let hitsGreat = 0;
    let hitsGood = 0;
    let hitsMiss = 0;
    let targetRingFlash = 0;
    let bonusGiven = false;

    const TARGET_X = 76;

    function spawnFloatingHearts(count) {
      for (let i = 0; i < count; i++) {
        const h = document.createElement('div');
        h.className = 'n10-rising-heart';
        h.style.left = `${22 + Math.random() * 56}%`;
        h.style.setProperty('--hx', `${Math.round((Math.random() - 0.5) * 90)}px`);
        h.style.setProperty('--hrot', `${Math.round((Math.random() - 0.5) * 45)}deg`);
        h.style.animationDelay = `${i * 0.06}s`;
        h.innerHTML = `<svg width="${13 + Math.round(Math.random() * 9)}" height="${13 + Math.round(Math.random() * 9)}" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;
        jarEl.appendChild(h);
        setTimeout(() => h.remove(), 2200);
      }
    }

    function spawnPulseRing(isGold = false) {
      const ring = document.createElement('div');
      ring.className = 'n10-pulse-ring';
      if (isGold) ring.style.borderColor = 'rgba(253, 224, 71, 0.92)';
      jarEl.appendChild(ring);
      setTimeout(() => ring.remove(), 1150);
    }

    function spawnComboSparkles(count) {
      for (let i = 0; i < count; i++) {
        const sp = document.createElement('span');
        sp.className = 'n10-sparkle-dot';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 42 + Math.random() * 68;
        sp.style.setProperty('--sx', `${Math.round(Math.cos(angle) * dist)}px`);
        sp.style.setProperty('--sy', `${Math.round(Math.sin(angle) * dist - 14)}px`);
        if (i % 2 === 0) sp.style.background = '#FDA4AF';
        jarEl.appendChild(sp);
        setTimeout(() => sp.remove(), 1100);
      }
    }

    let prevComboTier = 0;
    function updateComboGrowthEffects(isHit = false) {
      // Smoothly grow the flower larger as combo climbs: 0.80 -> 1.28 scale!
      const comboScale = Math.min(1.28, 0.80 + combo * 0.012);
      if (roseSvgEl) {
        roseSvgEl.style.setProperty('--rose-scale', comboScale.toFixed(3));
        if (isHit) {
          roseSvgEl.classList.add('beat-bump');
          setTimeout(() => roseSvgEl.classList.remove('beat-bump'), 140);
        }
      }

      // Scale ambient rose glow with both bloom progress and live combo
      const glowScale = 0.55 + bloomStep * 0.16 + Math.min(0.85, combo * 0.022);
      const glowOpacity = Math.min(0.95, 0.25 + bloomStep * 0.1 + Math.min(0.45, combo * 0.013));
      glowEl.style.transform = `translate(-50%, -50%) scale(${glowScale.toFixed(2)})`;
      glowEl.style.opacity = glowOpacity.toFixed(2);

      // Determine Escalating Combo Tier (0..4)
      const tier = combo >= 35 ? 4 : combo >= 22 ? 3 : combo >= 12 ? 2 : combo >= 5 ? 1 : 0;
      jarEl.classList.toggle('combo-tier-1', tier >= 1);
      jarEl.classList.toggle('combo-tier-2', tier >= 2);
      jarEl.classList.toggle('combo-tier-3', tier >= 3);
      jarEl.classList.toggle('combo-tier-4', tier >= 4);

      if (comboBadgeEl) {
        if (tier === 0) {
          comboBadgeEl.classList.remove('visible');
        } else {
          const tierNames = ['', 'Blooming', 'Starlight', 'Radiant', 'Fever Overdrive'];
          comboBadgeEl.textContent = `${combo}x · ${tierNames[tier]}`;
          comboBadgeEl.classList.add('visible');
        }
      }

      // Celebrate crossing into a new higher combo tier!
      if (tier > prevComboTier) {
        spawnPulseRing(tier >= 3);
        setTimeout(() => spawnPulseRing(true), 160);
        spawnComboSparkles(6 + tier * 3);
        spawnFloatingHearts(3 + tier * 2);
        if (tier >= 2) {
          playChord([659.25, 880, 1174.66], 'triangle', 0.055);
        }
      }
      prevComboTier = tier;
    }

    function showJudgment(text, color) {
      judgePop.textContent = text;
      judgePop.style.color = color;
      judgePop.classList.remove('show');
      void judgePop.offsetWidth;
      judgePop.classList.add('show');
    }

    function advanceRoseBloom(targetStage) {
      while (bloomStep < targetStage && bloomStep < 5) {
        bloomStep++;
        const layerEl = container.querySelector(`#n10-layer-${bloomStep}`);
        if (layerEl) {
          layerEl.classList.remove('hidden-stage');
          layerEl.classList.add('bloomed');
          layerEl.style.transform = '';
        }
        glowEl.style.transform = `translate(-50%, -50%) scale(${0.6 + bloomStep * 0.24})`;
        glowEl.style.opacity = String(0.32 + bloomStep * 0.13);
        dots.forEach((d, i) => d.classList.toggle('lit', i < bloomStep));

        const wCard = container.querySelector('#n10-whisper-card');
        wCard.style.animation = 'none';
        void wCard.offsetWidth;
        wCard.style.animation = '';

        const stageObj = bloomStages[bloomStep - 1];
        container.querySelector('#n10-whisper-stage').textContent = stageObj.stage;
        container.querySelector('#n10-whisper-text').textContent = `“${stageObj.text}”`;
        spawnPulseRing();
        spawnFloatingHearts(6);
      }
    }

    function resetRoseVisuals() {
      bloomStep = 0;
      prevComboTier = 0;
      jarEl.classList.remove('full-bloom', 'combo-tier-1', 'combo-tier-2', 'combo-tier-3', 'combo-tier-4');
      if (comboBadgeEl) comboBadgeEl.classList.remove('visible');
      if (roseSvgEl) roseSvgEl.style.setProperty('--rose-scale', '0.80');
      container.querySelector('#n10-signature').classList.remove('visible');
      glowEl.style.transform = 'translate(-50%, -50%) scale(0.5)';
      glowEl.style.opacity = '0.25';
      dots.forEach(d => d.classList.remove('lit'));
      for (let i = 2; i <= 5; i++) {
        const l = container.querySelector(`#n10-layer-${i}`);
        if (l) { l.classList.add('hidden-stage'); l.classList.remove('bloomed'); }
      }
      const l1 = container.querySelector('#n10-layer-1');
      if (l1) { l1.classList.remove('bloomed'); l1.style.transform = 'scale(0.84)'; }
    }

    const hudTimeEl = container.querySelector('#n10-time-val');
    const hudComboEl = container.querySelector('#n10-combo-val');
    const hudAccEl = container.querySelector('#n10-acc-val');
    const hudScoreEl = container.querySelector('#n10-score-val');
    let lastHudTimeStr = '';
    let lastHudComboStr = '';
    let lastHudAccStr = '';
    let lastHudScoreStr = '';
    let lastHudPctStr = '';

    function updateRhythmHUD(elapsedSec) {
      const totalJudged = hitsPerfect + hitsGreat + hitsGood + hitsMiss;
      const weighted = hitsPerfect * 1 + hitsGreat * 0.75 + hitsGood * 0.5;
      const acc = totalJudged > 0 ? Math.round((weighted / totalJudged) * 100) : 100;

      const timeStr = `${fmtClock(elapsedSec)} / ${fmtClock(selectedDiff.durationSec)}`;
      const comboStr = `${combo}x`;
      const accStr = `${acc}%`;
      const scoreStr = score.toLocaleString();
      const pctStr = `${Math.min(100, (elapsedSec / selectedDiff.durationSec) * 100).toFixed(2)}%`;

      if (hudTimeEl && timeStr !== lastHudTimeStr) { hudTimeEl.textContent = timeStr; lastHudTimeStr = timeStr; }
      if (hudComboEl && comboStr !== lastHudComboStr) { hudComboEl.textContent = comboStr; lastHudComboStr = comboStr; }
      if (hudAccEl && accStr !== lastHudAccStr) { hudAccEl.textContent = accStr; lastHudAccStr = accStr; }
      if (hudScoreEl && scoreStr !== lastHudScoreStr) { hudScoreEl.textContent = scoreStr; lastHudScoreStr = scoreStr; }
      if (progressFill && pctStr !== lastHudPctStr) { progressFill.style.width = pctStr; lastHudPctStr = pctStr; }
      return acc;
    }

    function renderNode10AdvStrip() {
      const stripEl = container.querySelector('#n10-adv-strip');
      if (!stripEl) return;
      const unlocked = JSON.parse(localStorage.getItem('node10_advancements') || '[]');
      stripEl.innerHTML = Object.values(DIFFICULTIES).map(d => {
        const hasAdv = unlocked.includes(d.advId);
        const hasCoins = localStorage.getItem(`n10_coins_claimed_${d.id}`) === '1';
        return `
          <div class="n10-adv-pill ${hasAdv ? 'unlocked' : ''}">
            <div class="n10-adv-pill-top">
              <span>${d.advTitle}</span>
              <span>${hasAdv ? 'UNLOCKED' : '50%+'}</span>
            </div>
            <div class="n10-adv-pill-sub">
              ${hasCoins ? `+${d.rewardCoins} MC Claimed` : `75%+ Acc: +${d.rewardCoins} MC`}
            </div>
          </div>
        `;
      }).join('');
    }
    renderNode10AdvStrip();

    function finishRhythmChart() {
      isPlaying = false;
      isCompleted = true;
      advanceRoseBloom(5);
      jarEl.classList.add('full-bloom');
      container.querySelector('#n10-signature').classList.add('visible');
      container.querySelectorAll('.n10-diff-btn').forEach(b => b.disabled = false);

      const finalAcc = updateRhythmHUD(selectedDiff.durationSec);
      const rank = finalAcc >= 92 ? 'S' : finalAcc >= 80 ? 'A' : finalAcc >= 65 ? 'B' : finalAcc >= 50 ? 'C' : 'D';

      btnLabel.textContent = 'Play Again / Send Hearts';
      btnReset.style.display = 'inline-flex';

      const rewardsSummary = [];

      // 1. Unlock Difficulty Advancement if >= 50% Accuracy
      if (finalAcc >= 50) {
        const unlocked = JSON.parse(localStorage.getItem('node10_advancements') || '[]');
        const wasNew = !unlocked.includes(selectedDiff.advId);
        if (window.NodeEngine && typeof window.NodeEngine.unlockAchievement === 'function') {
          window.NodeEngine.unlockAchievement(
            10,
            selectedDiff.advId,
            `${selectedDiff.advIcon} ${selectedDiff.advTitle}`,
            selectedDiff.advDesc,
            selectedDiff.advIcon
          );
        } else if (wasNew) {
          unlocked.push(selectedDiff.advId);
          localStorage.setItem('node10_advancements', JSON.stringify(unlocked));
        }
        rewardsSummary.push(wasNew ? `Advancement Unlocked: ${selectedDiff.advTitle}` : `${selectedDiff.advTitle} Cleared`);
      } else {
        rewardsSummary.push('Reach 50%+ Accuracy for Advancement');
      }

      // 2. Award Difficulty MikeyCoins (+200 / +400 / +700 / +1000) ONLY if >= 75% Accuracy
      const coinKey = `n10_coins_claimed_${selectedDiff.id}`;
      if (finalAcc >= 75) {
        if (localStorage.getItem(coinKey) !== '1') {
          localStorage.setItem(coinKey, '1');
          awardCoinsOnce(coinKey, selectedDiff.rewardCoins, `Node 10: ${selectedDiff.label} (75%+ Acc)`);
          rewardsSummary.push(`+${selectedDiff.rewardCoins.toLocaleString()} MC Earned!`);
        } else {
          rewardsSummary.push(`+${selectedDiff.rewardCoins.toLocaleString()} MC Already Claimed`);
        }
      } else {
        rewardsSummary.push(`Reach 75%+ Accuracy for +${selectedDiff.rewardCoins.toLocaleString()} MC`);
      }

      renderNode10AdvStrip();

      container.querySelector('#n10-status').textContent =
        `${selectedDiff.label} Complete · Rank ${rank} · ${finalAcc}% Acc · Max Combo ${maxCombo}x · ${rewardsSummary.join(' · ')}`;

      spawnFloatingHearts(14);
      playChord([523.25, 659.25, 783.99, 987.77, 1046.5], 'triangle', 0.075);
    }

    function startRhythmChart() {
      resetRoseVisuals();
      chartNotes = generateRhythmChart(selectedDiff);
      isPlaying = true;
      isCompleted = false;
      startPerfMs = performance.now();
      lastMetronomeBeat = -1;
      score = 0;
      combo = 0;
      maxCombo = 0;
      hitsPerfect = 0;
      hitsGreat = 0;
      hitsGood = 0;
      hitsMiss = 0;

      container.querySelectorAll('.n10-diff-btn').forEach(b => b.disabled = true);
      btnLabel.textContent = 'TAP HEARTBEAT (SPACE)';
      btnReset.style.display = 'inline-flex';
      container.querySelector('#n10-whisper-stage').textContent = `${selectedDiff.label} · Listening to Your Heart`;
      container.querySelector('#n10-whisper-text').textContent = '“Stay with the glowing pulses—each milestone blooms a new layer of the glass rose.”';
      container.querySelector('#n10-status').textContent = `Playing ${selectedDiff.label} (${fmtClock(selectedDiff.durationSec)} · ${selectedDiff.bpm} BPM) — ${chartNotes.length} heartbeats total`;
      updateRhythmHUD(0);
    }

    function handlePlayerBeatTap() {
      if (!isPlaying) {
        if (isCompleted) {
          spawnPulseRing();
          spawnFloatingHearts(8);
          playChord([659.25, 783.99, 1046.5], 'sine', 0.055);
          return;
        }
        startRhythmChart();
        return;
      }

      const elapsedSec = (performance.now() - startPerfMs) / 1000;
      targetRingFlash = 1;

      // Find closest unjudged note within Good window
      let bestNote = null;
      let bestAbsMs = Infinity;
      for (const n of chartNotes) {
        if (n.judged) continue;
        const diffMs = Math.abs((n.time - elapsedSec) * 1000);
        if (diffMs < bestAbsMs) {
          bestAbsMs = diffMs;
          bestNote = n;
        }
        if (n.time - elapsedSec > 0.35) break;
      }

      if (bestNote && bestAbsMs <= selectedDiff.goodMs) {
        bestNote.judged = true;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        updateComboGrowthEffects(true);

        if (bestAbsMs <= selectedDiff.perfectMs) {
          bestNote.result = 'perfect';
          hitsPerfect++;
          score += 300 + combo * 10;
          showJudgment(combo >= 35 ? 'FEVER PERFECT!' : 'PERFECT', '#FDE047');
          playChime(bestNote.freq, 'triangle', 0.24, 0.075);
          spawnPulseRing(combo >= 22);
          if (combo >= 12) setTimeout(() => spawnPulseRing(true), 120);
          if (combo >= 12) spawnComboSparkles(combo >= 35 ? 10 : 5);
          spawnFloatingHearts(combo >= 35 ? 6 : combo >= 22 ? 4 : 2);
        } else if (bestAbsMs <= selectedDiff.greatMs) {
          bestNote.result = 'great';
          hitsGreat++;
          score += 200 + combo * 6;
          showJudgment('GREAT', '#FB7185');
          playChime(bestNote.freq, 'sine', 0.2, 0.06);
          if (combo >= 22) spawnComboSparkles(3);
          spawnFloatingHearts(combo >= 22 ? 3 : 1);
        } else {
          bestNote.result = 'good';
          hitsGood++;
          score += 100 + combo * 3;
          showJudgment('GOOD', '#E9B6A8');
          playChime(bestNote.freq * 0.75, 'sine', 0.16, 0.05);
        }
      } else {
        // Soft tap outside window (visual feedback without harsh penalty unless note passes)
        playChime(220, 'sine', 0.08, 0.03);
      }
      updateRhythmHUD(elapsedSec);
    }

    /* ── 4. 60FPS RHYTHM HIGHWAY & BACKING GROOVE LOOP ── */
    function renderRhythmLoop() {
      if (!document.body.contains(rCanvas)) return;
      const w = rCanvas.width;
      const h = rCanvas.height;
      const midY = h / 2;

      rCtx.clearRect(0, 0, w, h);

      // Subtle glowing rail line
      rCtx.strokeStyle = 'rgba(242, 181, 192, 0.22)';
      rCtx.lineWidth = 2;
      rCtx.beginPath();
      rCtx.moveTo(20, midY);
      rCtx.lineTo(w - 16, midY);
      rCtx.stroke();

      // Target Heartbeat Receptor Circle
      targetRingFlash *= 0.86;
      rCtx.save();
      rCtx.beginPath();
      rCtx.arc(TARGET_X, midY, 20 + targetRingFlash * 6, 0, Math.PI * 2);
      rCtx.fillStyle = `rgba(251, 113, 133, ${0.14 + targetRingFlash * 0.35})`;
      rCtx.fill();
      rCtx.lineWidth = 2.5;
      rCtx.strokeStyle = targetRingFlash > 0.25 ? '#FDE047' : '#FB7185';
      rCtx.stroke();
      rCtx.restore();

      if (isPlaying) {
        const elapsedSec = (performance.now() - startPerfMs) / 1000;
        const beatSec = 60 / selectedDiff.bpm;
        const currentBeat = Math.floor(elapsedSec / beatSec);

        // Soft warm romantic bass & pulse metronome synced to BPM
        if (currentBeat > lastMetronomeBeat && elapsedSec < selectedDiff.durationSec - 1) {
          lastMetronomeBeat = currentBeat;
          const barBeat = currentBeat % 4;
          const chordIdx = Math.floor(currentBeat / 4) % BASS_PROG.length;
          if (barBeat === 0) {
            playChime(BASS_PROG[chordIdx], 'sine', 0.55, 0.055);
          } else if (barBeat === 2) {
            playChime(BASS_PROG[chordIdx] * 1.5, 'sine', 0.32, 0.035);
          }
        }

        // Progressive 5-stage rose bloom synced to exact chart completion % (20%, 40%, 60%, 80%, 100%)
        const pct = elapsedSec / selectedDiff.durationSec;
        if (pct >= 0.80) advanceRoseBloom(4);
        else if (pct >= 0.60) advanceRoseBloom(3);
        else if (pct >= 0.40) advanceRoseBloom(2);
        else if (pct >= 0.20) advanceRoseBloom(1);

        // Draw scrolling measure beat ticks
        const pxPerSec = (w - TARGET_X - 24) / selectedDiff.scrollSec;
        const firstVisBeat = Math.max(0, Math.floor((elapsedSec - 0.2) / beatSec));
        const lastVisBeat = Math.ceil((elapsedSec + selectedDiff.scrollSec) / beatSec);
        rCtx.strokeStyle = 'rgba(242, 181, 192, 0.12)';
        rCtx.lineWidth = 1;
        for (let b = firstVisBeat; b <= lastVisBeat; b++) {
          const bx = TARGET_X + (b * beatSec - elapsedSec) * pxPerSec;
          if (bx > TARGET_X - 25 && bx < w) {
            rCtx.beginPath();
            rCtx.moveTo(bx, 12);
            rCtx.lineTo(bx, h - 12);
            rCtx.stroke();
          }
        }

        // Evaluate missed notes & draw incoming heartbeat notes
        for (const n of chartNotes) {
          const dt = n.time - elapsedSec;
          if (!n.judged && dt < -(selectedDiff.goodMs / 1000)) {
            n.judged = true;
            n.result = 'miss';
            hitsMiss++;
            combo = 0;
            updateComboGrowthEffects(false);
            showJudgment('MISS', '#94A3B8');
            updateRhythmHUD(elapsedSec);
            continue;
          }
          if (n.judged) continue;
          if (dt > selectedDiff.scrollSec + 0.15 || dt < -0.25) continue;

          const x = TARGET_X + dt * pxPerSec;
          const r = n.accent ? 13 : 10;

          rCtx.save();
          rCtx.beginPath();
          rCtx.arc(x, midY, r + 5, 0, Math.PI * 2);
          rCtx.fillStyle = n.accent ? 'rgba(253, 224, 71, 0.18)' : 'rgba(251, 113, 133, 0.2)';
          rCtx.fill();

          rCtx.beginPath();
          rCtx.arc(x, midY, r, 0, Math.PI * 2);
          rCtx.fillStyle = n.accent ? '#FDE047' : '#FB7185';
          rCtx.fill();
          rCtx.lineWidth = 2;
          rCtx.strokeStyle = '#FFF5F7';
          rCtx.stroke();
          rCtx.restore();
        }

        updateRhythmHUD(elapsedSec);

        if (elapsedSec >= selectedDiff.durationSec) {
          finishRhythmChart();
        }
      } else {
        // Idle waiting heartbeat pulse in receptor
        const idlePulse = 4 * Math.sin(performance.now() * 0.005);
        rCtx.beginPath();
        rCtx.arc(TARGET_X, midY, 10 + idlePulse * 0.4, 0, Math.PI * 2);
        rCtx.fillStyle = 'rgba(251, 113, 133, 0.55)';
        rCtx.fill();
      }

      requestAnimationFrame(renderRhythmLoop);
    }
    requestAnimationFrame(renderRhythmLoop);

    /* ── 5. EVENT BINDINGS (DIFFICULTY, BUTTON, CANVAS & SPACE/J KEYS) ── */
    container.querySelectorAll('.n10-diff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (isPlaying) return;
        selectedDiff = DIFFICULTIES[btn.dataset.diff] || DIFFICULTIES.normal;
        container.querySelectorAll('.n10-diff-btn').forEach(b => b.classList.toggle('active', b === btn));
        container.querySelector('#n10-chart-name').textContent = `Chart: ${selectedDiff.label} (${fmtClock(selectedDiff.durationSec)} · ${selectedDiff.bpm} BPM)`;
        container.querySelector('#n10-time-val').textContent = `0:00 / ${fmtClock(selectedDiff.durationSec)}`;
        container.querySelector('#n10-whisper-stage').textContent = `Ready to Play · ${selectedDiff.label} (${fmtClock(selectedDiff.durationSec)})`;
        btnLabel.textContent = `Start Heartbeat Song (${fmtClock(selectedDiff.durationSec)})`;
        playChime(587.33, 'sine', 0.14, 0.05);
      });
    });

    btnMain.addEventListener('click', handlePlayerBeatTap);
    rCanvas.addEventListener('click', handlePlayerBeatTap);

    btnReset.addEventListener('click', () => {
      isPlaying = false;
      isCompleted = false;
      resetRoseVisuals();
      container.querySelectorAll('.n10-diff-btn').forEach(b => b.disabled = false);
      btnReset.style.display = 'none';
      btnLabel.textContent = `Start Heartbeat Song (${fmtClock(selectedDiff.durationSec)})`;
      container.querySelector('#n10-whisper-stage').textContent = `Ready to Play · ${selectedDiff.label} (${fmtClock(selectedDiff.durationSec)})`;
      container.querySelector('#n10-whisper-text').textContent = '“Press Start Heartbeat Song below—choose any difficulty chart above to begin.”';
      updateRhythmHUD(0);
    });

    const onKeyBeat = (e) => {
      if (!document.body.contains(rCanvas)) {
        window.removeEventListener('keydown', onKeyBeat);
        return;
      }
      if (e.code === 'Space' || e.key === 'j' || e.key === 'J' || e.key === 'k' || e.key === 'K') {
        if (isPlaying) {
          e.preventDefault();
          handlePlayerBeatTap();
        }
      }
    };
    window.addEventListener('keydown', onKeyBeat);
  }

  /* ── NODE 11: CHRISTMAS #1 — THE MIDNIGHT CHALET ATELIER (MULTI-STATION STRATEGY) ── */
  function buildNode11(container) {
    container.classList.add('theme-node11');

    /* ── EDIT YOUR 9 CHRISTMAS GIFT PHOTOS & CAPTIONS HERE ──
       Drop photo1.jpg ... photo9.jpg inside birthday-gift/images/node11-gift/
       (or update each `src` path below to any image in birthday-gift/images/) */
    const NODE11_GIFT_MEMORIES = [
      { id: 1, src: '../../images/node11-gift/photo1.jpg', tag: 'Memory I', title: 'My Favorite Smile', caption: "I love ur smile, i feel like it's the thing i want to see every day when i get up", tilt: -2.4, pin: 'tape-crimson' },
      { id: 2, src: '../../images/node11-gift/photo2.jpg', tag: 'Memory II', title: 'Cozy Winter Hug', caption: 'i think in that pic u were a little cold, mind if i come closer and hug you so u can get warmer? :PPP', tilt: 1.8, pin: 'pin-gold' },
      { id: 3, src: '../../images/node11-gift/photo3.jpg', tag: 'Memory III', title: 'Bettisilly Moment', caption: 'WOAAA, BETTISILLY MOMENT HAHAHAHA', tilt: -1.5, pin: 'tape-pine' },
      { id: 4, src: '../../images/node11-gift/photo4.jpg', tag: 'Memory IV', title: 'My Fav Flowers', caption: 'What else can i wish in this life if i already got my fav flowers delivered?', tilt: 2.1, pin: 'tape-crimson' },
      { id: 5, src: '../../images/node11-gift/photo5.jpg', tag: 'Memory V', title: 'Betti & The Hamster', caption: "betti and it's best friend the hamster", tilt: -1.1, pin: 'pin-gold' },
      { id: 6, src: '../../images/node11-gift/photo6.jpg', tag: 'Memory VI', title: 'Jacuzzi & Pool Era', caption: 'i remember that it was a whole experience of u saying all the days "oh im in the jacuzzi or oh im in the pool"', tilt: 2.3, pin: 'tape-pine' },
      { id: 7, src: '../../images/node11-gift/photo7.jpg', tag: 'Memory VII', title: 'Bettino Appears', caption: 'BETTINO APPEARS', tilt: -2.0, pin: 'pin-gold' },
      { id: 8, src: '../../images/node11-gift/photo8.jpg', tag: 'Memory VIII', title: 'Your Eyes', caption: 'I love ur eyes, damn i miss seeing them more aften huh, i think those pics should come back fr', tilt: 1.5, pin: 'tape-crimson' },
      { id: 9, src: '../../images/node11-gift/photo9.jpg', tag: 'Memory IX', title: 'Half a Heart', caption: 'i need to fill that heart for sure someday hihi', tilt: -1.6, pin: 'tape-pine' }
    ];

    const BASES = [
      { id: 'cocoa', name: 'Dark Cocoa', short: 'Cocoa', color: '#4B2413', rim: '#6D371F', key: '1' },
      { id: 'cider', name: 'Spiced Cider', short: 'Cider', color: '#B45309', rim: '#D97706', key: '2' },
      { id: 'eggnog', name: 'Velvet Eggnog', short: 'Eggnog', color: '#E8D3A8', rim: '#F5E6C8', key: '3' },
      { id: 'mocha', name: 'Peppermint Mocha', short: 'Mocha', color: '#6E2626', rim: '#993838', key: '4' }
    ];

    const GARNISHES = [
      { id: 'mallow', name: 'Marshmallows', key: 'Q' },
      { id: 'cream', name: 'Whipped Cream', key: 'W' },
      { id: 'cane', name: 'Candy Cane', key: 'E' },
      { id: 'cinnamon', name: 'Cinnamon Stick', key: 'R' },
      { id: 'star', name: 'Gold Star Dust', key: 'T' }
    ];

    const DRINK_TITLES = [
      'Alpine Starlight', 'Fireside Velvet', 'Bettina\'s Midnight', 'Nordic Hearth Glow',
      'Christmas Eve Waltz', 'Frosted Pine Cup', 'Winter Lantern', 'Golden Bell Brew',
      'Swiss Chalet Dream', 'Snowfall Serenade', 'Candlelit Noel', 'Stargazer\'s Mug'
    ];

    const SHIFTS = [
      { num: 1, roman: 'I', name: 'Fireside Twilight', target: 3, maxActive: 2, garnishMin: 1, garnishMax: 2, allowCookie: false, vipChance: 0, spawnMs: 5600, basePatience: 36 },
      { num: 2, roman: 'II', name: 'Snowfall Rush', target: 7, maxActive: 3, garnishMin: 2, garnishMax: 2, allowCookie: true, vipChance: 0.25, spawnMs: 5000, basePatience: 34 },
      { num: 3, roman: 'III', name: 'Midnight Bell', target: 12, maxActive: 3, garnishMin: 2, garnishMax: 3, allowCookie: true, vipChance: 0.45, spawnMs: 4400, basePatience: 32 }
    ];

    const MODES = {
      cozy: {
        id: 'cozy',
        label: 'Cozy Chalet',
        coins: 650,
        scoreMult: 1.0,
        patienceMult: 1.15,
        coolRate: 3.0,
        needleSpeed: 28,
        blizzardRate: 2.0
      },
      master: {
        id: 'master',
        label: 'Grandmaster Rush',
        coins: 950,
        scoreMult: 1.5,
        patienceMult: 0.86,
        coolRate: 4.4,
        needleSpeed: 37,
        blizzardRate: 2.3
      }
    };

    const starSvg = `<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z"/></svg>`;

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n11-canvas"></canvas>
      <div class="arc2-inner" style="max-width:1000px;">
        <div class="arc2-eyebrow">Christmas Gift I · Node 11 Strategy Minigame</div>
        <h1 class="arc2-title">The Midnight Chalet Atelier</h1>
        <p class="arc2-subtitle">Run an Alpine Christmas hearth &amp; cocoa atelier across <strong>3 escalating shifts</strong>. Tend the stone fireplace, pour drinks inside the copper kettle's golden sweet spot, bake gingerbread stars, and fulfill every festive ticket before patience runs dry.</p>

        <div class="n11-atelier" id="n11-atelier">
          <!-- HUD -->
          <div class="n11-hud">
            <div class="n11-hud-card">
              <div class="n11-hud-lbl" id="n11-shift-lbl">Shift I / III · Fireside Twilight</div>
              <div class="n11-hud-val" id="n11-orders-val">0 / 12 Orders</div>
              <div class="n11-shift-progress"><div class="n11-shift-fill" id="n11-shift-fill"></div></div>
            </div>
            <div class="n11-hud-card">
              <div class="n11-hud-lbl">Atelier Score</div>
              <div class="n11-hud-val" id="n11-score-val">0</div>
            </div>
            <div class="n11-hud-card">
              <div class="n11-hud-lbl">Combo Streak</div>
              <div class="n11-hud-val" id="n11-streak-val" style="color:#FDE68A;">0x</div>
            </div>
            <div class="n11-hud-card">
              <div class="n11-hud-lbl">Perfect Brews</div>
              <div class="n11-hud-val" id="n11-perfect-val">0</div>
            </div>
            <div class="n11-hud-card">
              <div class="n11-hud-lbl">Chalet Reputation</div>
              <div class="n11-rep-stars" id="n11-rep-stars">
                <span class="n11-rep-star">${starSvg}</span>
                <span class="n11-rep-star">${starSvg}</span>
                <span class="n11-rep-star">${starSvg}</span>
              </div>
            </div>
          </div>

          <!-- Dynamic Alert / Feedback Strip -->
          <div class="n11-banner" id="n11-banner">Keep the stone hearth glowing between 45% and 85% for optimal brewing speed.</div>

          <!-- Brass Order Rail -->
          <div class="n11-rail-wrap">
            <div class="n11-brass-bar"></div>
            <div class="n11-tickets" id="n11-tickets">
              <div class="n11-ticket-empty">Awaiting Holiday Order</div>
              <div class="n11-ticket-empty">Awaiting Holiday Order</div>
              <div class="n11-ticket-empty">Awaiting Holiday Order</div>
            </div>
          </div>

          <!-- 3-Station Atelier Workbench -->
          <div class="n11-workbench">
            <!-- STATION 1: STONE HEARTH & GINGERBREAD OVEN -->
            <div class="n11-station">
              <div class="n11-station-head">
                <span class="n11-station-title">I. Hearth &amp; Oven</span>
                <span class="n11-station-sub" id="n11-temp-pct">70% Heat</span>
              </div>

              <div class="n11-hearth-box">
                <div class="n11-hearth-visual">
                  <div class="n11-flame-wrap">
                    <svg class="n11-flame-svg" id="n11-flame-svg" viewBox="0 0 64 64">
                      <defs>
                        <linearGradient id="n11FlameOut" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stop-color="#FDE047"/>
                          <stop offset="55%" stop-color="#EA580C"/>
                          <stop offset="100%" stop-color="#991B1B"/>
                        </linearGradient>
                        <linearGradient id="n11FlameIn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stop-color="#FFFBEB"/>
                          <stop offset="100%" stop-color="#F59E0B"/>
                        </linearGradient>
                      </defs>
                      <path d="M32 6 C41 18 52 27 50 42 C48 53 40 58 32 58 C24 58 16 53 14 42 C12 29 22 20 25 14 C26 19 29 21 31 18 C30 13 31 9 32 6Z" fill="url(#n11FlameOut)"/>
                      <path d="M32 24 C38 32 42 38 40 46 C39 52 36 55 32 55 C28 55 25 52 24 46 C22 39 27 32 32 24Z" fill="url(#n11FlameIn)"/>
                      <rect x="12" y="54" width="40" height="6" rx="3" fill="#5C321A"/>
                    </svg>
                  </div>
                  <div class="n11-hearth-meta">
                    <div class="n11-hearth-state" id="n11-hearth-state">Golden Embers</div>
                    <div class="n11-hearth-desc" id="n11-hearth-desc">Optimal brew speed + warmth bonus</div>
                  </div>
                </div>
                <div class="n11-heat-track">
                  <div class="n11-heat-fill" id="n11-heat-fill"></div>
                  <div class="n11-heat-sweet"></div>
                </div>
                <button type="button" class="n11-action-btn" id="n11-stoke-btn">
                  <span class="n11-hotkey">F</span> Stoke Cedar Log (+26%)
                </button>
              </div>

              <div class="n11-oven-box">
                <div class="n11-oven-row">
                  <div class="n11-oven-window" id="n11-oven-window">
                    <svg viewBox="0 0 40 40" width="28" height="28" id="n11-oven-icon" style="opacity:0.35;transition:opacity 0.2s ease;">
                      <path d="M20 4 L24.5 14.2 L35.5 15.5 L27.3 23 L29.6 34 L20 28.4 L10.4 34 L12.7 23 L4.5 15.5 L15.5 14.2 Z" fill="#D9822B" stroke="#FDE68A" stroke-width="1.6"/>
                    </svg>
                  </div>
                  <div style="flex:1;text-align:left;">
                    <div style="font-family:'Playfair Display',serif;font-size:0.88rem;font-weight:700;color:#FAF3E7;" id="n11-oven-title">Gingerbread Oven</div>
                    <div style="font-family:'Inter',sans-serif;font-size:0.66rem;color:#C2B19E;" id="n11-oven-sub">Unlocks in Shift II (or pre-bake now!)</div>
                  </div>
                </div>
                <div class="n11-oven-bar"><div class="n11-oven-fill" id="n11-oven-fill"></div></div>
                <button type="button" class="n11-action-btn" id="n11-oven-btn">
                  <span class="n11-hotkey">B</span> Bake Gingerbread Star
                </button>
              </div>
            </div>

            <!-- STATION 2: COPPER KETTLE & LIVE MUG TRAY -->
            <div class="n11-station">
              <div class="n11-station-head">
                <span class="n11-station-title">II. Copper Kettle &amp; Serving Tray</span>
                <span class="n11-quality-pill" id="n11-quality-pill">Empty Mug</span>
              </div>

              <div class="n11-tray-stage">
                <svg class="n11-mug-svg" id="n11-mug-svg" viewBox="0 0 220 130">
                  <!-- Cedar Coaster / Serving Board -->
                  <ellipse cx="110" cy="112" rx="92" ry="12" fill="#2F1B11" stroke="#A67432" stroke-width="1.5"/>
                  <ellipse cx="110" cy="110" rx="84" ry="8" fill="#3E2417"/>

                  <!-- Rising Steam (Visible when brewed) -->
                  <g id="svg-steam" opacity="0" stroke="rgba(255,248,238,0.52)" stroke-width="2.2" fill="none" stroke-linecap="round">
                    <path d="M72 42 Q66 28 74 16"/>
                    <path d="M90 38 Q97 23 88 10"/>
                    <path d="M108 42 Q103 28 110 16"/>
                  </g>

                  <!-- Candy Cane Garnish (Back/Rim Hook) -->
                  <g id="svg-cane" opacity="0">
                    <path d="M114 48 L126 18 C130 10 142 12 140 22" fill="none" stroke="#FFFDF9" stroke-width="6" stroke-linecap="round"/>
                    <path d="M114 48 L126 18 C130 10 142 12 140 22" fill="none" stroke="#DC2626" stroke-width="6" stroke-dasharray="5 5" stroke-linecap="round"/>
                  </g>

                  <!-- Cinnamon Stick Garnish -->
                  <g id="svg-cinnamon" opacity="0">
                    <rect x="44" y="18" width="8" height="38" rx="3" transform="rotate(-24 48 37)" fill="#8B4513" stroke="#D97706" stroke-width="1.2"/>
                    <line x1="47" y1="20" x2="47" y2="54" transform="rotate(-24 48 37)" stroke="#5C2D0C" stroke-width="1.5"/>
                  </g>

                  <!-- Mug Handle -->
                  <path d="M126 62 C146 62 146 92 124 92" fill="none" stroke="#991B1B" stroke-width="8" stroke-linecap="round"/>
                  <path d="M126 62 C146 62 146 92 124 92" fill="none" stroke="#E2A856" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>

                  <!-- Mug Body -->
                  <path d="M52 52 L128 52 L124 98 C123 106 116 110 108 110 L72 110 C64 110 57 106 56 98 Z" fill="#8C1A1A" stroke="#E2A856" stroke-width="2.2"/>
                  <!-- Gold Chalet Band & Snowflake Accent -->
                  <path d="M54 78 L126 78 L125 84 L55 84 Z" fill="#E2A856" opacity="0.85"/>
                  <circle cx="90" cy="95" r="3" fill="#FDE68A" opacity="0.75"/>

                  <!-- Liquid Surface -->
                  <ellipse id="svg-liquid" cx="90" cy="53" rx="35" ry="7" fill="#1C120D" stroke="#E2A856" stroke-width="1.4"/>

                  <!-- Whipped Cream Garnish -->
                  <g id="svg-cream" opacity="0">
                    <path d="M62 52 C62 42 74 37 90 37 C106 37 118 42 118 52 C108 57 72 57 62 52 Z" fill="#FFFDF9"/>
                    <path d="M72 41 C75 31 85 26 91 23 C94 30 106 33 108 42 C98 46 80 46 72 41 Z" fill="#F8F3EA"/>
                  </g>

                  <!-- Marshmallows Garnish -->
                  <g id="svg-mallow" opacity="0">
                    <rect x="65" y="45" width="13" height="10" rx="4" fill="#FFFDF9" stroke="#E7D7C1" stroke-width="1.2"/>
                    <rect x="83" y="42" width="14" height="10" rx="4" fill="#FFFDF9" stroke="#E7D7C1" stroke-width="1.2"/>
                    <rect x="100" y="45" width="13" height="10" rx="4" fill="#FFFDF9" stroke="#E7D7C1" stroke-width="1.2"/>
                  </g>

                  <!-- Gold Star Dust Garnish -->
                  <g id="svg-star" opacity="0">
                    <path d="M90 22 L92.6 28.4 L99.5 29 L94.2 33.4 L95.8 40 L90 36.4 L84.2 40 L85.8 33.4 L80.5 29 L87.4 28.4 Z" fill="#FDE047" stroke="#B45309" stroke-width="0.9"/>
                    <circle cx="71" cy="34" r="2.2" fill="#FEF08A"/>
                    <circle cx="111" cy="34" r="2.2" fill="#FEF08A"/>
                    <circle cx="102" cy="24" r="1.7" fill="#FDE047"/>
                  </g>

                  <!-- Plated Gingerbread Star Cookie on Right Side of Tray -->
                  <g id="svg-cookie" opacity="0">
                    <ellipse cx="172" cy="102" rx="22" ry="7" fill="#FAF3E7" stroke="#D4A359" stroke-width="1.2"/>
                    <path d="M172 79 L176 89 L187 90.2 L178.8 97.2 L181 107.5 L172 102 L163 107.5 L165.2 97.2 L157 90.2 L168 89 Z" fill="#C26D23" stroke="#FEF08A" stroke-width="1.5"/>
                    <circle cx="172" cy="95" r="2.2" fill="#FFFBEB"/>
                  </g>
                </svg>
                <div class="n11-tray-caption" id="n11-tray-caption">Select a base below to begin brewing</div>
              </div>

              <div class="n11-kettle-box">
                <div style="display:flex;justify-content:space-between;align-items:center;font-family:'Montserrat',sans-serif;font-size:0.6rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#D6B27C;">
                  <span id="n11-kettle-lbl">Copper Kettle Idle</span>
                  <span style="color:#FEF08A;">Golden Sweet Spot: 60–84%</span>
                </div>
                <div class="n11-kettle-meter">
                  <div class="n11-kettle-sweet"></div>
                  <div class="n11-kettle-needle" id="n11-kettle-needle"></div>
                </div>
                <div class="n11-base-grid" id="n11-base-grid">
                  ${BASES.map(b => `
                    <button type="button" class="n11-base-btn" data-base="${b.id}">
                      <span class="n11-hotkey">${b.key}</span>
                      <span class="n11-swatch" style="background:${b.color};border-color:${b.rim};"></span>
                      <span>${b.name}</span>
                    </button>
                  `).join('')}
                </div>
                <button type="button" class="n11-pour-btn" id="n11-pour-btn" disabled>
                  <span class="n11-hotkey">P</span> Pour Into Mug
                </button>
              </div>
            </div>

            <!-- STATION 3: GARNISH RACK & SERVICE -->
            <div class="n11-station">
              <div class="n11-station-head">
                <span class="n11-station-title">III. Garnish &amp; Serve</span>
                <span class="n11-station-sub" id="n11-garnish-count">0 / 3 Toppings</span>
              </div>

              <div class="n11-garnish-list" id="n11-garnish-list">
                ${GARNISHES.map(g => `
                  <button type="button" class="n11-garnish-btn" data-garnish="${g.id}" disabled>
                    <span class="n11-garnish-left">
                      <span class="n11-hotkey">${g.key}</span>
                      <span>${g.name}</span>
                    </span>
                    <span class="n11-g-mark" style="font-size:0.7rem;opacity:0.7;">+</span>
                  </button>
                `).join('')}
              </div>

              <div class="n11-serve-actions">
                <button type="button" class="n11-serve-btn" id="n11-serve-btn" disabled>
                  <span class="n11-hotkey">Space</span> Serve Matching Ticket
                </button>
                <button type="button" class="n11-dump-btn" id="n11-dump-btn">
                  <span class="n11-hotkey">X</span> Clear / Dump Tray
                </button>
              </div>
            </div>
          </div>

          <!-- Start / Victory / Failure Overlay -->
          <div class="n11-overlay" id="n11-overlay">
            <div class="n11-overlay-kicker" id="n11-ov-kicker">Alpine Christmas Atelier · 3 Shifts</div>
            <div class="n11-overlay-title" id="n11-ov-title">Master the Midnight Cocoa Bar</div>
            <div class="n11-overlay-desc" id="n11-ov-desc">Balance hearth heat, precision kettle pouring, gingerbread baking, and multi-ticket service across <strong>12 festive orders</strong>.</div>

            <div class="n11-guide-grid" id="n11-guide-grid">
              <div class="n11-guide-step">
                <div class="n11-guide-num">Step 1 · Hearth &amp; Kettle</div>
                <div class="n11-guide-txt">Pick a base (<strong>1–4</strong>), watch the needle rise, and press <strong>Pour (P)</strong> inside the bright <strong>Golden Zone</strong>. Keep the hearth warm with <strong>F</strong>!</div>
              </div>
              <div class="n11-guide-step">
                <div class="n11-guide-num">Step 2 · Garnish &amp; Bake</div>
                <div class="n11-guide-txt">Layer matching toppings (<strong>Q–T</strong>) onto your mug. When a ticket asks for <strong>Gingerbread</strong>, bake &amp; plate it with <strong>B</strong> before it burns!</div>
              </div>
              <div class="n11-guide-step">
                <div class="n11-guide-num">Step 3 · Serve &amp; Survive</div>
                <div class="n11-guide-txt">Click the matching ticket (or press <strong>Space</strong>) to serve! Watch out for <strong>VIP Royal Orders</strong> and <strong>Blizzard Gusts</strong> in Shift II &amp; III.</div>
              </div>
            </div>

            <div class="n11-summary-grid" id="n11-summary-grid" style="display:none;"></div>

            <div class="n11-mode-row" id="n11-mode-row">
              <button type="button" class="n11-mode-btn selected" data-mode="cozy">
                <div class="n11-mode-name">Cozy Chalet</div>
                <div class="n11-mode-meta">Balanced pace · Reward: +650 MC</div>
              </button>
              <button type="button" class="n11-mode-btn" data-mode="master">
                <div class="n11-mode-name">Grandmaster Rush</div>
                <div class="n11-mode-meta">Fast rush &amp; blizzards · 1.5x Score · +950 MC</div>
              </button>
            </div>

            <div class="n11-ov-btn-row">
              <button type="button" class="n11-gift-cta" id="n11-open-gift-btn" style="display:none;">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>
                Open Your Christmas Gift →
              </button>
              <button type="button" class="n11-start-btn" id="n11-start-btn">Open the Chalet Atelier</button>
            </div>
          </div>
        </div>

        <!-- NODE 11 CHRISTMAS GIFT PRIZE STAGE (UNLOCKED AFTER FINISHING ATELIER) -->
        <div class="n11-gift-stage hidden" id="n11-gift-stage">
          <!-- Warm Twinkling Fairy Lights Garland -->
          <svg class="n11-garland-svg" viewBox="0 0 880 46" preserveAspectRatio="none">
            <path d="M0 10 Q110 38 220 14 Q330 40 440 14 Q550 40 660 14 Q770 38 880 10" fill="none" stroke="rgba(226,168,86,0.45)" stroke-width="2"/>
            <g>
              <circle class="n11-bulb" cx="55"  cy="23" r="4.5" fill="#FDE047"/>
              <circle class="n11-bulb" cx="110" cy="27" r="4.5" fill="#FCA5A5"/>
              <circle class="n11-bulb" cx="165" cy="24" r="4.5" fill="#FDE68A"/>
              <circle class="n11-bulb" cx="275" cy="25" r="4.5" fill="#FDE047"/>
              <circle class="n11-bulb" cx="330" cy="28" r="4.5" fill="#86EFAC"/>
              <circle class="n11-bulb" cx="385" cy="24" r="4.5" fill="#FDE68A"/>
              <circle class="n11-bulb" cx="495" cy="25" r="4.5" fill="#FCA5A5"/>
              <circle class="n11-bulb" cx="550" cy="28" r="4.5" fill="#FDE047"/>
              <circle class="n11-bulb" cx="605" cy="24" r="4.5" fill="#FDE68A"/>
              <circle class="n11-bulb" cx="715" cy="25" r="4.5" fill="#86EFAC"/>
              <circle class="n11-bulb" cx="770" cy="27" r="4.5" fill="#FDE047"/>
              <circle class="n11-bulb" cx="825" cy="22" r="4.5" fill="#FCA5A5"/>
            </g>
          </svg>

          <!-- STEP A: INTERACTIVE WRAPPED CHRISTMAS GIFT BOX -->
          <div class="n11-wrap-scene" id="n11-wrap-scene">
            <div class="n11-overlay-kicker">Your Chalet Atelier Prize</div>
            <div class="n11-overlay-title">A Special Christmas Gift Awaits</div>
            <div class="n11-overlay-desc">You mastered all 3 shifts at the Midnight Chalet Atelier. Tap the ribboned Christmas box below to unwrap your keepsake scrapbook!</div>

            <button type="button" class="n11-gift-box-btn" id="n11-gift-box-btn" aria-label="Open Christmas Gift">
              <div class="n11-gift-halo"></div>
              <div class="n11-spark-burst" id="n11-spark-burst"></div>
              <svg class="n11-gift-svg" viewBox="0 0 220 220">
                <defs>
                  <linearGradient id="n11VelvetBody" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#B91C1C"/>
                    <stop offset="55%" stop-color="#881313"/>
                    <stop offset="100%" stop-color="#5C0D0D"/>
                  </linearGradient>
                  <linearGradient id="n11GoldRibbon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#FEF08A"/>
                    <stop offset="50%" stop-color="#D99B29"/>
                    <stop offset="100%" stop-color="#9A6315"/>
                  </linearGradient>
                </defs>
                <!-- Box Body -->
                <g class="n11-gift-body">
                  <rect x="38" y="92" width="144" height="106" rx="10" fill="url(#n11VelvetBody)" stroke="#E2A856" stroke-width="2.2"/>
                  <rect x="97" y="92" width="26" height="106" fill="url(#n11GoldRibbon)"/>
                  <rect x="38" y="134" width="144" height="18" fill="url(#n11GoldRibbon)" opacity="0.9"/>
                  <!-- Tiny gold shimmer dots on velvet -->
                  <circle cx="66" cy="116" r="2.2" fill="#FDE68A" opacity="0.65"/>
                  <circle cx="154" cy="116" r="2.2" fill="#FDE68A" opacity="0.65"/>
                  <circle cx="66" cy="172" r="2.2" fill="#FDE68A" opacity="0.65"/>
                  <circle cx="154" cy="172" r="2.2" fill="#FDE68A" opacity="0.65"/>
                </g>
                <!-- Box Lid & Satin Bow -->
                <g class="n11-gift-lid">
                  <rect x="28" y="66" width="164" height="32" rx="8" fill="#A11616" stroke="#F5D59B" stroke-width="2.2"/>
                  <rect x="97" y="66" width="26" height="32" fill="url(#n11GoldRibbon)"/>
                  <!-- Left & Right Bow Loops -->
                  <path d="M110 66 C88 30 48 34 62 60 C70 72 95 68 110 66 Z" fill="url(#n11GoldRibbon)" stroke="#FEF08A" stroke-width="1.6"/>
                  <path d="M110 66 C132 30 172 34 158 60 C150 72 125 68 110 66 Z" fill="url(#n11GoldRibbon)" stroke="#FEF08A" stroke-width="1.6"/>
                  <circle cx="110" cy="64" r="10" fill="#FDE047" stroke="#9A6315" stroke-width="2"/>
                </g>
              </svg>
            </button>

            <div class="n11-gift-tag">For Tina · Merry Christmas With All My Love</div>
            <button type="button" class="n11-gift-cta" id="n11-unwrap-btn">Untie Ribbon &amp; Open Gift</button>
          </div>

          <!-- STEP B: CUTE 9-PHOTO CHRISTMAS POLAROID SCRAPBOOK -->
          <div class="n11-scrapbook hidden" id="n11-scrapbook">
            <div class="n11-scrap-header">
              <div class="n11-scrap-script">Our Little Christmas Keepsake Box</div>
              <div class="n11-scrap-note">Tap any Polaroid below to open it full-size, read its little note, and leave a heart on your favorites.</div>
              <div class="n11-scrap-meta">
                <span class="n11-scrap-pill" id="n11-scrap-viewed">0 / ${NODE11_GIFT_MEMORIES.length} Memories Opened</span>
                <span class="n11-scrap-pill" id="n11-scrap-hearts">0 Favorites Hearted</span>
              </div>
            </div>

            <div class="n11-polaroid-grid" id="n11-polaroid-grid"></div>

            <div class="n11-scrap-footer">
              <div class="n11-scrap-closing">“No matter how many miles sit between us this December, every single moment with you is my favorite gift under the tree.”</div>
              <button type="button" class="n11-start-btn secondary-ghost" id="n11-back-atelier-btn">← Back to Chalet Atelier</button>
            </div>
          </div>
        </div>

        <!-- POLAROID LIGHTBOX MODAL -->
        <div class="n11-lightbox" id="n11-lightbox" role="dialog" aria-modal="true">
          <div class="n11-lb-card">
            <button type="button" class="n11-lb-close" id="n11-lb-close" aria-label="Close">&times;</button>
            <div class="n11-lb-media" id="n11-lb-media"></div>
            <div class="n11-lb-body">
              <div class="n11-lb-top">
                <div class="n11-lb-title" id="n11-lb-title"></div>
                <div class="n11-lb-stamp" id="n11-lb-stamp"></div>
              </div>
              <div class="n11-lb-caption" id="n11-lb-caption"></div>
            </div>
            <div class="n11-lb-controls">
              <button type="button" class="n11-lb-nav-btn" id="n11-lb-prev">← Prev</button>
              <button type="button" class="n11-lb-heart-btn" id="n11-lb-heart">♥ Heart Memory</button>
              <button type="button" class="n11-lb-nav-btn" id="n11-lb-next">Next →</button>
            </div>
          </div>
        </div>

        <div class="arc2-status-bar" id="n11-status" style="color:#E2A856;">Complete all 3 Shifts (12 orders) to unlock your Christmas Keepsake Gift + up to +950 MikeyCoins!</div>
        <div style="margin-top:0.2rem;display:none;" id="n11-reopen-wrap">
          <button type="button" class="n11-gift-cta" id="n11-reopen-gift-btn" style="padding:0.65rem 1.5rem;font-size:0.74rem;">Open Your Christmas Keepsake Gift →</button>
        </div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n11-canvas'), 'embers');

    // DOM References
    const atelierEl = container.querySelector('#n11-atelier');
    const shiftLblEl = container.querySelector('#n11-shift-lbl');
    const ordersValEl = container.querySelector('#n11-orders-val');
    const shiftFillEl = container.querySelector('#n11-shift-fill');
    const scoreValEl = container.querySelector('#n11-score-val');
    const streakValEl = container.querySelector('#n11-streak-val');
    const perfectValEl = container.querySelector('#n11-perfect-val');
    const repStarsEl = container.querySelector('#n11-rep-stars');
    const bannerEl = container.querySelector('#n11-banner');
    const ticketsEl = container.querySelector('#n11-tickets');
    const tempPctEl = container.querySelector('#n11-temp-pct');
    const flameSvg = container.querySelector('#n11-flame-svg');
    const hearthStateEl = container.querySelector('#n11-hearth-state');
    const hearthDescEl = container.querySelector('#n11-hearth-desc');
    const heatFillEl = container.querySelector('#n11-heat-fill');
    const stokeBtn = container.querySelector('#n11-stoke-btn');
    const ovenWindowEl = container.querySelector('#n11-oven-window');
    const ovenIconEl = container.querySelector('#n11-oven-icon');
    const ovenTitleEl = container.querySelector('#n11-oven-title');
    const ovenSubEl = container.querySelector('#n11-oven-sub');
    const ovenFillEl = container.querySelector('#n11-oven-fill');
    const ovenBtn = container.querySelector('#n11-oven-btn');
    const qualityPillEl = container.querySelector('#n11-quality-pill');
    const trayCaptionEl = container.querySelector('#n11-tray-caption');
    const kettleLblEl = container.querySelector('#n11-kettle-lbl');
    const kettleNeedle = container.querySelector('#n11-kettle-needle');
    const pourBtn = container.querySelector('#n11-pour-btn');
    const garnishCntEl = container.querySelector('#n11-garnish-count');
    const serveBtn = container.querySelector('#n11-serve-btn');
    const dumpBtn = container.querySelector('#n11-dump-btn');
    const overlayEl = container.querySelector('#n11-overlay');
    const ovKickerEl = container.querySelector('#n11-ov-kicker');
    const ovTitleEl = container.querySelector('#n11-ov-title');
    const ovDescEl = container.querySelector('#n11-ov-desc');
    const guideGridEl = container.querySelector('#n11-guide-grid');
    const summaryGridEl = container.querySelector('#n11-summary-grid');
    const startBtn = container.querySelector('#n11-start-btn');
    const openGiftBtn = container.querySelector('#n11-open-gift-btn');
    const reopenWrapEl = container.querySelector('#n11-reopen-wrap');
    const reopenGiftBtn = container.querySelector('#n11-reopen-gift-btn');
    const giftStageEl = container.querySelector('#n11-gift-stage');
    const wrapSceneEl = container.querySelector('#n11-wrap-scene');
    const giftBoxBtn = container.querySelector('#n11-gift-box-btn');
    const unwrapBtn = container.querySelector('#n11-unwrap-btn');
    const sparkBurstEl = container.querySelector('#n11-spark-burst');
    const scrapbookEl = container.querySelector('#n11-scrapbook');
    const polaroidGrid = container.querySelector('#n11-polaroid-grid');
    const scrapViewedEl = container.querySelector('#n11-scrap-viewed');
    const scrapHeartsEl = container.querySelector('#n11-scrap-hearts');
    const backAtelierBtn = container.querySelector('#n11-back-atelier-btn');
    const lightboxEl = container.querySelector('#n11-lightbox');
    const lbMediaEl = container.querySelector('#n11-lb-media');
    const lbTitleEl = container.querySelector('#n11-lb-title');
    const lbStampEl = container.querySelector('#n11-lb-stamp');
    const lbCaptionEl = container.querySelector('#n11-lb-caption');
    const lbCloseBtn = container.querySelector('#n11-lb-close');
    const lbPrevBtn = container.querySelector('#n11-lb-prev');
    const lbNextBtn = container.querySelector('#n11-lb-next');
    const lbHeartBtn = container.querySelector('#n11-lb-heart');
    const statusEl = container.querySelector('#n11-status');
    const baseBtns = Array.from(container.querySelectorAll('.n11-base-btn'));
    const garnishBtns = Array.from(container.querySelectorAll('.n11-garnish-btn'));
    const modeBtns = Array.from(container.querySelectorAll('.n11-mode-btn'));

    // SVG Mug layer elements
    const svgLiquid = container.querySelector('#svg-liquid');
    const svgSteam = container.querySelector('#svg-steam');
    const svgCream = container.querySelector('#svg-cream');
    const svgMallow = container.querySelector('#svg-mallow');
    const svgCane = container.querySelector('#svg-cane');
    const svgCinnamon = container.querySelector('#svg-cinnamon');
    const svgStar = container.querySelector('#svg-star');
    const svgCookie = container.querySelector('#svg-cookie');

    // Game State
    let selectedMode = 'cozy';
    let running = false;
    let rafId = null;
    let lastTs = 0;

    let shiftIdx = 0;
    let completed = 0;
    let score = 0;
    let streak = 0;
    let maxStreak = 0;
    let perfectBrews = 0;
    let reputation = 3;
    let ticketCounter = 0;
    let spawnTimerMs = 0;
    let hearthTemp = 70;
    let stokeCd = 0;

    let blizzardRemaining = 0;
    let nextBlizzardMs = 17000;
    let bannerTimeout = null;

    let kettle = { active: false, baseId: null, progress: 0 };
    let oven = { state: 'idle', timer: 0 }; // idle | baking | ready | burnt
    let tray = { baseId: null, quality: null, garnishes: [], hasCookie: false };
    let tickets = [];
    let ticketDomMap = new Map(); // cached { barEl, cardEl, color, urgent } — zero querySelector in 60fps tick!

    // Dirty-check caches so tick() never causes redundant DOM reflows or innerHTML thrashing
    let uiCache = {
      tempPct: -1,
      flameScale: '',
      hearthZone: '',
      stokeDisabled: null,
      ovenState: '',
      ovenSub: '',
      ovenBtnText: '',
      ovenBtnDisabled: null,
      kettleSweet: null,
      kettleLbl: '',
      kettleActive: null,
      kettleBaseId: null,
      trayHasBase: null
    };

    function resetUiCache() {
      Object.keys(uiCache).forEach(k => { uiCache[k] = null; });
    }

    function stopLoop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function startLoop() {
      stopLoop();
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    const totalOrdersTarget = SHIFTS[SHIFTS.length - 1].target;

    function setBanner(msg, type = '', durationMs = 0) {
      if (bannerTimeout) { clearTimeout(bannerTimeout); bannerTimeout = null; }
      bannerEl.className = 'n11-banner' + (type ? ' ' + type : '');
      bannerEl.textContent = msg;
      if (durationMs > 0) {
        bannerTimeout = setTimeout(() => {
          if (!running) return;
          if (blizzardRemaining > 0) {
            bannerEl.className = 'n11-banner blizzard';
            bannerEl.textContent = 'WINTER BLIZZARD GUST! Hearth heat is draining rapidly — stoke with [F]!';
          } else {
            bannerEl.className = 'n11-banner';
            bannerEl.textContent = `Shift ${SHIFTS[shiftIdx].roman}: ${SHIFTS[shiftIdx].name} — Craft exact recipes & pour in the Golden Zone!`;
          }
        }, durationMs);
      }
    }

    function pickRandom(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    function spawnTicket() {
      const sh = SHIFTS[shiftIdx];
      const mode = MODES[selectedMode];
      if (tickets.length >= sh.maxActive) return;
      if (completed + tickets.length >= totalOrdersTarget) return;

      const base = pickRandom(BASES);
      const isVip = Math.random() < sh.vipChance;
      const gCount = isVip
        ? Math.min(3, sh.garnishMax)
        : sh.garnishMin + Math.floor(Math.random() * (sh.garnishMax - sh.garnishMin + 1));

      const pool = [...GARNISHES];
      const chosen = [];
      for (let i = 0; i < gCount; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        chosen.push(pool.splice(idx, 1)[0].id);
      }

      const needsCookie = sh.allowCookie && (isVip || Math.random() < 0.42);
      const maxPatience = (sh.basePatience + (needsCookie ? 7 : 0) + (isVip ? 5 : 0)) * mode.patienceMult;

      ticketCounter++;
      tickets.push({
        id: ticketCounter,
        title: DRINK_TITLES[(ticketCounter - 1) % DRINK_TITLES.length],
        baseId: base.id,
        garnishes: chosen,
        needsCookie,
        isVip,
        patience: maxPatience,
        maxPatience
      });
      playChime(523.25, 'sine', 0.14, 0.045);
      renderTickets();
    }

    function doesTrayMatchTicket(t) {
      if (!tray.baseId || tray.baseId !== t.baseId) return false;
      if (t.needsCookie && !tray.hasCookie) return false;
      if (!t.needsCookie && tray.hasCookie) return false;
      if (tray.garnishes.length !== t.garnishes.length) return false;
      return t.garnishes.every(g => tray.garnishes.includes(g));
    }

    function findMatchingTicketIndex() {
      // Prioritize lowest patience among matching tickets
      let bestIdx = -1;
      let lowestRatio = 2;
      for (let i = 0; i < tickets.length; i++) {
        if (doesTrayMatchTicket(tickets[i])) {
          const ratio = tickets[i].patience / tickets[i].maxPatience;
          if (ratio < lowestRatio) {
            lowestRatio = ratio;
            bestIdx = i;
          }
        }
      }
      return bestIdx;
    }

    function renderTickets() {
      const slots = [];
      for (let i = 0; i < 3; i++) {
        const t = tickets[i];
        if (!t) {
          slots.push(`<div class="n11-ticket-empty">${i < SHIFTS[shiftIdx].maxActive ? 'Open Ticket Clip' : 'Unlocks Shift II'}</div>`);
          continue;
        }
        const baseObj = BASES.find(b => b.id === t.baseId);
        const ratio = Math.max(0, t.patience / t.maxPatience);
        const match = doesTrayMatchTicket(t);
        const urgent = ratio < 0.27 && !match;
        const baseMet = tray.baseId === t.baseId;
        const barColor = ratio > 0.5 ? '#D97706' : ratio > 0.27 ? '#EA580C' : '#DC2626';

        slots.push(`
          <div class="n11-ticket ${t.isVip ? 'vip' : ''} ${match ? 'match-ready' : ''} ${urgent ? 'urgent' : ''}" data-ticket-id="${t.id}">
            <div class="n11-ticket-head">
              <div class="n11-ticket-name">${t.title}</div>
              <div class="n11-ticket-tag">${match ? 'SERVE!' : t.isVip ? 'VIP 2x' : `#${t.id}`}</div>
            </div>
            <div class="n11-req-list">
              <span class="n11-req-pill ${baseMet ? 'met' : ''}">
                <span class="n11-swatch" style="background:${baseObj.color};"></span>
                ${baseObj.short}${baseMet ? ' ✓' : ''}
              </span>
              ${t.garnishes.map(gId => {
          const gObj = GARNISHES.find(x => x.id === gId);
          const met = tray.garnishes.includes(gId);
          return `<span class="n11-req-pill ${met ? 'met' : ''}">${gObj.name}${met ? ' ✓' : ''}</span>`;
        }).join('')}
              ${t.needsCookie ? `<span class="n11-req-pill cookie-req ${tray.hasCookie ? 'met' : ''}">+ Gingerbread${tray.hasCookie ? ' ✓' : ''}</span>` : ''}
            </div>
            <div class="n11-patience-track">
              <div class="n11-patience-bar" data-pbar="${t.id}" style="transform:scaleX(${ratio.toFixed(4)});background:${barColor};"></div>
            </div>
          </div>
        `);
      }
      ticketsEl.innerHTML = slots.join('');
      ticketDomMap.clear();
      ticketsEl.querySelectorAll('.n11-ticket').forEach(el => {
        const tid = parseInt(el.getAttribute('data-ticket-id'), 10);
        const barEl = el.querySelector(`[data-pbar="${tid}"]`);
        ticketDomMap.set(tid, {
          cardEl: el,
          barEl,
          color: barEl ? barEl.style.background : '',
          urgent: el.classList.contains('urgent')
        });
        el.addEventListener('click', () => serveTicketById(tid));
      });

      const matchIdx = findMatchingTicketIndex();
      serveBtn.disabled = !running || (!tray.baseId && !tray.hasCookie);
      serveBtn.classList.toggle('ready', matchIdx !== -1);
    }

    function updateMugVisual() {
      const baseObj = BASES.find(b => b.id === tray.baseId);
      svgLiquid.setAttribute('fill', baseObj ? baseObj.color : '#1C120D');
      svgSteam.setAttribute('opacity', baseObj ? '1' : '0');
      svgCream.setAttribute('opacity', tray.garnishes.includes('cream') ? '1' : '0');
      svgMallow.setAttribute('opacity', tray.garnishes.includes('mallow') ? '1' : '0');
      svgCane.setAttribute('opacity', tray.garnishes.includes('cane') ? '1' : '0');
      svgCinnamon.setAttribute('opacity', tray.garnishes.includes('cinnamon') ? '1' : '0');
      svgStar.setAttribute('opacity', tray.garnishes.includes('star') ? '1' : '0');
      svgCookie.setAttribute('opacity', tray.hasCookie ? '1' : '0');

      if (!baseObj) {
        qualityPillEl.className = 'n11-quality-pill';
        qualityPillEl.textContent = tray.hasCookie ? 'Cookie Plated' : 'Empty Mug';
        trayCaptionEl.textContent = tray.hasCookie ? 'Gingerbread plated — brew a drink base!' : 'Select a base below to begin brewing';
      } else {
        qualityPillEl.className = 'n11-quality-pill ' + (tray.quality || 'good');
        qualityPillEl.textContent = tray.quality === 'perfect' ? 'Perfect Brew 1.5x' : tray.quality === 'weak' ? 'Lukewarm 0.75x' : 'Warm Brew 1.0x';
        const gNames = tray.garnishes.map(id => GARNISHES.find(g => g.id === id).name);
        trayCaptionEl.textContent = baseObj.name
          + (gNames.length ? ' · ' + gNames.join(', ') : '')
          + (tray.hasCookie ? ' + Gingerbread' : '');
      }

      garnishCntEl.textContent = `${tray.garnishes.length} / 3 Toppings`;
      garnishBtns.forEach(btn => {
        const gid = btn.getAttribute('data-garnish');
        const has = tray.garnishes.includes(gid);
        btn.classList.toggle('added', has);
        btn.disabled = !running || !tray.baseId || has || tray.garnishes.length >= 3;
        btn.querySelector('.n11-g-mark').textContent = has ? '✓' : '+';
      });

      renderTickets();
    }

    function updateHud() {
      const sh = SHIFTS[shiftIdx];
      shiftLblEl.textContent = `Shift ${sh.roman} / III · ${sh.name}`;
      ordersValEl.textContent = `${completed} / ${totalOrdersTarget} Orders`;
      shiftFillEl.style.width = `${Math.min(100, (completed / totalOrdersTarget) * 100)}%`;
      scoreValEl.textContent = score.toLocaleString();
      streakValEl.textContent = `${streak}x`;
      perfectValEl.textContent = String(perfectBrews);

      const stars = repStarsEl.querySelectorAll('.n11-rep-star');
      stars.forEach((s, idx) => s.classList.toggle('lost', idx >= reputation));
    }

    function updateHearthUI() {
      const clamped = Math.max(0, Math.min(100, hearthTemp));
      heatFillEl.style.transform = `scaleX(${(clamped / 100).toFixed(4)})`;

      const pctInt = Math.round(clamped);
      if (uiCache.tempPct !== pctInt) {
        uiCache.tempPct = pctInt;
        tempPctEl.textContent = `${pctInt}% Heat`;
        const sc = (0.48 + (pctInt / 100) * 0.72).toFixed(2);
        if (uiCache.flameScale !== sc) {
          uiCache.flameScale = sc;
          flameSvg.style.transform = `scale(${sc})`;
        }
      }

      const zone = hearthTemp < 35 ? 'cold' : hearthTemp > 88 ? 'blaze' : 'gold';
      if (uiCache.hearthZone !== zone) {
        uiCache.hearthZone = zone;
        if (zone === 'cold') {
          hearthStateEl.textContent = 'Dying Embers';
          hearthStateEl.style.color = '#93C5FD';
          hearthDescEl.textContent = 'Frost slows kettle by 45%!';
          atelierEl.classList.add('cold-warning');
        } else if (zone === 'blaze') {
          hearthStateEl.textContent = 'Roaring Blaze';
          hearthStateEl.style.color = '#FCA5A5';
          hearthDescEl.textContent = 'Kettle heats 45% faster — watch scorch!';
          atelierEl.classList.remove('cold-warning');
        } else {
          hearthStateEl.textContent = 'Golden Embers';
          hearthStateEl.style.color = '#FDE68A';
          hearthDescEl.textContent = 'Optimal brew speed + warmth bonus';
          atelierEl.classList.remove('cold-warning');
        }
      }

      const stokeDis = !running || stokeCd > 0;
      if (uiCache.stokeDisabled !== stokeDis) {
        uiCache.stokeDisabled = stokeDis;
        stokeBtn.disabled = stokeDis;
      }
    }

    function updateOvenUI() {
      const stateKey = `${oven.state}:${tray.hasCookie ? 1 : 0}:${running ? 1 : 0}`;
      let ratio = 0;
      let subTxt = '';

      if (oven.state === 'idle') {
        ratio = 0;
        subTxt = tray.hasCookie ? 'Cookie already plated on tray' : 'Ready to bake a fresh star cookie';
      } else if (oven.state === 'baking') {
        ratio = Math.min(1, oven.timer / 3.5);
        subTxt = `Golden in ${Math.max(0, 3.5 - oven.timer).toFixed(1)}s`;
      } else if (oven.state === 'ready') {
        const left = Math.max(0, 5.5 - oven.timer);
        ratio = left / 5.5;
        subTxt = `Plate within ${left.toFixed(1)}s before burning!`;
      } else {
        ratio = 1;
        subTxt = 'Clear the ash to bake another';
      }

      ovenFillEl.style.transform = `scaleX(${ratio.toFixed(4)})`;

      if (uiCache.ovenSub !== subTxt) {
        uiCache.ovenSub = subTxt;
        ovenSubEl.textContent = subTxt;
      }

      // Only touch className, button innerHTML, and disabled when state actually transitions (NEVER 60x/sec!)
      if (uiCache.ovenState !== stateKey) {
        uiCache.ovenState = stateKey;
        ovenWindowEl.className = 'n11-oven-window' + (oven.state !== 'idle' ? ' ' + oven.state : '');
        if (oven.state === 'idle') {
          ovenIconEl.style.opacity = '0.28';
          ovenTitleEl.textContent = 'Gingerbread Oven';
          ovenFillEl.style.background = '#D97706';
          ovenBtn.innerHTML = `<span class="n11-hotkey">B</span> Bake Gingerbread Star`;
          ovenBtn.disabled = !running || tray.hasCookie;
        } else if (oven.state === 'baking') {
          ovenIconEl.style.opacity = '0.68';
          ovenTitleEl.textContent = 'Baking Gingerbread...';
          ovenFillEl.style.background = 'linear-gradient(90deg, #B45309, #F59E0B)';
          ovenBtn.innerHTML = `<span class="n11-hotkey">B</span> Baking...`;
          ovenBtn.disabled = true;
        } else if (oven.state === 'ready') {
          ovenIconEl.style.opacity = '1';
          ovenTitleEl.textContent = 'Golden Star Ready!';
          ovenFillEl.style.background = '#FACC15';
          ovenBtn.innerHTML = `<span class="n11-hotkey">B</span> Plate Gingerbread!`;
          ovenBtn.disabled = !running || tray.hasCookie;
        } else {
          ovenIconEl.style.opacity = '0.22';
          ovenTitleEl.textContent = 'Cookie Burnt!';
          ovenFillEl.style.background = '#DC2626';
          ovenBtn.innerHTML = `<span class="n11-hotkey">B</span> Clear Burnt Cookie`;
          ovenBtn.disabled = !running;
        }
      }
    }

    function updateKettleUI() {
      const pct = Math.min(100, Math.max(0, kettle.progress));
      kettleNeedle.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;

      const inSweet = kettle.active && pct >= 60 && pct <= 84;
      const hasBase = Boolean(tray.baseId);

      if (uiCache.kettleSweet !== inSweet || uiCache.kettleActive !== kettle.active || uiCache.kettleBaseId !== kettle.baseId || uiCache.trayHasBase !== hasBase) {
        uiCache.kettleSweet = inSweet;
        uiCache.kettleActive = kettle.active;
        uiCache.kettleBaseId = kettle.baseId;
        uiCache.trayHasBase = hasBase;

        pourBtn.disabled = !running || !kettle.active || hasBase;
        pourBtn.classList.toggle('sweet-glow', inSweet);

        let lbl = '';
        if (!kettle.active) {
          lbl = hasBase ? 'Mug Filled — Garnish or Serve' : 'Copper Kettle Idle';
        } else {
          const b = BASES.find(x => x.id === kettle.baseId);
          lbl = inSweet ? `SWEET SPOT! Pour ${b.short}!` : `Steeping ${b.name}...`;
        }
        if (uiCache.kettleLbl !== lbl) {
          uiCache.kettleLbl = lbl;
          kettleLblEl.textContent = lbl;
        }

        baseBtns.forEach(btn => {
          const bid = btn.getAttribute('data-base');
          btn.classList.toggle('brewing', kettle.active && kettle.baseId === bid);
          btn.disabled = !running || kettle.active || hasBase;
        });
      }
    }

    function startBrew(baseId) {
      if (!running || kettle.active || tray.baseId) return;
      kettle = { active: true, baseId, progress: 4 };
      playChime(392, 'triangle', 0.14, 0.05);
      updateKettleUI();
    }

    function pourKettle() {
      if (!running || !kettle.active || tray.baseId) return;
      const p = kettle.progress;
      let q = 'good';
      if (p >= 60 && p <= 84) {
        q = 'perfect';
        perfectBrews++;
        playChord([587.33, 739.99, 880], 'triangle', 0.055);
        setBanner('PERFECT BREW! 1.5x quality multiplier locked into the mug!', 'good', 2000);
      } else if (p < 42) {
        q = 'weak';
        playChime(310, 'sine', 0.16, 0.05);
        setBanner('Poured a bit early — lukewarm brew (0.75x points). Wait for the Golden Zone!', '', 2000);
      } else {
        playChime(523.25, 'triangle', 0.16, 0.05);
      }

      tray.baseId = kettle.baseId;
      tray.quality = q;
      kettle = { active: false, baseId: null, progress: 0 };
      updateKettleUI();
      updateMugVisual();
      updateHud();
    }

    function addGarnish(garnishId) {
      if (!running || !tray.baseId || tray.garnishes.includes(garnishId) || tray.garnishes.length >= 3) return;
      tray.garnishes.push(garnishId);
      playChime(659.25 + tray.garnishes.length * 75, 'sine', 0.12, 0.05);
      updateMugVisual();
    }

    function stokeHearth() {
      if (!running || stokeCd > 0) return;
      hearthTemp = Math.min(100, hearthTemp + 26);
      stokeCd = 0.75;
      playChime(293.66, 'triangle', 0.18, 0.06);
      setBanner('Cedar log added — golden hearth embers surge!', '', 1500);
      updateHearthUI();
    }

    function triggerOven() {
      if (!running) return;
      if (oven.state === 'idle') {
        if (tray.hasCookie) return;
        oven = { state: 'baking', timer: 0 };
        playChime(440, 'sine', 0.14, 0.045);
      } else if (oven.state === 'ready') {
        if (tray.hasCookie) return;
        tray.hasCookie = true;
        oven = { state: 'idle', timer: 0 };
        playChord([523.25, 659.25], 'triangle', 0.05);
        setBanner('Fresh Gingerbread Star plated onto your serving tray!', 'good', 1800);
        updateMugVisual();
      } else if (oven.state === 'burnt') {
        oven = { state: 'idle', timer: 0 };
        playChime(220, 'sine', 0.15, 0.05);
      }
      updateOvenUI();
    }

    function dumpTray() {
      if (!running) return;
      tray = { baseId: null, quality: null, garnishes: [], hasCookie: false };
      kettle = { active: false, baseId: null, progress: 0 };
      playChime(246.94, 'sine', 0.14, 0.045);
      updateKettleUI();
      updateMugVisual();
      updateOvenUI();
    }

    function checkShiftAdvance() {
      if (completed >= totalOrdersTarget) {
        finishAtelier(true);
        return;
      }
      if (shiftIdx === 0 && completed >= SHIFTS[0].target) {
        shiftIdx = 1;
        playChord([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.065);
        setBanner('SHIFT II: SNOWFALL RUSH — 3-Ticket Rail & Gingerbread Orders Active!', 'good', 4200);
        spawnTicket();
      } else if (shiftIdx === 1 && completed >= SHIFTS[1].target) {
        shiftIdx = 2;
        playChord([587.33, 739.99, 880, 1174.66], 'triangle', 0.065);
        setBanner('SHIFT III: MIDNIGHT BELL — VIP Royal Orders & Winter Blizzards Incoming!', 'blizzard', 4500);
        nextBlizzardMs = 4500;
        spawnTicket();
      }
    }

    function serveTicketById(ticketId) {
      if (!running) return;
      const idx = tickets.findIndex(t => t.id === ticketId);
      if (idx === -1) return;
      const t = tickets[idx];

      if (!doesTrayMatchTicket(t)) {
        reputation--;
        streak = 0;
        playChime(175, 'sawtooth', 0.25, 0.065);
        setBanner(`Wrong recipe for "${t.title}"! Lost 1 Reputation Star — check the checkmarks!`, 'warn', 2600);
        tray = { baseId: null, quality: null, garnishes: [], hasCookie: false };
        updateKettleUI();
        updateMugVisual();
        updateOvenUI();
        updateHud();
        if (reputation <= 0) finishAtelier(false);
        return;
      }

      // Valid match! Calculate score
      const mode = MODES[selectedMode];
      const qualMult = tray.quality === 'perfect' ? 1.5 : tray.quality === 'weak' ? 0.75 : 1.0;
      const vipMult = t.isVip ? 1.65 : 1.0;
      const speedBonus = Math.round((t.patience / t.maxPatience) * 80);
      const warmthBonus = hearthTemp >= 45 && hearthTemp <= 85 ? 30 : 0;
      streak++;
      if (streak > maxStreak) maxStreak = streak;
      const streakBonus = Math.min(150, (streak - 1) * 25);
      const earned = Math.round(((120 + t.garnishes.length * 35 + (t.needsCookie ? 75 : 0)) * qualMult * vipMult + speedBonus + warmthBonus + streakBonus) * mode.scoreMult);

      score += earned;
      completed++;
      tickets.splice(idx, 1);
      tray = { baseId: null, quality: null, garnishes: [], hasCookie: false };

      playChord([523.25, 659.25, 783.99], 'triangle', 0.06);
      setBanner(`Served "${t.title}" for +${earned} pts${warmthBonus ? ' (Hearth Warmth Bonus!)' : ''}!`, 'good', 2200);

      updateKettleUI();
      updateMugVisual();
      updateOvenUI();
      updateHud();
      checkShiftAdvance();

      if (running && tickets.length === 0) {
        spawnTicket();
      }
    }

    function autoServeMatching() {
      if (!running) return;
      const idx = findMatchingTicketIndex();
      if (idx !== -1) {
        serveTicketById(tickets[idx].id);
      } else if (tickets.length > 0 && (tray.baseId || tray.hasCookie)) {
        setBanner('Your tray does not match any active ticket yet — check the green checkmarks!', 'warn', 2000);
        playChime(210, 'sine', 0.16, 0.05);
      }
    }

    function finishAtelier(won) {
      running = false;
      stopLoop();
      atelierEl.classList.remove('blizzard-active', 'cold-warning');
      const mode = MODES[selectedMode];

      guideGridEl.style.display = 'none';
      summaryGridEl.style.display = 'grid';

      let rank = 'B';
      if (won) {
        if (reputation === 3 && perfectBrews >= 8 && selectedMode === 'master') rank = 'S+';
        else if (reputation === 3 && perfectBrews >= 6) rank = 'S';
        else if (reputation >= 2) rank = 'A';
      } else {
        rank = '—';
      }

      summaryGridEl.innerHTML = `
        <div class="n11-summary-card"><div class="n11-summary-val">${rank}</div><div class="n11-summary-lbl">Atelier Rank</div></div>
        <div class="n11-summary-card"><div class="n11-summary-val">${score.toLocaleString()}</div><div class="n11-summary-lbl">Final Score</div></div>
        <div class="n11-summary-card"><div class="n11-summary-val">${perfectBrews} / ${completed}</div><div class="n11-summary-lbl">Perfect Brews</div></div>
        <div class="n11-summary-card"><div class="n11-summary-val">${maxStreak}x</div><div class="n11-summary-lbl">Best Streak</div></div>
      `;

      if (won) {
        localStorage.setItem('n11_atelier_won', '1');
        ovKickerEl.textContent = `${mode.label} Complete · Rank ${rank}`;
        ovTitleEl.textContent = 'Midnight Hearthmaster!';
        ovDescEl.innerHTML = `You mastered every shift of the Christmas Chalet Atelier — keeping the fire glowing through the snowstorm. Your special Christmas keepsake gift is ready to unwrap, Tina!`;
        openGiftBtn.style.display = 'inline-flex';
        reopenWrapEl.style.display = 'block';
        startBtn.textContent = 'Play Another Shift';
        startBtn.classList.add('secondary-ghost');
        playChord([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.075);

        const coinKey = selectedMode === 'master' ? 'n11_atelier_master' : 'n11_atelier_cozy';
        const rewarded = awardCoinsOnce(coinKey, mode.coins, `Node 11: Chalet Atelier (${mode.label})`);
        if (window.NodeEngine && typeof window.NodeEngine.unlockAchievement === 'function') {
          window.NodeEngine.unlockAchievement(11, 'chalet_hearthmaster', '☕ Midnight Hearthmaster', 'Completed all 3 shifts of the Midnight Chalet Atelier', '☕');
          if (selectedMode === 'master') {
            window.NodeEngine.unlockAchievement(11, 'chalet_grandmaster', '🔥 Grandmaster Barista', 'Conquered the Chalet Atelier on Grandmaster Rush', '🔥');
          }
        }
        statusEl.textContent = rewarded
          ? `${mode.label} mastered! +${mode.coins} MikeyCoins added — now open your Christmas Gift!`
          : `${mode.label} complete! Rank ${rank} · Score ${score.toLocaleString()}.`;
      } else {
        ovKickerEl.textContent = `Shift ${SHIFTS[shiftIdx].roman} · Chalet Closed Early`;
        ovTitleEl.textContent = 'The Hearth Cooled Down';
        ovDescEl.innerHTML = `You completed <strong>${completed} / ${totalOrdersTarget} orders</strong> before losing all 3 Reputation Stars. Keep an eye on the hearth flame and pour inside the golden sweet spot!`;
        openGiftBtn.style.display = localStorage.getItem('n11_atelier_won') === '1' ? 'inline-flex' : 'none';
        startBtn.textContent = 'Re-Open the Atelier';
        startBtn.classList.remove('secondary-ghost');
        playChime(196, 'sine', 0.4, 0.07);
      }

      overlayEl.classList.remove('hidden');
    }

    /* ── CHRISTMAS GIFT BOX & 9-PHOTO POLAROID SCRAPBOOK LOGIC ── */
    let giftUnwrapped = false;
    let activeLightboxIdx = -1;
    let viewedIds = new Set(JSON.parse(localStorage.getItem('n11_gift_viewed') || '[]'));
    let heartedIds = new Set(JSON.parse(localStorage.getItem('n11_gift_hearts') || '[]'));

    function placeholderHTML(mem) {
      const shortName = mem.src.split('/').pop();
      return `
        <div class="n11-photo-placeholder">
          <svg viewBox="0 0 64 64" width="42" height="42" fill="none" stroke="#FDE68A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.85;">
            <path d="M32 8 L22 24 H42 Z" fill="rgba(52,211,153,0.18)"/>
            <path d="M32 18 L18 38 H46 Z" fill="rgba(52,211,153,0.22)"/>
            <path d="M32 29 L14 50 H50 Z" fill="rgba(52,211,153,0.28)"/>
            <rect x="29" y="50" width="6" height="7" fill="#A16207"/>
            <circle cx="32" cy="8" r="2.8" fill="#FDE047"/>
            <circle cx="14" cy="14" r="1.6" fill="#FEF08A"/>
            <circle cx="51" cy="18" r="1.8" fill="#FEF08A"/>
          </svg>
          <div class="n11-photo-placeholder-lbl">${mem.title}</div>
          <div class="n11-photo-placeholder-file">images/node11-gift/${shortName}</div>
        </div>
      `;
    }

    function updateScrapMeta() {
      scrapViewedEl.textContent = `${viewedIds.size} / ${NODE11_GIFT_MEMORIES.length} Memories Opened`;
      scrapHeartsEl.textContent = `${heartedIds.size} Favorites Hearted`;
    }

    function renderPolaroids() {
      polaroidGrid.innerHTML = NODE11_GIFT_MEMORIES.map((mem, idx) => `
        <button type="button" class="n11-polaroid ${mem.pin} ${heartedIds.has(mem.id) ? 'hearted' : ''}" style="--tilt:${mem.tilt}deg;" data-mem-idx="${idx}">
          <div class="n11-photo-frame">
            <img src="${mem.src}" alt="${mem.title}" loading="lazy" />
            <div class="n11-polaroid-heart" aria-hidden="true">♥</div>
          </div>
          <div class="n11-polaroid-foot">
            <div class="n11-polaroid-title">${mem.title}</div>
            <div class="n11-polaroid-tag">${mem.tag}</div>
          </div>
          <div class="n11-polaroid-preview">${mem.caption}</div>
        </button>
      `).join('');

      polaroidGrid.querySelectorAll('.n11-polaroid').forEach((card, idx) => {
        const mem = NODE11_GIFT_MEMORIES[idx];
        const img = card.querySelector('img');
        img.addEventListener('error', () => {
          const frame = card.querySelector('.n11-photo-frame');
          if (frame && !frame.querySelector('.n11-photo-placeholder')) {
            img.style.display = 'none';
            frame.insertAdjacentHTML('beforeend', placeholderHTML(mem));
          }
        });
        card.addEventListener('click', () => openLightbox(idx));
      });
      updateScrapMeta();
    }

    function openLightbox(idx) {
      activeLightboxIdx = (idx + NODE11_GIFT_MEMORIES.length) % NODE11_GIFT_MEMORIES.length;
      const mem = NODE11_GIFT_MEMORIES[activeLightboxIdx];

      viewedIds.add(mem.id);
      localStorage.setItem('n11_gift_viewed', JSON.stringify(Array.from(viewedIds)));
      updateScrapMeta();

      lbMediaEl.innerHTML = `<img src="${mem.src}" alt="${mem.title}" />`;
      const img = lbMediaEl.querySelector('img');
      img.addEventListener('error', () => {
        lbMediaEl.innerHTML = placeholderHTML(mem);
      });

      lbTitleEl.textContent = mem.title;
      lbStampEl.textContent = `${mem.tag} · ${activeLightboxIdx + 1} of ${NODE11_GIFT_MEMORIES.length}`;
      lbCaptionEl.textContent = mem.caption;

      const isHearted = heartedIds.has(mem.id);
      lbHeartBtn.classList.toggle('active', isHearted);
      lbHeartBtn.textContent = isHearted ? '♥ Hearted!' : '♥ Heart Memory';

      lightboxEl.classList.add('open');
      playChime(659.25, 'sine', 0.14, 0.045);
    }

    function closeLightbox() {
      lightboxEl.classList.remove('open');
      activeLightboxIdx = -1;
    }

    function toggleHeartCurrent() {
      if (activeLightboxIdx < 0) return;
      const mem = NODE11_GIFT_MEMORIES[activeLightboxIdx];
      if (heartedIds.has(mem.id)) {
        heartedIds.delete(mem.id);
      } else {
        heartedIds.add(mem.id);
        playChord([659.25, 880], 'triangle', 0.055);
      }
      localStorage.setItem('n11_gift_hearts', JSON.stringify(Array.from(heartedIds)));
      const isHearted = heartedIds.has(mem.id);
      lbHeartBtn.classList.toggle('active', isHearted);
      lbHeartBtn.textContent = isHearted ? '♥ Hearted!' : '♥ Heart Memory';
      const card = polaroidGrid.querySelector(`[data-mem-idx="${activeLightboxIdx}"]`);
      if (card) card.classList.toggle('hearted', isHearted);
      updateScrapMeta();
    }

    function openGiftStage() {
      running = false;
      stopLoop();
      atelierEl.style.display = 'none';
      reopenWrapEl.style.display = 'none';
      giftStageEl.classList.remove('hidden');
      if (giftUnwrapped) {
        wrapSceneEl.style.display = 'none';
        scrapbookEl.classList.remove('hidden');
      } else {
        wrapSceneEl.style.display = 'flex';
        scrapbookEl.classList.add('hidden');
      }
      playChord([523.25, 659.25, 783.99], 'triangle', 0.06);
      statusEl.textContent = 'Your Christmas Keepsake Box — tap any Polaroid to explore every memory!';
    }

    function unwrapChristmasGift() {
      if (giftUnwrapped) return;
      giftUnwrapped = true;
      giftBoxBtn.classList.add('opening');
      unwrapBtn.disabled = true;

      // Golden sparkle burst
      sparkBurstEl.innerHTML = '';
      for (let i = 0; i < 22; i++) {
        const ang = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.25;
        const dist = 70 + Math.random() * 95;
        const sp = document.createElement('span');
        sp.className = 'n11-spark';
        sp.style.setProperty('--tx', `${Math.cos(ang) * dist}px`);
        sp.style.setProperty('--ty', `${Math.sin(ang) * dist - 20}px`);
        sp.style.background = i % 3 === 0 ? '#FCA5A5' : i % 3 === 1 ? '#86EFAC' : '#FEF08A';
        sparkBurstEl.appendChild(sp);
      }

      playChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 'triangle', 0.065);
      renderPolaroids();

      setTimeout(() => {
        wrapSceneEl.style.display = 'none';
        scrapbookEl.classList.remove('hidden');
      }, 760);
    }

    function returnToAtelier() {
      giftStageEl.classList.add('hidden');
      atelierEl.style.display = 'flex';
      if (localStorage.getItem('n11_atelier_won') === '1') {
        reopenWrapEl.style.display = 'block';
      }
    }

    function startAtelier() {
      running = true;
      shiftIdx = 0;
      completed = 0;
      score = 0;
      streak = 0;
      maxStreak = 0;
      perfectBrews = 0;
      reputation = 3;
      ticketCounter = 0;
      spawnTimerMs = 1800;
      hearthTemp = 72;
      stokeCd = 0;
      blizzardRemaining = 0;
      nextBlizzardMs = 18000;
      kettle = { active: false, baseId: null, progress: 0 };
      oven = { state: 'idle', timer: 0 };
      tray = { baseId: null, quality: null, garnishes: [], hasCookie: false };
      tickets = [];
      lastTs = performance.now();

      atelierEl.classList.remove('blizzard-active', 'cold-warning');
      overlayEl.classList.add('hidden');
      guideGridEl.style.display = 'grid';
      summaryGridEl.style.display = 'none';

      setBanner('Shift I: Fireside Twilight — Brew bases in the Golden Zone & serve matching tickets!', '', 0);
      resetUiCache();
      spawnTicket();
      updateHud();
      updateHearthUI();
      updateOvenUI();
      updateKettleUI();
      updateMugVisual();
      startLoop();
    }

    function tick(now) {
      if (!running || !document.body.contains(atelierEl)) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      const mode = MODES[selectedMode];
      const sh = SHIFTS[shiftIdx];

      // 1. Blizzard Gust Events (Shifts II & III)
      if (shiftIdx >= 1) {
        if (blizzardRemaining > 0) {
          blizzardRemaining -= dt * 1000;
          if (blizzardRemaining <= 0) {
            blizzardRemaining = 0;
            atelierEl.classList.remove('blizzard-active');
            setBanner('The blizzard gust passed — hearth cooling returns to normal.', 'good', 2400);
            nextBlizzardMs = selectedMode === 'master' ? 12000 : 16500;
          }
        } else {
          nextBlizzardMs -= dt * 1000;
          if (nextBlizzardMs <= 0) {
            blizzardRemaining = 8000;
            atelierEl.classList.add('blizzard-active');
            playChime(329.63, 'sine', 0.35, 0.05);
            setBanner('WINTER BLIZZARD GUST! Hearth heat is draining rapidly — stoke with [F]!', 'blizzard', 0);
          }
        }
      }

      // 2. Hearth Temperature Decay
      if (stokeCd > 0) stokeCd = Math.max(0, stokeCd - dt);
      const coolMult = blizzardRemaining > 0 ? mode.blizzardRate : 1.0;
      hearthTemp = Math.max(8, hearthTemp - mode.coolRate * coolMult * dt);
      updateHearthUI();

      // 3. Copper Kettle Needle Sweep
      if (kettle.active) {
        const heatFactor = hearthTemp < 35 ? 0.55 : hearthTemp > 88 ? 1.45 : 1.0;
        kettle.progress += mode.needleSpeed * heatFactor * dt;
        if (kettle.progress >= 100) {
          kettle = { active: false, baseId: null, progress: 0 };
          playChime(180, 'sawtooth', 0.22, 0.06);
          setBanner('Kettle scorched! Pour inside the 60–84% Golden Zone next time.', 'warn', 2400);
        }
        updateKettleUI();
      }

      // 4. Gingerbread Oven Timer
      if (oven.state === 'baking') {
        oven.timer += dt;
        if (oven.timer >= 3.5) {
          oven = { state: 'ready', timer: 0 };
          playChord([659.25, 880], 'sine', 0.055);
          setBanner('Gingerbread Star is GOLDEN READY! Press [B] to plate it before it burns!', 'good', 2500);
        }
        updateOvenUI();
      } else if (oven.state === 'ready') {
        oven.timer += dt;
        if (oven.timer >= 5.5) {
          oven = { state: 'burnt', timer: 0 };
          playChime(165, 'sawtooth', 0.22, 0.055);
          setBanner('Oh no — the Gingerbread Star burnt! Press [B] to clear the oven.', 'warn', 2400);
        }
        updateOvenUI();
      }

      // 5. Order Spawner & Ticket Patience Drain (using cached DOM refs + GPU scaleX!)
      spawnTimerMs -= dt * 1000;
      if (spawnTimerMs <= 0) {
        spawnTicket();
        spawnTimerMs = sh.spawnMs * (selectedMode === 'master' ? 0.85 : 1.0);
      }

      const coldDrain = hearthTemp < 35 ? 1.25 : 1.0;
      let expiredAny = false;
      for (let i = tickets.length - 1; i >= 0; i--) {
        const t = tickets[i];
        t.patience -= dt * coldDrain;
        const cached = ticketDomMap.get(t.id);
        if (cached && cached.barEl) {
          const ratio = Math.max(0, t.patience / t.maxPatience);
          cached.barEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
          const col = ratio > 0.5 ? '#D97706' : ratio > 0.27 ? '#EA580C' : '#DC2626';
          if (cached.color !== col) {
            cached.color = col;
            cached.barEl.style.background = col;
          }
          const isUrgent = ratio < 0.27 && !doesTrayMatchTicket(t);
          if (cached.urgent !== isUrgent) {
            cached.urgent = isUrgent;
            cached.cardEl.classList.toggle('urgent', isUrgent);
          }
        }
        if (t.patience <= 0) {
          const expiredName = t.title;
          tickets.splice(i, 1);
          reputation--;
          streak = 0;
          expiredAny = true;
          playChime(165, 'sawtooth', 0.28, 0.07);
          setBanner(`Order "${expiredName}" timed out! Lost 1 Reputation Star.`, 'warn', 2600);
        }
      }

      if (expiredAny) {
        updateHud();
        renderTickets();
        if (reputation <= 0) {
          finishAtelier(false);
          return;
        } else if (tickets.length === 0) {
          spawnTicket();
        }
      }

      if (running) {
        rafId = requestAnimationFrame(tick);
      }
    }

    // Event Bindings
    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMode = btn.getAttribute('data-mode');
        modeBtns.forEach(b => b.classList.toggle('selected', b === btn));
      });
    });

    baseBtns.forEach(btn => btn.addEventListener('click', () => startBrew(btn.getAttribute('data-base'))));
    garnishBtns.forEach(btn => btn.addEventListener('click', () => addGarnish(btn.getAttribute('data-garnish'))));
    pourBtn.addEventListener('click', pourKettle);
    stokeBtn.addEventListener('click', stokeHearth);
    ovenBtn.addEventListener('click', triggerOven);
    serveBtn.addEventListener('click', autoServeMatching);
    dumpBtn.addEventListener('click', dumpTray);
    startBtn.addEventListener('click', startAtelier);
    openGiftBtn.addEventListener('click', openGiftStage);
    reopenGiftBtn.addEventListener('click', openGiftStage);
    giftBoxBtn.addEventListener('click', unwrapChristmasGift);
    unwrapBtn.addEventListener('click', unwrapChristmasGift);
    backAtelierBtn.addEventListener('click', returnToAtelier);
    lbCloseBtn.addEventListener('click', closeLightbox);
    lbPrevBtn.addEventListener('click', () => openLightbox(activeLightboxIdx - 1));
    lbNextBtn.addEventListener('click', () => openLightbox(activeLightboxIdx + 1));
    lbHeartBtn.addEventListener('click', toggleHeartCurrent);
    lightboxEl.addEventListener('click', (e) => { if (e.target === lightboxEl) closeLightbox(); });

    // If player already beat Node 11 before, show quick reopen button below the Atelier
    if (localStorage.getItem('n11_atelier_won') === '1') {
      reopenWrapEl.style.display = 'block';
    }
    // Support direct ?gift preview from rewards-preview.html
    if (window.location.search.includes('gift')) {
      openGiftStage();
    }

    const onKeyDown = (e) => {
      if (!document.body.contains(atelierEl)) {
        window.removeEventListener('keydown', onKeyDown);
        if (rafId) cancelAnimationFrame(rafId);
        return;
      }
      if (lightboxEl.classList.contains('open')) {
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') openLightbox(activeLightboxIdx - 1);
        else if (e.key === 'ArrowRight') openLightbox(activeLightboxIdx + 1);
        return;
      }
      if (!running) return;
      const k = e.key.toLowerCase();
      if (k === '1') startBrew('cocoa');
      else if (k === '2') startBrew('cider');
      else if (k === '3') startBrew('eggnog');
      else if (k === '4') startBrew('mocha');
      else if (k === 'p') pourKettle();
      else if (k === 'f') stokeHearth();
      else if (k === 'b') triggerOven();
      else if (k === 'q') addGarnish('mallow');
      else if (k === 'w') addGarnish('cream');
      else if (k === 'e') addGarnish('cane');
      else if (k === 'r') addGarnish('cinnamon');
      else if (k === 't') addGarnish('star');
      else if (k === 'x') dumpTray();
      else if (e.code === 'Space') {
        e.preventDefault();
        autoServeMatching();
      }
    };
    window.addEventListener('keydown', onKeyDown);
  }

  /* ── NODE 12: CHRISTMAS #2 — SILENT NIGHT FROSTED PINE (INTERACTIVE ZOOM TREE & SECRET STAR LETTER) ── */
  function buildNode12(container) {
    container.classList.add('theme-node12');

    /* ── EDIT THE SECRET STAR WHITE ENVELOPE BIG LETTER HERE ── */
    const SECRET_STAR_LETTER = {
      heading: 'To My Brightest Star, Bettina',
      body: `If you found this hidden star on top of the tree, I wanted you to have a quiet little corner just for the two of us.

Sometimes I sit and think about how lucky I am that out of everyone in this entire world, I get to talk to you, laugh with you, and share my days with you — even when there are miles sitting between us. Every single message from you feels like a warm light in the middle of winter, and your smile still manages to fix my worst days in two seconds flat.

I made all of these little Christmas gifts so that whenever December feels cold or quiet, you can open one and remember how deeply loved, admired, and cherished you are. Not just on Christmas, not just on your birthday, but on every ordinary Tuesday in between.

One day we won’t need screens or countdowns — we’ll hang real ornaments on our own pine tree, argue over which Christmas movie to watch first, and drink hot cocoa until midnight. Until that day comes, keep shining like the brightest star in my sky, Tina.`,
      sign: 'Forever yours, Mikey'
    };

    /* ── 6 DISTINCT HANDCRAFTED CHRISTMAS ORNAMENTS ── */
    const ornaments = [
      {
        id: 0, type: 'bauble', cx: 230, cy: 158, label: 'Ornament I · Crimson Glass Bauble',
        wish: "HEYYY, you are getting closer to the end and well i want to thank you for all the momenta we shared together, hoping we can make them a lot of more yk? I love every single second i spend talking to u or playing something, it doesnt matter if it's random, i'll never forget about Mittino, Mittina, among others, the notes of noteit we've made. I love every single moment hihi"
      },
      {
        id: 1, type: 'candycane', cx: 166, cy: 244, label: 'Ornament II · Peppermint Candy Cane',
        wish: "i want to thank you for being too caring with me, i appreciate also the helpful u have been in my life, there's a lot of moments when u saved me from a void, tbh i've been through a lot of difficult moments and somehow u were always there to listen to me and help me, thank you for that frr"
      },
      {
        id: 2, type: 'snowflake', cx: 294, cy: 244, label: 'Ornament III · Crystal Snowflake',
        wish: "I'll be there always, in case u need me to hear you, i don't mind in answering or something else because well i always tell you that when i'm happy, it means ur also happy hehe"
      },
      {
        id: 3, type: 'gingerbread', cx: 134, cy: 344, label: 'Ornament IV · Gingerbread Cookie',
        wish: "I wish you the best of christmas, i hope that you can get a lot of gifts there and enjoy ur day!!! even if im not there because ofcofcofco im so important, i wish you could be tgere too ngl"
      },
      {
        id: 4, type: 'bell', cx: 326, cy: 344, label: 'Ornament V · Golden Sleigh Bell',
        wish: "i also want to wish u a happy bday even if it's too late, i really wish this will be a year full of luck for you and for a lot of good things, u deserve all the good things in the world and ofc those are things that are going to happen"
      },
      {
        id: 5, type: 'heart', cx: 230, cy: 404, label: 'Ornament VI · Ruby Heart Locket',
        wish: "FInally, i want to say that ur my favorite person , it doesnt matter the moment, the distance or any other stuff, but you'll be always the person i want in my life forever, have that in mind."
      }
    ];

    function ornamentArtwork(type, size = 1) {
      if (type === 'bauble') {
        return `
          <rect x="-5" y="-22" width="10" height="6" rx="2" fill="#E5C158"/>
          <circle cx="0" cy="-24" r="3" fill="none" stroke="#FEF08A" stroke-width="1.6"/>
          <circle cx="0" cy="0" r="17" fill="#C8323B" stroke="#E8C76A" stroke-width="1.8"/>
          <path d="M-15 -2 Q0 7 15 -2" fill="none" stroke="#FDE68A" stroke-width="2" opacity="0.85"/>
          <path d="M-13 6 Q0 13 13 6" fill="none" stroke="#FDE68A" stroke-width="1.4" stroke-dasharray="3 3"/>
          <ellipse cx="-6" cy="-7" rx="4.5" ry="2.8" transform="rotate(-32 -6 -7)" fill="rgba(255,255,255,0.52)"/>
        `;
      }
      if (type === 'candycane') {
        return `
          <path d="M4 18 L4 -7 C4 -18 -11 -18 -11 -7" fill="none" stroke="#FFFDF9" stroke-width="8" stroke-linecap="round"/>
          <path d="M4 18 L4 -7 C4 -18 -11 -18 -11 -7" fill="none" stroke="#DC2626" stroke-width="8" stroke-dasharray="6 6" stroke-linecap="round"/>
          <path d="M-2 -3 L10 3 L-2 8 Z" fill="#166534" stroke="#86EFAC" stroke-width="1"/>
          <circle cx="4" cy="2" r="2.6" fill="#FDE047"/>
        `;
      }
      if (type === 'snowflake') {
        return `
          <g stroke="#E0F2FE" stroke-width="2.4" stroke-linecap="round">
            <line x1="0" y1="-18" x2="0" y2="18"/>
            <line x1="-16" y1="-9" x2="16" y2="9"/>
            <line x1="-16" y1="9" x2="16" y2="-9"/>
            <polyline points="-4,-13 0,-9 4,-13" fill="none" stroke-width="1.8"/>
            <polyline points="-4,13 0,9 4,13" fill="none" stroke-width="1.8"/>
            <polyline points="-13,-3 -8,-5 -10,-10" fill="none" stroke-width="1.8"/>
            <polyline points="13,3 8,5 10,10" fill="none" stroke-width="1.8"/>
          </g>
          <circle cx="0" cy="0" r="4.5" fill="#7DD3FC" stroke="#FFFFFF" stroke-width="1.5"/>
        `;
      }
      if (type === 'gingerbread') {
        return `
          <circle cx="0" cy="-11" r="7.5" fill="#B46529" stroke="#FDE68A" stroke-width="1.4"/>
          <path d="M-13 -1 L13 -1 L9 5 L7 18 L1 11 L-1 11 L-7 18 L-9 5 Z" fill="#B46529" stroke="#FDE68A" stroke-width="1.4" stroke-linejoin="round"/>
          <circle cx="-2.6" cy="-12" r="1.2" fill="#FFFFFF"/>
          <circle cx="2.6" cy="-12" r="1.2" fill="#FFFFFF"/>
          <path d="M-3 -8.5 Q0 -6 3 -8.5" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/>
          <circle cx="0" cy="2" r="1.7" fill="#EF4444"/>
          <circle cx="0" cy="7" r="1.7" fill="#22C55E"/>
        `;
      }
      if (type === 'heart') {
        return `
          <circle cx="0" cy="-19" r="3" fill="none" stroke="#FEF08A" stroke-width="1.6"/>
          <path d="M0 16 C-2 14 -18 4 -18 -7 C-18 -14 -12 -18 -6 -18 C-2 -18 0 -15 0 -12 C0 -15 2 -18 6 -18 C12 -18 18 -14 18 -7 C18 4 2 14 0 16 Z" fill="#BE123C" stroke="#FDE68A" stroke-width="1.8"/>
          <path d="M-9 -9 C-9 -12 -6 -14 -4 -12" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="2" stroke-linecap="round"/>
        `;
      }
      if (type === 'bell') {
        return `
          <path d="M0 -18 C-9 -18 -13 -10 -14 2 L-18 10 L18 10 L14 2 C13 -10 9 -18 0 -18 Z" fill="#E5B94C" stroke="#FFFBEB" stroke-width="1.6"/>
          <circle cx="0" cy="13" r="4" fill="#B45309" stroke="#FEF08A" stroke-width="1.2"/>
          <path d="M-9 -16 L9 -16" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>
          <circle cx="0" cy="-16" r="3.2" fill="#EF4444"/>
        `;
      }
      if (type === 'giftbox') {
        return `
          <rect x="-14" y="-10" width="28" height="24" rx="4" fill="#15803D" stroke="#FDE68A" stroke-width="1.6"/>
          <rect x="-16" y="-15" width="32" height="7" rx="3" fill="#166534" stroke="#FDE68A" stroke-width="1.4"/>
          <rect x="-3" y="-15" width="6" height="29" fill="#FACC15"/>
          <rect x="-14" y="0" width="28" height="5" fill="#FACC15"/>
          <path d="M0 -15 C-7 -24 -14 -18 -5 -15 M0 -15 C7 -24 14 -18 5 -15" fill="#FDE047" stroke="#FEF9C3" stroke-width="1.2"/>
        `;
      }
      // lantern
      return `
        <path d="M-6 -19 Q0 -25 6 -19" fill="none" stroke="#FEF08A" stroke-width="1.8"/>
        <rect x="-9" y="-17" width="18" height="4" rx="2" fill="#D99B29"/>
        <rect x="-11" y="-13" width="22" height="24" rx="4" fill="rgba(253,224,71,0.28)" stroke="#F5C55C" stroke-width="2"/>
        <path d="M0 -7 C4 -1 4 4 0 7 C-4 4 -4 -1 0 -7 Z" fill="#FEF08A"/>
        <rect x="-11" y="11" width="22" height="5" rx="2" fill="#D99B29"/>
      `;
    }

    const fairyLights = [
      [196, 152], [230, 168], [264, 152],
      [152, 232], [192, 248], [230, 254], [268, 248], [308, 232],
      [118, 324], [164, 344], [210, 352], [254, 352], [298, 342], [342, 322],
      [96, 422], [148, 444], [202, 452], [258, 452], [312, 444], [364, 422]
    ];

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n12-canvas"></canvas>
      <div class="arc2-inner" style="max-width:1080px;">
        <div class="arc2-eyebrow">Christmas Gift II · Node 12</div>
        <h1 class="arc2-title">Silent Night Frosted Pine</h1>
        <p class="arc2-subtitle">Click any ornament on the pine tree to zoom in and reveal its hidden holiday wish — and keep an eye on the glowing star at the very top.</p>

        <div class="n12-stage" id="n12-stage">
          <div class="n12-top-hud">
            <div class="n12-pill" id="n12-progress-pill">0 / ${ornaments.length} Ornaments Lit</div>
            <div class="n12-pill secret-hint" id="n12-star-hint">Tip: Tap every ornament… &amp; the top star holds a secret</div>
          </div>

          <div class="n12-tree-viewport" id="n12-viewport">
            <div class="n12-camera" id="n12-camera">
              <svg class="n12-tree-svg" id="n12-tree-svg" viewBox="0 0 460 540">
                <defs>
                  <radialGradient id="n12TreeHalo" cx="50%" cy="42%" r="50%">
                    <stop offset="0%" stop-color="rgba(250,204,21,0.2)"/>
                    <stop offset="100%" stop-color="rgba(250,204,21,0)"/>
                  </radialGradient>
                  <linearGradient id="n12PineA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#1E5B43"/>
                    <stop offset="100%" stop-color="#0E3426"/>
                  </linearGradient>
                  <linearGradient id="n12PineB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#184D38"/>
                    <stop offset="100%" stop-color="#0B291E"/>
                  </linearGradient>
                  <linearGradient id="n12PineC" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#134230"/>
                    <stop offset="100%" stop-color="#082017"/>
                  </linearGradient>
                  <linearGradient id="n12Trunk" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#3B2112"/>
                    <stop offset="50%" stop-color="#5C351E"/>
                    <stop offset="100%" stop-color="#331B0E"/>
                  </linearGradient>
                </defs>

                <!-- Warm Tree Aura & Snowy Ground -->
                <circle cx="230" cy="260" r="220" fill="url(#n12TreeHalo)"/>
                <ellipse cx="230" cy="508" rx="190" ry="22" fill="rgba(226, 241, 236, 0.16)"/>
                <ellipse cx="230" cy="510" rx="145" ry="14" fill="rgba(241, 248, 245, 0.22)"/>

                <!-- Wooden Trunk -->
                <rect x="206" y="454" width="48" height="54" rx="6" fill="url(#n12Trunk)" stroke="#29150B" stroke-width="2"/>

                <!-- 4 Lush Layered Evergreen Tiers with Frosted Edges -->
                <path d="M230 82 L156 190 Q230 206 304 190 Z" fill="url(#n12PineA)" stroke="#2F7A5B" stroke-width="2"/>
                <path d="M230 144 L120 278 Q230 298 340 278 Z" fill="url(#n12PineB)" stroke="#2A6D51" stroke-width="2"/>
                <path d="M230 222 L88 372 Q230 396 372 372 Z" fill="url(#n12PineB)" stroke="#246148" stroke-width="2"/>
                <path d="M230 306 L58 468 Q230 496 402 468 Z" fill="url(#n12PineC)" stroke="#1E543E" stroke-width="2"/>

                <!-- Draped Golden Garland Ribbons -->
                <path d="M174 166 Q230 194 286 166" fill="none" stroke="rgba(223,192,110,0.52)" stroke-width="2.4" stroke-dasharray="6 5"/>
                <path d="M138 250 Q230 284 322 250" fill="none" stroke="rgba(223,192,110,0.52)" stroke-width="2.4" stroke-dasharray="6 5"/>
                <path d="M108 344 Q230 384 352 344" fill="none" stroke="rgba(223,192,110,0.52)" stroke-width="2.4" stroke-dasharray="6 5"/>
                <path d="M82 436 Q230 480 378 436" fill="none" stroke="rgba(223,192,110,0.52)" stroke-width="2.4" stroke-dasharray="6 5"/>

                <!-- Subtle Mini Wrapped Presents Under the Tree -->
                <g opacity="0.9">
                  <rect x="130" y="476" width="38" height="30" rx="4" fill="#991B1B" stroke="#E2A856" stroke-width="1.5"/>
                  <rect x="146" y="476" width="6" height="30" fill="#E2A856"/>
                  <rect x="288" y="480" width="44" height="26" rx="4" fill="#1E40AF" stroke="#FDE68A" stroke-width="1.5"/>
                  <rect x="307" y="480" width="6" height="26" fill="#FDE68A"/>
                  <rect x="174" y="486" width="28" height="22" rx="3" fill="#B45309" stroke="#FEF08A" stroke-width="1.3"/>
                  <rect x="186" y="486" width="4" height="22" fill="#FEF08A"/>
                </g>

                <!-- Twinkling Warm Fairy Light Bulbs -->
                <g>
                  ${fairyLights.map(([x, y], i) => `
                    <circle class="n12-fairy-dot" cx="${x}" cy="${y}" r="3.4" fill="${i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#FCA5A5' : '#BAE6FD'}"/>
                  `).join('')}
                </g>

                <!-- SECRET TOP STAR ORNAMENT (BIGGER) -->
                <g id="n12-star" class="n12-top-star" role="button" tabindex="0" aria-label="Secret Star Ornament">
                  <circle cx="230" cy="52" r="44" fill="rgba(253,224,71,0.14)"/>
                  <polygon points="230,8 243,38 275,41 250,61 258,92 230,75 202,92 210,61 185,41 217,38" fill="#FDE047" stroke="#FFFBEB" stroke-width="2.2" stroke-linejoin="round"/>
                  <polygon points="230,24 237,42 256,44 242,56 246,74 230,64 214,74 218,56 204,44 223,42" fill="#FFFBEB" opacity="0.7"/>
                </g>

                <!-- 8 UNIQUE CLICKABLE ORNAMENTS (SCALED UP 1.38x) -->
                ${ornaments.map((o) => `
                  <g class="n12-ornament" data-orn="${o.id}" transform="translate(${o.cx}, ${o.cy}) scale(1.38)" role="button" tabindex="0" aria-label="${o.label}">
                    <g class="n12-ornament-inner">
                      <circle cx="0" cy="0" r="24" fill="transparent"/>
                      ${ornamentArtwork(o.type)}
                    </g>
                  </g>
                `).join('')}
              </svg>
            </div>
          </div>

          <!-- Click Particle & Shockwave FX Layer -->
          <div class="n12-fx-layer" id="n12-fx-layer"></div>

          <!-- Zoomed-In Ornament Message Card -->
          <div class="n12-orn-backdrop" id="n12-orn-backdrop">
            <div class="n12-orn-modal" id="n12-orn-modal">
              <button type="button" class="n12-modal-close" id="n12-orn-close" aria-label="Close ornament message">&times;</button>
              <div class="n12-orn-preview-wrap" id="n12-orn-preview"></div>
              <div class="n12-orn-kicker" id="n12-orn-kicker">Ornament I of ${ornaments.length}</div>
              <div class="n12-orn-title" id="n12-orn-title"></div>
              <div class="n12-orn-message" id="n12-orn-message"></div>
              <div class="n12-orn-foot">Click × in the corner to zoom back out to the tree</div>
            </div>
          </div>
        </div>

        <!-- SECRET STAR WHITE ENVELOPE MODAL -->
        <div class="n12-star-overlay" id="n12-star-overlay" role="dialog" aria-modal="true">
          <div class="n12-star-shell">
            <button type="button" class="n12-star-close" id="n12-star-close" aria-label="Close secret letter">&times;</button>

            <div class="n12-white-env" id="n12-white-env">
              <div class="n12-white-env-flap"></div>
              <div class="n12-white-env-seal">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z"/></svg>
              </div>
              <div class="n12-white-env-label">
                <div class="n12-white-env-sub">Secret Ornament · Golden Star</div>
                <div class="n12-white-env-title">For Tina</div>
                <div class="n12-white-env-tap">Tap the white envelope to unfold your letter</div>
              </div>
            </div>

            <div class="n12-white-letter" id="n12-white-letter">
              <div class="n12-letter-header">
                <div class="n12-letter-kicker">Secret Star Letter · Silent Night</div>
                <div class="n12-letter-heading">${SECRET_STAR_LETTER.heading}</div>
              </div>
              <div class="n12-letter-body">${SECRET_STAR_LETTER.body}</div>
              <div class="n12-letter-sign">${SECRET_STAR_LETTER.sign}</div>
            </div>
          </div>
        </div>

        <div class="arc2-status-bar" id="n12-status" style="color:#DFC06E;">0 of ${ornaments.length} ornaments lit — tap each ornament to zoom in!</div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n12-canvas'), 'snow');

    const stageEl = container.querySelector('#n12-stage');
    const cameraEl = container.querySelector('#n12-camera');
    const fxLayerEl = container.querySelector('#n12-fx-layer');
    const starEl = container.querySelector('#n12-star');
    const progressPill = container.querySelector('#n12-progress-pill');
    const starHintPill = container.querySelector('#n12-star-hint');
    const statusEl = container.querySelector('#n12-status');
    const ornBackdrop = container.querySelector('#n12-orn-backdrop');
    const ornCloseBtn = container.querySelector('#n12-orn-close');
    const ornPreviewEl = container.querySelector('#n12-orn-preview');
    const ornKickerEl = container.querySelector('#n12-orn-kicker');
    const ornTitleEl = container.querySelector('#n12-orn-title');
    const ornMessageEl = container.querySelector('#n12-orn-message');
    const starOverlay = container.querySelector('#n12-star-overlay');
    const starCloseBtn = container.querySelector('#n12-star-close');
    const whiteEnvEl = container.querySelector('#n12-white-env');
    const whiteLetterEl = container.querySelector('#n12-white-letter');

    const lit = new Set();
    let bonusGiven = false;
    let envUnfolded = false;

    function spawnClickFx(svgX, svgY, count = 14) {
      const stageRect = stageEl.getBoundingClientRect();
      const svgRect = container.querySelector('#n12-tree-svg').getBoundingClientRect();
      const px = (svgRect.left - stageRect.left) + (svgX / 460) * svgRect.width;
      const py = (svgRect.top - stageRect.top) + (svgY / 540) * svgRect.height;

      const wave = document.createElement('span');
      wave.className = 'n12-shockwave';
      wave.style.left = `${px}px`;
      wave.style.top = `${py}px`;
      fxLayerEl.appendChild(wave);
      setTimeout(() => wave.remove(), 800);

      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const dist = 36 + Math.random() * 68;
        const sp = document.createElement('span');
        sp.className = 'n12-spark';
        sp.style.left = `${px}px`;
        sp.style.top = `${py}px`;
        sp.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
        sp.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
        sp.style.background = i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#FCA5A5' : '#BAE6FD';
        fxLayerEl.appendChild(sp);
        setTimeout(() => sp.remove(), 850);
      }
    }

    function zoomCameraTo(svgX, svgY, scale = 2.35) {
      const ox = (svgX / 460) * 100;
      const oy = (svgY / 540) * 100;
      const dx = (50 - ox) * 0.65;
      const dy = (50 - oy) * 0.65;
      cameraEl.style.transformOrigin = `${ox.toFixed(1)}% ${oy.toFixed(1)}%`;
      cameraEl.style.transform = `translate3d(${dx.toFixed(1)}%, ${dy.toFixed(1)}%, 0) scale(${scale})`;
      cameraEl.classList.add('zoomed');
    }

    function zoomCameraOut() {
      cameraEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
      cameraEl.classList.remove('zoomed');
    }

    function openOrnament(idx) {
      const o = ornaments[idx];
      const ornEl = container.querySelector(`.n12-ornament[data-orn="${idx}"]`);

      if (!lit.has(idx)) {
        lit.add(idx);
        if (ornEl) ornEl.classList.add('lit');
      }

      if (ornEl) {
        ornEl.classList.remove('clicked-pop');
        void ornEl.offsetWidth;
        ornEl.classList.add('clicked-pop');
      }

      spawnClickFx(o.cx, o.cy, 14);
      playChime(523.25 + idx * 62, 'triangle', 0.28, 0.07);
      zoomCameraTo(o.cx, o.cy, 2.35);

      ornPreviewEl.innerHTML = `<svg viewBox="-26 -28 52 52" width="80" height="80">${ornamentArtwork(o.type)}</svg>`;
      ornKickerEl.textContent = `Ornament ${idx + 1} of ${ornaments.length}`;
      ornTitleEl.textContent = o.label;
      ornMessageEl.textContent = o.wish;

      setTimeout(() => {
        ornBackdrop.classList.add('open');
      }, 240);

      progressPill.textContent = `${lit.size} / ${ornaments.length} Ornaments Lit`;
      if (lit.size === ornaments.length) {
        starEl.classList.add('crowned');
        starHintPill.textContent = 'The Golden Star is blazing! Tap it to open the secret white envelope!';
        statusEl.textContent = `All ${ornaments.length} ornaments lit! +600 MikeyCoins awarded — tap the Golden Star on top!`;
        if (!bonusGiven) {
          bonusGiven = true;
          playChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 'triangle', 0.065);
          awardCoinsOnce('n12_bonus', 600, 'Node 12: Tree Lighting Bonus');
        }
      } else {
        statusEl.textContent = `${lit.size} of ${ornaments.length} ornaments lit — tap the remaining ornaments!`;
      }
    }

    function closeOrnament() {
      ornBackdrop.classList.remove('open');
      playChime(440, 'sine', 0.14, 0.04);
      zoomCameraOut();
    }

    function openSecretStar() {
      spawnClickFx(230, 54, 22);
      playChord([587.33, 739.99, 880, 1174.66], 'triangle', 0.065);
      zoomCameraTo(230, 54, 2.65);

      envUnfolded = false;
      whiteEnvEl.style.display = 'flex';
      whiteEnvEl.classList.remove('unfolding');
      whiteLetterEl.classList.remove('visible');

      setTimeout(() => {
        starOverlay.classList.add('open');
      }, 320);
    }

    function unfoldWhiteEnvelope() {
      if (envUnfolded) return;
      envUnfolded = true;
      whiteEnvEl.classList.add('unfolding');
      playChord([523.25, 659.25, 783.99, 1046.5], 'sine', 0.065);

      setTimeout(() => {
        whiteEnvEl.style.display = 'none';
        whiteLetterEl.classList.add('visible');
      }, 640);
    }

    function closeSecretStar() {
      starOverlay.classList.remove('open');
      playChime(392, 'sine', 0.15, 0.04);
      zoomCameraOut();
    }

    container.querySelectorAll('.n12-ornament').forEach(el => {
      el.addEventListener('click', () => openOrnament(parseInt(el.dataset.orn, 10)));
    });

    ornCloseBtn.addEventListener('click', closeOrnament);
    ornBackdrop.addEventListener('click', (e) => {
      if (e.target === ornBackdrop) closeOrnament();
    });

    starEl.addEventListener('click', openSecretStar);
    whiteEnvEl.addEventListener('click', unfoldWhiteEnvelope);
    starCloseBtn.addEventListener('click', closeSecretStar);
    starOverlay.addEventListener('click', (e) => {
      if (e.target === starOverlay) closeSecretStar();
    });

    const onEsc = (e) => {
      if (!document.body.contains(stageEl)) {
        window.removeEventListener('keydown', onEsc);
        return;
      }
      if (e.key === 'Escape') {
        if (starOverlay.classList.contains('open')) closeSecretStar();
        else if (ornBackdrop.classList.contains('open')) closeOrnament();
      }
    };
    window.addEventListener('keydown', onEsc);
  }

  /* ── NODE 13: CHRISTMAS #3 — STARLIGHT ORNAMENT CASCADE (MATCH-3 ADVENTURE + VINYL LOUNGE PRIZE) ── */
  function buildNode13(container) {
    container.classList.add('theme-node13');

    const GRID_SIZE = 7;
    const PIECE_TYPES = ['ruby', 'pine', 'bell', 'snow', 'ginger', 'mint'];
    const PIECE_COLORS = {
      ruby: '#EF4444', pine: '#10B981', bell: '#FACC15',
      snow: '#7DD3FC', ginger: '#D97706', mint: '#FDA4AF',
      star: '#FEF08A', letter: '#FDE68A'
    };

    const CHAPTERS = [
      {
        num: 1, roman: 'I', name: 'Frosted Windowpane',
        desc: 'Match ornaments over the crystalline ice tiles to thaw all 10 frost panes before moves run out.',
        moves: 22,
        iceCoords: [[1, 1], [1, 5], [2, 2], [2, 4], [3, 2], [3, 3], [3, 4], [4, 2], [4, 4], [5, 3]],
        goals: [{ type: 'ice', label: 'Frosted Ice Panes', target: 10 }],
        letters: 0
      },
      {
        num: 2, roman: 'II', name: 'Sleigh Bell Workshop',
        desc: 'Gather Golden Sleigh Bells and Gingerbread Stars while breaking 8 snowdrift tiles — craft Candy Cane Blasters & Gift Bombs for big chains!',
        moves: 25,
        iceCoords: [[1, 2], [1, 4], [2, 3], [3, 1], [3, 5], [4, 3], [5, 2], [5, 4]],
        goals: [
          { type: 'piece', piece: 'bell', label: 'Golden Bells', target: 14 },
          { type: 'piece', piece: 'ginger', label: 'Gingerbread Stars', target: 14 },
          { type: 'ice', label: 'Snowdrift Tiles', target: 8 }
        ],
        letters: 0
      },
      {
        num: 3, roman: 'III', name: 'Midnight Chimney Express',
        desc: 'Drop all 3 Wax-Sealed Christmas Letters down to the golden bottom chimney row while shattering the remaining 10 frost panes!',
        moves: 26,
        iceCoords: [[2, 1], [2, 3], [2, 5], [3, 2], [3, 4], [4, 1], [4, 3], [4, 5], [5, 2], [5, 4]],
        goals: [
          { type: 'letter', label: 'Letters Delivered', target: 3 },
          { type: 'ice', label: 'Midnight Frost', target: 10 }
        ],
        letters: 3
      }
    ];

    const VINYL_TRACKS = [
      { title: 'Side A · Track 01 — Silent Night Bell Chime', note: 'For calm winter nights when we stay on call until midnight.', melody: [392, 440, 392, 329.63, 392, 440, 392, 329.63] },
      { title: 'Side A · Track 02 — Jingle Starlight Waltz', note: 'For every goofy holiday joke that makes you laugh.', melody: [659.25, 659.25, 659.25, 659.25, 659.25, 659.25, 659.25, 783.99, 523.25, 587.33, 659.25] },
      { title: 'Side B · Track 03 — Winter Wish Lullaby', note: 'A warm little music-box melody dedicated just to Bettina.', melody: [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 523.25] }
    ];

    function pieceSVG(type, special) {
      let badge = '';
      if (special === 'line-h') {
        badge = `<path d="M7 24 H41 M12 19 L7 24 L12 29 M36 19 L41 24 L36 29" fill="none" stroke="#FEF08A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>`;
      } else if (special === 'line-v') {
        badge = `<path d="M24 7 V41 M19 12 L24 7 L29 12 M19 36 L24 41 L29 36" fill="none" stroke="#FEF08A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>`;
      } else if (special === 'bomb') {
        badge = `<rect x="8" y="13" width="32" height="26" rx="5" fill="#991B1B" stroke="#FEF08A" stroke-width="2.2"/><rect x="21" y="13" width="6" height="26" fill="#FDE047"/><rect x="8" y="23" width="32" height="5" fill="#FDE047"/><path d="M24 13 C17 5 11 10 19 13 M24 13 C31 5 37 10 29 13" fill="#FEF08A"/>`;
        return `<svg viewBox="0 0 48 48" width="100%" height="100%">${badge}</svg>`;
      }

      if (type === 'star' || special === 'star') {
        return `<svg viewBox="0 0 48 48" width="100%" height="100%">
          <polygon points="24,4 29,17 43,18 32,27 36,41 24,33 12,41 16,27 5,18 19,17" fill="#FEF08A" stroke="#F59E0B" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="24,11 27,19 35,20 29,25 31,33 24,28 17,33 19,25 13,20 21,19" fill="#FFFFFF" opacity="0.82"/>
        </svg>`;
      }

      if (type === 'letter') {
        return `<svg viewBox="0 0 48 48" width="100%" height="100%">
          <rect x="6" y="11" width="36" height="26" rx="4" fill="#FFFDF8" stroke="#D9A441" stroke-width="2.2"/>
          <polyline points="7,12 24,26 41,12" fill="none" stroke="#D9A441" stroke-width="2"/>
          <circle cx="24" cy="25" r="5.5" fill="#B91C1C" stroke="#FEF08A" stroke-width="1.4"/>
        </svg>`;
      }

      let art = '';
      if (type === 'ruby') {
        art = `
          <rect x="20" y="6" width="8" height="5" rx="1.5" fill="#E5C158"/>
          <circle cx="24" cy="26" r="15" fill="#C81E2B" stroke="#F5D59B" stroke-width="1.8"/>
          <path d="M11 25 Q24 32 37 25" fill="none" stroke="#FDE68A" stroke-width="1.8" opacity="0.8"/>
          <ellipse cx="18" cy="20" rx="4.2" ry="2.4" transform="rotate(-32 18 20)" fill="rgba(255,255,255,0.55)"/>
        `;
      } else if (type === 'pine') {
        art = `
          <polygon points="24,7 13,21 35,21" fill="#16A34A" stroke="#BBF7D0" stroke-width="1.4"/>
          <polygon points="24,15 10,30 38,30" fill="#15803D" stroke="#BBF7D0" stroke-width="1.4"/>
          <polygon points="24,23 8,38 40,38" fill="#166534" stroke="#BBF7D0" stroke-width="1.4"/>
          <rect x="21" y="38" width="6" height="5" rx="1" fill="#78350F"/>
          <circle cx="24" cy="7" r="2.8" fill="#FDE047"/>
        `;
      } else if (type === 'bell') {
        art = `
          <path d="M24 9 C16 9 13 17 12 27 L8 34 L40 34 L36 27 C35 17 32 9 24 9 Z" fill="#EAB308" stroke="#FEF9C3" stroke-width="1.8"/>
          <circle cx="24" cy="37" r="4" fill="#B45309" stroke="#FEF08A" stroke-width="1.2"/>
          <path d="M16 11 L32 11" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>
          <circle cx="24" cy="11" r="3" fill="#EF4444"/>
        `;
      } else if (type === 'snow') {
        art = `
          <g stroke="#BAE6FD" stroke-width="2.6" stroke-linecap="round">
            <line x1="24" y1="7" x2="24" y2="41"/>
            <line x1="9" y1="15.5" x2="39" y2="32.5"/>
            <line x1="9" y1="32.5" x2="39" y2="15.5"/>
            <polyline points="20,12 24,16 28,12" fill="none" stroke-width="1.8"/>
            <polyline points="20,36 24,32 28,36" fill="none" stroke-width="1.8"/>
          </g>
          <circle cx="24" cy="24" r="5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1.6"/>
        `;
      } else if (type === 'ginger') {
        art = `
          <polygon points="24,6 29,18 42,19 32,28 35,41 24,34 13,41 16,28 6,19 19,18" fill="#B45309" stroke="#FEF3C7" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="24" cy="24" r="3" fill="#FFFBEB"/>
          <circle cx="24" cy="16" r="1.6" fill="#EF4444"/>
          <circle cx="24" cy="31" r="1.6" fill="#22C55E"/>
        `;
      } else {
        // mint peppermint swirl
        art = `
          <circle cx="24" cy="24" r="15" fill="#FFF7ED" stroke="#FB7185" stroke-width="2.2"/>
          <path d="M24 9 A15 15 0 0 1 38 19 L24 24 Z" fill="#E11D48"/>
          <path d="M38 29 A15 15 0 0 1 24 39 L24 24 Z" fill="#E11D48"/>
          <path d="M10 19 A15 15 0 0 1 20 9.5 L24 24 Z" fill="#E11D48"/>
          <path d="M10 29 A15 15 0 0 0 20 38.5 L24 24 Z" fill="#E11D48"/>
          <circle cx="24" cy="24" r="4.5" fill="#FFFDF9" stroke="#E11D48" stroke-width="1.4"/>
        `;
      }

      return `<svg viewBox="0 0 48 48" width="100%" height="100%">${art}${badge}</svg>`;
    }

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n13-canvas"></canvas>
      <div class="arc2-inner" style="max-width:980px;">
        <div class="arc2-eyebrow">Christmas Gift III · Node 13 Puzzle Adventure</div>
        <h1 class="arc2-title">Starlight Ornament Cascade</h1>
        <p class="arc2-subtitle">Swap adjacent Christmas ornaments to shatter frosted windowpanes, craft dazzling holiday power-ups, and deliver sealed Christmas Eve letters across <strong>3 cozy chapters</strong>.</p>

        <div class="n13-cabinet" id="n13-cabinet">
          <!-- LEFT SIDEBAR -->
          <div class="n13-sidebar">
            <div class="n13-panel">
              <div class="n13-kicker" id="n13-chap-kicker">Chapter I of III</div>
              <div class="n13-chapter-name" id="n13-chap-name">Frosted Windowpane</div>
              <div class="n13-chapter-dots" id="n13-chap-dots">
                <span class="n13-chap-dot active"></span>
                <span class="n13-chap-dot"></span>
                <span class="n13-chap-dot"></span>
              </div>
            </div>

            <div class="n13-stats-pair">
              <div class="n13-stat-tile">
                <div class="n13-kicker">Moves Left</div>
                <div class="n13-stat-num" id="n13-moves">22</div>
              </div>
              <div class="n13-stat-tile">
                <div class="n13-kicker">Score</div>
                <div class="n13-stat-num" id="n13-score">0</div>
              </div>
            </div>

            <div class="n13-panel">
              <div class="n13-kicker">Chapter Objectives</div>
              <div class="n13-goal-list" id="n13-goal-list"></div>
            </div>

            <div class="n13-panel">
              <div class="n13-kicker">Festive Power-Ups</div>
              <div class="n13-legend-item">
                <span class="n13-legend-dot" style="color:#FEF08A;font-weight:800;font-size:0.75rem;">↔</span>
                <span><strong>Match 4</strong> → Candy Blaster (clears full line)</span>
              </div>
              <div class="n13-legend-item">
                <span class="n13-legend-dot">${pieceSVG('ruby', 'bomb')}</span>
                <span><strong>L / T Shape</strong> → Velvet Gift Bomb (3×3 blast)</span>
              </div>
              <div class="n13-legend-item">
                <span class="n13-legend-dot">${pieceSVG('star', 'star')}</span>
                <span><strong>Match 5</strong> → North Star (clears entire color!)</span>
              </div>
            </div>

            <button type="button" class="n13-mini-btn" id="n13-restart-chap">Restart Chapter</button>
          </div>

          <!-- RIGHT 7x7 MATCH-3 BOARD -->
          <div class="n13-board-wrap">
            <div class="n13-combo-banner" id="n13-combo-banner">Swap any two neighboring ornaments — click or drag!</div>
            <div class="n13-board-frame" id="n13-board-frame">
              <div class="n13-grid" id="n13-grid"></div>
              <div class="n13-fx-overlay" id="n13-fx"></div>
            </div>
          </div>

          <!-- CHAPTER INTRO / CLEAR / VICTORY / RETRY OVERLAY -->
          <div class="n13-overlay" id="n13-overlay">
            <div class="n13-kicker" id="n13-ov-kicker">Christmas Match-3 Adventure · 3 Chapters</div>
            <div class="n13-ov-title" id="n13-ov-title">Chapter I · Frosted Windowpane</div>
            <div class="n13-ov-desc" id="n13-ov-desc">Match 3 or more ornaments to shatter frosted ice tiles. Chain matches of 4 or 5 to forge Candy Blasters, Velvet Gift Bombs, and Prismatic North Stars — you can even swap two power-ups together for mega combos!</div>
            <div class="n13-ov-actions" id="n13-ov-actions">
              <button type="button" class="n13-cta-btn" id="n13-ov-primary">Begin Chapter I</button>
              <button type="button" class="n13-cta-btn vinyl-prize" id="n13-ov-lounge" style="display:none;">Enter Christmas Vinyl Lounge →</button>
            </div>
          </div>
        </div>

        <!-- POST-VICTORY PRIZE STAGE: THE CHRISTMAS VINYL LOUNGE -->
        <div class="n13-lounge-stage hidden" id="n13-lounge-stage">
          <div class="n13-turntable-wrap">
            <div class="n13-deck">
              <div class="n13-vinyl" id="n13-vinyl">
                <div class="n13-vinyl-label">
                  <span>WINTER</span>
                  <strong>EDITION</strong>
                  <span style="font-size:0.55rem;opacity:0.8;">33 RPM</span>
                </div>
              </div>
              <svg class="n13-tonearm" id="n13-tonearm" viewBox="0 0 68 145">
                <circle cx="54" cy="14" r="10" fill="#D4AF37" stroke="#FAF3E8" stroke-width="1.5"/>
                <path d="M54 24 L42 108 L26 128" fill="none" stroke="#DFC06E" stroke-width="4" stroke-linecap="round"/>
                <rect x="18" y="122" width="16" height="10" rx="2" fill="#9E1B2B" stroke="#DFC06E" stroke-width="1.5" transform="rotate(28 26 127)"/>
              </svg>
            </div>

            <div style="text-align:left;">
              <div class="n13-kicker" style="margin-bottom:4px;">Starlight Cascade Prize Lounge</div>
              <div style="font-family:'Playfair Display',serif;font-size:1.55rem;font-weight:700;color:#FAF3E8;margin-bottom:0.75rem;">The Christmas Vinyl Lounge</div>
              <div class="n13-liner-tracks">
                ${VINYL_TRACKS.map((t, i) => `
                  <div class="n13-track-item" data-track="${i}">
                    <div>
                      <div style="font-family:'Playfair Display',serif;font-weight:600;font-size:0.96rem;color:#FAF3E8;">${t.title}</div>
                      <div style="font-size:0.76rem;color:#C2A9AE;margin-top:0.2rem;">${t.note}</div>
                    </div>
                    <svg class="arc2-svg" style="color:#D4AF37;flex-shrink:0;" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                  </div>
                `).join('')}
              </div>
              <div class="arc2-status-bar" id="n13-vinyl-status" style="color:#DEC06B;text-align:left;margin-top:0.85rem;">Drop the brass needle on any side to hear your winter dedication.</div>
            </div>
          </div>
          <button type="button" class="n13-cta-btn ghost" id="n13-back-game">← Back to Starlight Cascade</button>
        </div>

        <div class="arc2-status-bar" id="n13-status" style="color:#DEC06B;">Complete all 3 Chapters to earn +800 MikeyCoins &amp; unlock the Christmas Vinyl Lounge!</div>
        <div style="display:none;margin-top:0.2rem;" id="n13-reopen-lounge-wrap">
          <button type="button" class="n13-cta-btn vinyl-prize" id="n13-reopen-lounge" style="padding:0.62rem 1.45rem;font-size:0.72rem;">Open Christmas Vinyl Lounge →</button>
        </div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n13-canvas'), 'snow');

    // DOM References
    const cabinetEl = container.querySelector('#n13-cabinet');
    const gridEl = container.querySelector('#n13-grid');
    const fxEl = container.querySelector('#n13-fx');
    const chapKickerEl = container.querySelector('#n13-chap-kicker');
    const chapNameEl = container.querySelector('#n13-chap-name');
    const chapDotsEl = container.querySelector('#n13-chap-dots');
    const movesEl = container.querySelector('#n13-moves');
    const scoreEl = container.querySelector('#n13-score');
    const goalListEl = container.querySelector('#n13-goal-list');
    const comboBannerEl = container.querySelector('#n13-combo-banner');
    const overlayEl = container.querySelector('#n13-overlay');
    const ovKickerEl = container.querySelector('#n13-ov-kicker');
    const ovTitleEl = container.querySelector('#n13-ov-title');
    const ovDescEl = container.querySelector('#n13-ov-desc');
    const ovPrimaryBtn = container.querySelector('#n13-ov-primary');
    const ovLoungeBtn = container.querySelector('#n13-ov-lounge');
    const restartBtn = container.querySelector('#n13-restart-chap');
    const statusEl = container.querySelector('#n13-status');
    const loungeStageEl = container.querySelector('#n13-lounge-stage');
    const backGameBtn = container.querySelector('#n13-back-game');
    const reopenWrapEl = container.querySelector('#n13-reopen-lounge-wrap');
    const reopenBtn = container.querySelector('#n13-reopen-lounge');

    // Game State
    let chapterIdx = 0;
    let totalScore = 0;
    let movesLeft = 22;
    let board = [];
    let iceGrid = [];
    let goalState = [];
    let selected = null;
    let busy = false;
    let dragOrigin = null;
    let hintTimer = null;
    let overlayAction = 'start-chapter';
    let lettersRemainingToSpawn = 0;

    const sleep = (ms) => new Promise(res => setTimeout(res, ms));
    const randType = () => PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];

    function cellCenterPct(r, c) {
      return {
        x: ((c + 0.5) / GRID_SIZE) * 100,
        y: ((r + 0.5) / GRID_SIZE) * 100
      };
    }

    function spawnShards(r, c, color, count = 8) {
      const pos = cellCenterPct(r, c);
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 24 + Math.random() * 44;
        const el = document.createElement('span');
        el.className = 'n13-shard';
        el.style.left = `${pos.x}%`;
        el.style.top = `${pos.y}%`;
        el.style.background = color;
        el.style.boxShadow = `0 0 8px ${color}`;
        el.style.setProperty('--sx', `${Math.cos(ang) * dist}px`);
        el.style.setProperty('--sy', `${Math.sin(ang) * dist}px`);
        fxEl.appendChild(el);
        setTimeout(() => el.remove(), 600);
      }
    }

    function spawnLaser(orientation, index) {
      const el = document.createElement('div');
      el.className = orientation === 'h' ? 'n13-laser-h' : 'n13-laser-v';
      const pct = ((index + 0.5) / GRID_SIZE) * 100;
      if (orientation === 'h') el.style.top = `${pct}%`;
      else el.style.left = `${pct}%`;
      fxEl.appendChild(el);
      setTimeout(() => el.remove(), 460);
    }

    function spawnBombRing(r, c) {
      const pos = cellCenterPct(r, c);
      const ring = document.createElement('div');
      ring.className = 'n13-bomb-ring';
      ring.style.left = `${pos.x}%`;
      ring.style.top = `${pos.y}%`;
      fxEl.appendChild(ring);
      setTimeout(() => ring.remove(), 540);
      cabinetEl.classList.remove('shake');
      void cabinetEl.offsetWidth;
      cabinetEl.classList.add('shake');
    }

    function spawnFloatText(r, c, text) {
      const pos = cellCenterPct(r, c);
      const el = document.createElement('div');
      el.className = 'n13-float-pop';
      el.style.left = `${pos.x}%`;
      el.style.top = `${pos.y}%`;
      el.textContent = text;
      fxEl.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }

    function updateSidebar() {
      const ch = CHAPTERS[chapterIdx];
      chapKickerEl.textContent = `Chapter ${ch.roman} of III`;
      chapNameEl.textContent = ch.name;
      Array.from(chapDotsEl.children).forEach((dot, i) => {
        dot.className = 'n13-chap-dot' + (i < chapterIdx ? ' done' : i === chapterIdx ? ' active' : '');
      });
      movesEl.textContent = String(movesLeft);
      movesEl.classList.toggle('low', movesLeft <= 5);
      scoreEl.textContent = totalScore.toLocaleString();

      goalListEl.innerHTML = goalState.map(g => {
        const done = g.current >= g.target;
        const iconHtml = g.type === 'ice'
          ? `<span style="width:16px;height:16px;border-radius:4px;background:rgba(186,230,253,0.45);border:1.5px solid #BAE6FD;display:inline-block;"></span>`
          : g.type === 'letter'
            ? `<span style="width:20px;height:20px;display:inline-flex;">${pieceSVG('letter', null)}</span>`
            : `<span style="width:20px;height:20px;display:inline-flex;">${pieceSVG(g.piece, null)}</span>`;
        return `
          <div class="n13-goal-row ${done ? 'done' : ''}">
            <span class="n13-goal-left">${iconHtml}<span>${g.label}</span></span>
            <span class="n13-goal-badge">${done ? '✓' : `${g.current} / ${g.target}`}</span>
          </div>
        `;
      }).join('');
    }

    function clearHints() {
      if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
      gridEl.querySelectorAll('.n13-cell.hint').forEach(el => el.classList.remove('hint'));
    }

    function scheduleHint() {
      clearHints();
      if (busy || !overlayEl.classList.contains('hidden')) return;
      hintTimer = setTimeout(() => {
        const move = findAnyValidMove();
        if (!move) return;
        const c1 = gridEl.querySelector(`[data-r="${move[0][0]}"][data-c="${move[0][1]}"]`);
        const c2 = gridEl.querySelector(`[data-r="${move[1][0]}"][data-c="${move[1][1]}"]`);
        if (c1) c1.classList.add('hint');
        if (c2) c2.classList.add('hint');
      }, 6000);
    }

    function renderBoard(animateDrops = false) {
      const ch = CHAPTERS[chapterIdx];
      gridEl.innerHTML = '';
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const cell = document.createElement('div');
          const isSel = selected && selected.r === r && selected.c === c;
          const isChimney = ch.letters > 0 && r === GRID_SIZE - 1;
          cell.className = 'n13-cell'
            + (iceGrid[r][c] ? ' ice' : '')
            + (isChimney ? ' chimney-exit' : '')
            + (isSel ? ' selected' : '');
          cell.dataset.r = r;
          cell.dataset.c = c;

          const p = board[r][c];
          if (p) {
            const pEl = document.createElement('div');
            pEl.className = 'n13-piece'
              + (p.special ? ` sp-${p.special}` : '')
              + (animateDrops && p.justDropped ? ' drop-in' : '');
            pEl.innerHTML = pieceSVG(p.type, p.special);
            cell.appendChild(pEl);
            p.justDropped = false;
          }

          cell.addEventListener('pointerdown', (e) => {
            if (busy || !overlayEl.classList.contains('hidden')) return;
            dragOrigin = { r, c, x: e.clientX, y: e.clientY };
            handleCellTap(r, c);
          });

          gridEl.appendChild(cell);
        }
      }
      scheduleHint();
    }

    // Drag-to-swap support on the grid (auto-cleans window listeners on unmount)
    const onPointerMove = (e) => {
      if (!document.body.contains(gridEl)) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        return;
      }
      if (!dragOrigin || busy) return;
      const dx = e.clientX - dragOrigin.x;
      const dy = e.clientY - dragOrigin.y;
      if (Math.hypot(dx, dy) < 24) return;
      const nr = dragOrigin.r + (Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 1 : -1) : 0);
      const nc = dragOrigin.c + (Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : -1) : 0);
      const from = { r: dragOrigin.r, c: dragOrigin.c };
      dragOrigin = null;
      if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
        selected = null;
        attemptSwap(from.r, from.c, nr, nc);
      }
    };
    const onPointerUp = () => {
      if (!document.body.contains(gridEl)) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        return;
      }
      dragOrigin = null;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    function handleCellTap(r, c) {
      if (busy) return;
      if (!selected) {
        selected = { r, c };
        renderBoard(false);
        playChime(520, 'sine', 0.08, 0.035);
        return;
      }
      if (selected.r === r && selected.c === c) {
        selected = null;
        renderBoard(false);
        return;
      }
      const dist = Math.abs(selected.r - r) + Math.abs(selected.c - c);
      if (dist === 1) {
        const sr = selected.r, sc = selected.c;
        selected = null;
        attemptSwap(sr, sc, r, c);
      } else {
        selected = { r, c };
        renderBoard(false);
        playChime(520, 'sine', 0.08, 0.035);
      }
    }

    function findMatchGroups() {
      const hRuns = [];
      const vRuns = [];

      for (let r = 0; r < GRID_SIZE; r++) {
        let c = 0;
        while (c < GRID_SIZE) {
          const p = board[r][c];
          if (!p || p.type === 'letter' || p.type === 'star') { c++; continue; }
          let end = c + 1;
          while (end < GRID_SIZE && board[r][end] && board[r][end].type === p.type) end++;
          if (end - c >= 3) {
            const cells = [];
            for (let k = c; k < end; k++) cells.push([r, k]);
            hRuns.push({ type: p.type, cells, dir: 'h' });
          }
          c = end;
        }
      }

      for (let c = 0; c < GRID_SIZE; c++) {
        let r = 0;
        while (r < GRID_SIZE) {
          const p = board[r][c];
          if (!p || p.type === 'letter' || p.type === 'star') { r++; continue; }
          let end = r + 1;
          while (end < GRID_SIZE && board[end][c] && board[end][c].type === p.type) end++;
          if (end - r >= 3) {
            const cells = [];
            for (let k = r; k < end; k++) cells.push([k, c]);
            vRuns.push({ type: p.type, cells, dir: 'v' });
          }
          r = end;
        }
      }

      // Merge intersecting same-type runs into L/T clusters
      const groups = [];
      const usedV = new Set();
      for (const h of hRuns) {
        const set = new Map(h.cells.map(([r, c]) => [`${r},${c}`, [r, c]]));
        let merged = false;
        vRuns.forEach((v, vi) => {
          if (usedV.has(vi) || v.type !== h.type) return;
          if (v.cells.some(([r, c]) => set.has(`${r},${c}`))) {
            usedV.add(vi);
            merged = true;
            v.cells.forEach(([r, c]) => set.set(`${r},${c}`, [r, c]));
          }
        });
        groups.push({ type: h.type, cells: Array.from(set.values()), shape: merged ? 'lt' : 'h', len: h.cells.length });
      }
      vRuns.forEach((v, vi) => {
        if (!usedV.has(vi)) {
          groups.push({ type: v.type, cells: v.cells, shape: 'v', len: v.cells.length });
        }
      });

      return groups;
    }

    function findAnyValidMove() {
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const p = board[r][c];
          if (!p) continue;
          const dirs = [[0, 1], [1, 0]];
          for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr >= GRID_SIZE || nc >= GRID_SIZE) continue;
            const q = board[nr][nc];
            if (!q) continue;
            // Two specials or a star with any non-letter piece is always valid
            if ((p.special === 'star' && q.type !== 'letter') || (q.special === 'star' && p.type !== 'letter')) {
              return [[r, c], [nr, nc]];
            }
            if (p.special && q.special && p.type !== 'letter' && q.type !== 'letter') {
              return [[r, c], [nr, nc]];
            }
            // Test swap
            board[r][c] = q; board[nr][nc] = p;
            const hasMatch = findMatchGroups().length > 0;
            board[r][c] = p; board[nr][nc] = q;
            if (hasMatch) return [[r, c], [nr, nc]];
          }
        }
      }
      return null;
    }

    function recordClearGoal(r, c, piece) {
      if (iceGrid[r][c]) {
        iceGrid[r][c] = false;
        spawnShards(r, c, '#BAE6FD', 9);
        const iceGoal = goalState.find(g => g.type === 'ice');
        if (iceGoal && iceGoal.current < iceGoal.target) iceGoal.current++;
      }
      if (piece) {
        const pGoal = goalState.find(g => g.type === 'piece' && g.piece === piece.type);
        if (pGoal && pGoal.current < pGoal.target) pGoal.current++;
      }
    }

    function collectSpecialChain(initialCoords) {
      const toClear = new Map();
      const queue = [];

      const enqueue = (r, c) => {
        if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return;
        const key = `${r},${c}`;
        if (toClear.has(key)) return;
        const p = board[r][c];
        if (p && p.type === 'letter') return; // letters cannot be destroyed, only delivered
        toClear.set(key, [r, c]);
        if (p && p.special) queue.push([r, c, p]);
      };

      initialCoords.forEach(([r, c]) => enqueue(r, c));

      while (queue.length > 0) {
        const [r, c, p] = queue.shift();
        if (p.special === 'line-h') {
          spawnLaser('h', r);
          playChime(880, 'triangle', 0.25, 0.065);
          for (let cc = 0; cc < GRID_SIZE; cc++) enqueue(r, cc);
        } else if (p.special === 'line-v') {
          spawnLaser('v', c);
          playChime(880, 'triangle', 0.25, 0.065);
          for (let rr = 0; rr < GRID_SIZE; rr++) enqueue(rr, c);
        } else if (p.special === 'bomb') {
          spawnBombRing(r, c);
          playChord([261.63, 329.63, 392], 'sawtooth', 0.045);
          for (let rr = r - 1; rr <= r + 1; rr++) {
            for (let cc = c - 1; cc <= c + 1; cc++) enqueue(rr, cc);
          }
        } else if (p.special === 'star') {
          const targetColor = randType();
          spawnBombRing(r, c);
          playChord([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.06);
          for (let rr = 0; rr < GRID_SIZE; rr++) {
            for (let cc = 0; cc < GRID_SIZE; cc++) {
              if (board[rr][cc] && board[rr][cc].type === targetColor) enqueue(rr, cc);
            }
          }
        }
      }

      return Array.from(toClear.values());
    }

    async function resolveGravityAndLetters() {
      const ch = CHAPTERS[chapterIdx];
      let deliveredAny = false;

      // Check bottom row for Wax-Sealed Letters
      if (ch.letters > 0) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (board[GRID_SIZE - 1][c] && board[GRID_SIZE - 1][c].type === 'letter') {
            board[GRID_SIZE - 1][c] = null;
            deliveredAny = true;
            spawnShards(GRID_SIZE - 1, c, '#FEF08A', 14);
            spawnFloatText(GRID_SIZE - 1, c, 'LETTER DELIVERED!');
            playChord([587.33, 739.99, 880, 1174.66], 'triangle', 0.065);
            const lg = goalState.find(g => g.type === 'letter');
            if (lg && lg.current < lg.target) lg.current++;
            totalScore += 250;
          }
        }
      }

      // Gravity fall column by column
      for (let c = 0; c < GRID_SIZE; c++) {
        let writeRow = GRID_SIZE - 1;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
          if (board[r][c]) {
            if (r !== writeRow) {
              board[writeRow][c] = board[r][c];
              board[writeRow][c].justDropped = true;
              board[r][c] = null;
            }
            writeRow--;
          }
        }
        // Fill empty top slots
        for (let r = writeRow; r >= 0; r--) {
          if (lettersRemainingToSpawn > 0 && r === 0 && (c === 1 || c === 3 || c === 5)) {
            board[r][c] = { type: 'letter', special: null, justDropped: true };
            lettersRemainingToSpawn--;
          } else {
            board[r][c] = { type: randType(), special: null, justDropped: true };
          }
        }
      }

      updateSidebar();
      renderBoard(true);
      await sleep(270);

      // Re-check bottom row if a letter just fell to row 6
      if (ch.letters > 0) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (board[GRID_SIZE - 1][c] && board[GRID_SIZE - 1][c].type === 'letter') {
            await resolveGravityAndLetters();
            return;
          }
        }
      }
      if (deliveredAny) updateSidebar();
    }

    async function processCascades(swapFocus = null) {
      let cascade = 0;
      while (true) {
        const groups = findMatchGroups();
        if (groups.length === 0) break;
        cascade++;

        const spawns = [];
        const rawCoords = [];

        for (const g of groups) {
          g.cells.forEach(([r, c]) => rawCoords.push([r, c]));
          // Determine special spawn if group >= 4
          let spType = null;
          if (g.shape !== 'lt' && g.len >= 5) spType = 'star';
          else if (g.shape === 'lt') spType = 'bomb';
          else if (g.len === 4) spType = g.shape === 'h' ? 'line-v' : 'line-h';

          if (spType) {
            let anchor = g.cells[Math.floor(g.cells.length / 2)];
            if (swapFocus) {
              const hit = g.cells.find(([r, c]) => (r === swapFocus.r1 && c === swapFocus.c1) || (r === swapFocus.r2 && c === swapFocus.c2));
              if (hit) anchor = hit;
            }
            spawns.push({ r: anchor[0], c: anchor[1], type: spType === 'star' ? 'star' : g.type, special: spType });
          }
        }

        const allCleared = collectSpecialChain(rawCoords);

        // Animate popping cells
        allCleared.forEach(([r, c]) => {
          const pieceEl = gridEl.querySelector(`[data-r="${r}"][data-c="${c}"] .n13-piece`);
          if (pieceEl) pieceEl.classList.add('pop-clear');
        });

        const baseFreq = 440 * Math.pow(1.12, Math.min(7, cascade - 1));
        playChord([baseFreq, baseFreq * 1.25], 'triangle', 0.055);

        await sleep(220);

        const spawnMap = new Map(spawns.map(s => [`${s.r},${s.c}`, s]));
        for (const [r, c] of allCleared) {
          const p = board[r][c];
          if (p) {
            spawnShards(r, c, PIECE_COLORS[p.type] || '#FEF08A', 6);
            recordClearGoal(r, c, p);
          }
          board[r][c] = null;
        }

        // Place newly forged special power-ups
        for (const s of spawnMap.values()) {
          board[s.r][s.c] = { type: s.type, special: s.special, justDropped: false };
          spawnFloatText(s.r, s.c, s.special === 'star' ? 'NORTH STAR!' : s.special === 'bomb' ? 'GIFT BOMB!' : 'CANDY BLASTER!');
          playChord([659.25, 880, 1046.5], 'sine', 0.06);
        }

        const pts = allCleared.length * 25 * cascade;
        totalScore += pts;
        if (allCleared.length > 0) {
          const mid = allCleared[Math.floor(allCleared.length / 2)];
          spawnFloatText(mid[0], mid[1], cascade > 1 ? `CASCADE x${cascade}! +${pts}` : `+${pts}`);
        }
        comboBannerEl.textContent = cascade > 1
          ? `Sparkling Cascade x${cascade}! (+${pts} pts)`
          : `Matched ${allCleared.length} ornaments (+${pts} pts)`;

        updateSidebar();
        await resolveGravityAndLetters();
        swapFocus = null;
      }

      // Check deadlock shuffle
      if (!isChapterComplete() && movesLeft > 0 && !findAnyValidMove()) {
        comboBannerEl.textContent = 'Starlight Reshuffle — fresh winter ornaments swirled!';
        playChord([523.25, 659.25, 783.99], 'sine', 0.05);
        shuffleBoardSafe();
        renderBoard(true);
        await sleep(280);
      }
    }

    async function triggerSpecialCombo(r1, c1, r2, c2, p1, p2) {
      const coords = [];
      let label = 'MEGA COMBO!';

      if (p1.special === 'star' && p2.special === 'star') {
        label = 'MIDNIGHT MIRACLE!';
        spawnBombRing(r2, c2);
        for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) coords.push([r, c]);
      } else if (p1.special === 'star' || p2.special === 'star') {
        const other = p1.special === 'star' ? p2 : p1;
        label = 'NORTH STAR AURORA!';
        spawnBombRing(r2, c2);
        coords.push([r1, c1], [r2, c2]);
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            if (board[r][c] && board[r][c].type === other.type) {
              coords.push([r, c]);
              spawnShards(r, c, '#FEF08A', 8);
            }
          }
        }
      } else if (p1.special === 'bomb' && p2.special === 'bomb') {
        label = '5×5 GIFT SUPERNOVA!';
        spawnBombRing(r2, c2);
        for (let rr = r2 - 2; rr <= r2 + 2; rr++) {
          for (let cc = c2 - 2; cc <= c2 + 2; cc++) {
            if (rr >= 0 && rr < GRID_SIZE && cc >= 0 && cc < GRID_SIZE) coords.push([rr, cc]);
          }
        }
      } else if ((p1.special === 'bomb' && (p2.special === 'line-h' || p2.special === 'line-v')) ||
        (p2.special === 'bomb' && (p1.special === 'line-h' || p1.special === 'line-v'))) {
        label = 'GRAND CROSS BLAST!';
        spawnBombRing(r2, c2);
        for (let d = -1; d <= 1; d++) {
          if (r2 + d >= 0 && r2 + d < GRID_SIZE) {
            spawnLaser('h', r2 + d);
            for (let cc = 0; cc < GRID_SIZE; cc++) coords.push([r2 + d, cc]);
          }
          if (c2 + d >= 0 && c2 + d < GRID_SIZE) {
            spawnLaser('v', c2 + d);
            for (let rr = 0; rr < GRID_SIZE; rr++) coords.push([rr, c2 + d]);
          }
        }
      } else {
        label = 'DOUBLE CANDY CROSS!';
        spawnLaser('h', r2);
        spawnLaser('v', c2);
        for (let i = 0; i < GRID_SIZE; i++) {
          coords.push([r2, i], [i, c2]);
        }
      }

      comboBannerEl.textContent = label;
      spawnFloatText(r2, c2, label);
      playChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 'triangle', 0.07);

      const allCleared = collectSpecialChain(coords);
      allCleared.forEach(([r, c]) => {
        const pieceEl = gridEl.querySelector(`[data-r="${r}"][data-c="${c}"] .n13-piece`);
        if (pieceEl) pieceEl.classList.add('pop-clear');
      });
      await sleep(250);

      for (const [r, c] of allCleared) {
        const p = board[r][c];
        if (p && p.type !== 'letter') {
          spawnShards(r, c, PIECE_COLORS[p.type] || '#FEF08A', 7);
          recordClearGoal(r, c, p);
          board[r][c] = null;
        }
      }
      totalScore += allCleared.length * 40;
      updateSidebar();
      await resolveGravityAndLetters();
      await processCascades();
    }

    async function attemptSwap(r1, c1, r2, c2) {
      if (busy) return;
      const p1 = board[r1][c1];
      const p2 = board[r2][c2];
      if (!p1 || !p2) return;

      busy = true;
      clearHints();

      // Special combo or North Star swap?
      const isStarSwap = (p1.special === 'star' && p2.type !== 'letter') || (p2.special === 'star' && p1.type !== 'letter');
      const isDoubleSpecial = Boolean(p1.special && p2.special && p1.type !== 'letter' && p2.type !== 'letter');

      if (isStarSwap || isDoubleSpecial) {
        movesLeft--;
        updateSidebar();
        await triggerSpecialCombo(r1, c1, r2, c2, p1, p2);
        checkChapterOutcome();
        busy = false;
        scheduleHint();
        return;
      }

      // Standard swap
      board[r1][c1] = p2;
      board[r2][c2] = p1;
      renderBoard(false);

      const matches = findMatchGroups();
      if (matches.length === 0) {
        // Invalid swap — bounce back!
        playChime(190, 'sine', 0.14, 0.045);
        await sleep(160);
        board[r1][c1] = p1;
        board[r2][c2] = p2;
        renderBoard(false);
        const cA = gridEl.querySelector(`[data-r="${r1}"][data-c="${c1}"] .n13-piece`);
        const cB = gridEl.querySelector(`[data-r="${r2}"][data-c="${c2}"] .n13-piece`);
        if (cA) cA.classList.add('invalid-wiggle');
        if (cB) cB.classList.add('invalid-wiggle');
        busy = false;
        scheduleHint();
        return;
      }

      movesLeft--;
      updateSidebar();
      await sleep(120);
      await processCascades({ r1, c1, r2, c2 });
      checkChapterOutcome();
      busy = false;
      scheduleHint();
    }

    function isChapterComplete() {
      return goalState.every(g => g.current >= g.target);
    }

    function checkChapterOutcome() {
      if (isChapterComplete()) {
        const moveBonus = movesLeft * 50;
        totalScore += moveBonus;
        updateSidebar();
        playChord([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.075);

        if (chapterIdx < CHAPTERS.length - 1) {
          const nextCh = CHAPTERS[chapterIdx + 1];
          overlayAction = 'next-chapter';
          ovKickerEl.textContent = `Chapter ${CHAPTERS[chapterIdx].roman} Complete · +${moveBonus} Move Bonus`;
          ovTitleEl.textContent = `Up Next: ${nextCh.name}`;
          ovDescEl.textContent = nextCh.desc;
          ovPrimaryBtn.textContent = `Begin Chapter ${nextCh.roman}`;
          ovPrimaryBtn.classList.remove('ghost');
          ovLoungeBtn.style.display = 'none';
          overlayEl.classList.remove('hidden');
        } else {
          // ALL 3 CHAPTERS BEATEN!
          localStorage.setItem('n13_cascade_won', '1');
          const rewarded = awardCoinsOnce('n13_cascade_bonus', 800, 'Node 13: Starlight Ornament Cascade');
          if (window.NodeEngine && typeof window.NodeEngine.unlockAchievement === 'function') {
            window.NodeEngine.unlockAchievement(13, 'frost_jeweler', '✨ Starlight Jeweler', 'Completed all 3 chapters of Starlight Ornament Cascade', '✨');
          }
          overlayAction = 'replay-all';
          ovKickerEl.textContent = `All 3 Chapters Complete · Final Score ${totalScore.toLocaleString()}`;
          ovTitleEl.textContent = 'Starlight Jeweler!';
          ovDescEl.innerHTML = `You shattered every frost pane, crafted dazzling holiday combos, and delivered every midnight Christmas letter. Your cozy <strong>Christmas Vinyl Lounge</strong> prize is unlocked!`;
          ovPrimaryBtn.textContent = 'Play Again from Chapter I';
          ovPrimaryBtn.classList.add('ghost');
          ovLoungeBtn.style.display = 'inline-flex';
          reopenWrapEl.style.display = 'block';
          statusEl.textContent = rewarded
            ? 'All 3 Chapters mastered! +800 MikeyCoins awarded — enter the Christmas Vinyl Lounge!'
            : `All 3 Chapters complete! Final Score: ${totalScore.toLocaleString()}.`;
          overlayEl.classList.remove('hidden');
        }
      } else if (movesLeft <= 0) {
        playChime(196, 'sine', 0.35, 0.065);
        overlayAction = 'retry-chapter';
        ovKickerEl.textContent = `Chapter ${CHAPTERS[chapterIdx].roman} · Out of Moves`;
        ovTitleEl.textContent = 'Almost There — Try Again!';
        ovDescEl.textContent = 'Tip: Match 4 in a line for Candy Blasters or make L/T shapes for Gift Bombs to clear stubborn frost tiles much faster!';
        ovPrimaryBtn.textContent = `Retry Chapter ${CHAPTERS[chapterIdx].roman}`;
        ovPrimaryBtn.classList.remove('ghost');
        ovLoungeBtn.style.display = localStorage.getItem('n13_cascade_won') === '1' ? 'inline-flex' : 'none';
        overlayEl.classList.remove('hidden');
      }
    }

    function shuffleBoardSafe() {
      const normals = [];
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (board[r][c] && board[r][c].type !== 'letter' && !board[r][c].special) {
            normals.push(board[r][c].type);
          }
        }
      }
      for (let tries = 0; tries < 25; tries++) {
        for (let i = normals.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [normals[i], normals[j]] = [normals[j], normals[i]];
        }
        let idx = 0;
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            if (board[r][c] && board[r][c].type !== 'letter' && !board[r][c].special) {
              board[r][c].type = normals[idx++];
            }
          }
        }
        if (findMatchGroups().length === 0 && findAnyValidMove()) return;
      }
    }

    function setupChapter(idx) {
      chapterIdx = idx;
      const ch = CHAPTERS[idx];
      movesLeft = ch.moves;
      selected = null;
      busy = false;
      goalState = ch.goals.map(g => ({ ...g, current: 0 }));

      iceGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
      ch.iceCoords.forEach(([r, c]) => { iceGrid[r][c] = true; });

      // Generate initial board with zero immediate matches and at least 1 valid move
      board = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          let t = randType();
          let guard = 0;
          while (guard < 20 && (
            (c >= 2 && board[r][c - 1]?.type === t && board[r][c - 2]?.type === t) ||
            (r >= 2 && board[r - 1][c]?.type === t && board[r - 2][c]?.type === t)
          )) {
            t = randType();
            guard++;
          }
          board[r][c] = { type: t, special: null, justDropped: false };
        }
      }

      // Place initial letters on top row in Chapter III
      lettersRemainingToSpawn = ch.letters;
      if (ch.letters > 0) {
        const cols = [1, 3, 5];
        for (let i = 0; i < Math.min(2, ch.letters); i++) {
          board[0][cols[i]] = { type: 'letter', special: null, justDropped: false };
          lettersRemainingToSpawn--;
        }
      }

      if (!findAnyValidMove()) shuffleBoardSafe();
      comboBannerEl.textContent = `Chapter ${ch.roman}: ${ch.name} — Match ornaments to complete all goals!`;
      updateSidebar();
      renderBoard(false);
    }

    function openVinylLounge() {
      clearHints();
      cabinetEl.style.display = 'none';
      reopenWrapEl.style.display = 'none';
      loungeStageEl.classList.remove('hidden');
      playChord([523.25, 659.25, 783.99], 'triangle', 0.055);
      statusEl.textContent = 'Welcome to your Christmas Vinyl Lounge prize — spin any holiday dedication!';
    }

    function backToCascade() {
      loungeStageEl.classList.add('hidden');
      cabinetEl.style.display = 'grid';
      if (localStorage.getItem('n13_cascade_won') === '1') {
        reopenWrapEl.style.display = 'block';
      }
      scheduleHint();
    }

    // Vinyl Lounge Turntable Controls
    let spinTimeout = null;
    container.querySelectorAll('.n13-track-item').forEach(item => {
      item.addEventListener('click', () => {
        const idx = parseInt(item.dataset.track, 10);
        const t = VINYL_TRACKS[idx];
        container.querySelectorAll('.n13-track-item').forEach(el => el.classList.remove('active'));
        item.classList.add('active');
        container.querySelector('#n13-vinyl').classList.add('spinning');
        container.querySelector('#n13-tonearm').classList.add('engaged');
        container.querySelector('#n13-vinyl-status').textContent = `Now spinning: ${t.title}`;
        t.melody.forEach((freq, i) => playChime(freq, 'triangle', 0.34, 0.06, i * 0.24));

        if (spinTimeout) clearTimeout(spinTimeout);
        spinTimeout = setTimeout(() => {
          container.querySelector('#n13-vinyl')?.classList.remove('spinning');
          container.querySelector('#n13-tonearm')?.classList.remove('engaged');
        }, t.melody.length * 240 + 600);
      });
    });

    // Event Bindings
    ovPrimaryBtn.addEventListener('click', () => {
      overlayEl.classList.add('hidden');
      if (overlayAction === 'next-chapter') {
        setupChapter(chapterIdx + 1);
      } else if (overlayAction === 'retry-chapter') {
        setupChapter(chapterIdx);
      } else if (overlayAction === 'replay-all') {
        totalScore = 0;
        setupChapter(0);
      }
      scheduleHint();
    });

    restartBtn.addEventListener('click', () => {
      overlayEl.classList.add('hidden');
      setupChapter(chapterIdx);
    });

    ovLoungeBtn.addEventListener('click', openVinylLounge);
    reopenBtn.addEventListener('click', openVinylLounge);
    backGameBtn.addEventListener('click', backToCascade);

    // Initialize Chapter I behind briefing overlay
    setupChapter(0);
    if (localStorage.getItem('n13_cascade_won') === '1') {
      reopenWrapEl.style.display = 'block';
    }
    if (window.location.search.includes('lounge')) {
      openVinylLounge();
    }
  }

  /* ── NODE 14: CHRISTMAS #4 — THE REINDEER ICE COURIER (5-STAGE ICE-SLIDING PUZZLE + SNOWGLOBE PRIZE) ── */
  function buildNode14(container) {
    container.classList.add('theme-node14');

    /* 5 BFS-VERIFIED SOLVABLE ESCALATING WINTER PUZZLES */
    const LEVELS = [
      {
        num: 1, roman: 'I', name: 'Frosted Courtyard', par: 9,
        tip: 'Slide across gleaming ice until you bump into a pine tree or soft snow patch. Collect both Golden Presents and glide into the glowing Chimney!',
        grid: [
          '#########',
          '#S#.##..#',
          '#....##G#',
          '#...P...#',
          '#....P#.#',
          '##.G#.#.#',
          '#.#....E#',
          '#########'
        ]
      },
      {
        num: 2, roman: 'II', name: 'Cracked Pond', par: 14,
        tip: 'Watch out for Thin Cracked Ice! Sliding over it breaks it into icy water behind you — plan your path carefully so you do not trap yourself!',
        grid: [
          '##########',
          '#S.P##.G##',
          '#P.##.#..#',
          '#....C...#',
          '#.##...C.#',
          '#.CG#....#',
          '#GC.###CE#',
          '##########'
        ]
      },
      {
        num: 3, roman: 'III', name: 'Candy-Cane Portals', par: 14,
        tip: 'Slide into a swirling Candy-Cane Portal to teleport out of its twin while keeping your exact sliding direction!',
        grid: [
          '##########',
          '#S#1P#C..#',
          '#........#',
          '##G...1.##',
          '#...G.P#.#',
          '####GC..##',
          '##..#.#.E#',
          '##########'
        ]
      },
      {
        num: 4, roman: 'IV', name: 'Crystal Gatehouse', par: 15,
        tip: 'The glowing chimney is sealed behind an Ice Gate! Glide across the golden Crystal Key Switch to melt the gate open.',
        grid: [
          '##########',
          '#S.#K##C.#',
          '#...C#..##',
          '#..G#.#.C#',
          '##...#C.##',
          '#PP...#..#',
          '#.#.G...##',
          '###G...DE#',
          '##########'
        ]
      },
      {
        num: 5, roman: 'V', name: 'Grand Midnight Snowglobe', par: 24,
        tip: 'The ultimate winter challenge: combine Portals, Thin Ice, Snow Stops, and the Crystal Gate Switch to collect all 4 presents and reach the chimney!',
        grid: [
          '###########',
          '#S#C#.#.GC#',
          '#1#.G#.#.##',
          '##.CG#...##',
          '#..P.#..#.#',
          '#...#C....#',
          '#.1G.....##',
          '#K#.P##.DE#',
          '###########'
        ]
      }
    ];

    const SECRETS = [
      { title: 'Winter Secret I', text: "I usually spend my long days seeing ur pics because theyu're a big help for my mood, they make me improve" },
      { title: 'Winter Secret II', text: 'I got a whole list of silly videos between tiktok and insta that i wanted to send u but too shy to do it HAHAHAHA' },
      { title: 'Winter Secret III', text: 'I dreamed about you sometimes but damn those are too crazy to reveal to u +1200 mikeycoins' }
    ];

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n14-ambient"></canvas>
      <div class="arc2-inner" style="max-width:1000px;">
        <div class="arc2-eyebrow">Christmas Gift IV · Node 14 Brain-Teaser</div>
        <h1 class="arc2-title">The Reindeer Ice Courier</h1>
        <p class="arc2-subtitle">Guide your little reindeer across <strong>5 frozen snowglobe labyrinths</strong> using <strong>Arrow / WASD</strong> keys, swipes, or the crystal D-Pad. Collect every gift and melt the ice gates to reach the chimney!</p>

        <div class="n14-cabinet" id="n14-cabinet">
          <!-- LEFT CONTROL SIDEBAR -->
          <div class="n14-sidebar">
            <div class="n14-panel">
              <div class="n14-kicker" id="n14-stage-kicker">Stage I of V</div>
              <div class="n14-stage-title" id="n14-stage-name">Frosted Courtyard</div>
              <div class="n14-stage-dots" id="n14-stage-dots">
                <span class="n14-stage-dot active"></span>
                <span class="n14-stage-dot"></span>
                <span class="n14-stage-dot"></span>
                <span class="n14-stage-dot"></span>
                <span class="n14-stage-dot"></span>
              </div>
            </div>

            <div class="n14-stats-row">
              <div class="n14-stat-box">
                <div class="n14-kicker">Moves</div>
                <div class="n14-stat-val" id="n14-moves-val">0</div>
              </div>
              <div class="n14-stat-box">
                <div class="n14-kicker">Par</div>
                <div class="n14-stat-val" id="n14-par-val">9</div>
              </div>
              <div class="n14-stat-box">
                <div class="n14-kicker">Gifts</div>
                <div class="n14-stat-val" id="n14-gifts-val">0/2</div>
              </div>
            </div>

            <div class="n14-panel">
              <div class="n14-kicker">Winter Tile Guide</div>
              <div class="n14-legend-grid">
                <div class="n14-leg-chip"><span class="n14-leg-dot" style="background:#38BDF8;"></span>Ice (Slide)</div>
                <div class="n14-leg-chip"><span class="n14-leg-dot" style="background:#F8FAFC;"></span>Snow (Stop)</div>
                <div class="n14-leg-chip"><span class="n14-leg-dot" style="background:#7DD3FC;border-style:dashed;"></span>Thin Ice</div>
                <div class="n14-leg-chip"><span class="n14-leg-dot" style="background:#F43F5E;"></span>Portal Pair</div>
                <div class="n14-leg-chip"><span class="n14-leg-dot" style="background:#FACC15;"></span>Key Switch</div>
                <div class="n14-leg-chip"><span class="n14-leg-dot" style="background:#B91C1C;"></span>Chimney</div>
              </div>
            </div>

            <div class="n14-ctrl-row">
              <button type="button" class="n14-tool-btn" id="n14-undo-btn">↩ Undo (Z)</button>
              <button type="button" class="n14-tool-btn" id="n14-reset-btn">↻ Reset (R)</button>
              <button type="button" class="n14-tool-btn hint-btn" id="n14-hint-btn">✦ Firefly Hint (H)</button>
            </div>

            <div class="n14-dpad">
              <div></div>
              <button type="button" class="n14-dpad-btn" data-dir="U" aria-label="Up">▲</button>
              <div></div>
              <button type="button" class="n14-dpad-btn" data-dir="L" aria-label="Left">◀</button>
              <button type="button" class="n14-dpad-btn" data-dir="D" aria-label="Down">▼</button>
              <button type="button" class="n14-dpad-btn" data-dir="R" aria-label="Right">▶</button>
            </div>
          </div>

          <!-- RIGHT 60FPS FROZEN COURTYARD CANVAS -->
          <div class="n14-board-col">
            <div class="n14-hint-bar" id="n14-hint-bar">Collect all Golden Presents, then glide into the warm Chimney!</div>
            <div class="n14-canvas-wrap">
              <canvas id="n14-courier-canvas" width="640" height="520"></canvas>
            </div>
          </div>

          <!-- STAGE BRIEFING / VICTORY OVERLAY -->
          <div class="n14-overlay" id="n14-overlay">
            <div class="n14-kicker" id="n14-ov-kicker">5-Stage Winter Brain-Teaser</div>
            <div class="n14-ov-title" id="n14-ov-title">Stage I · Frosted Courtyard</div>
            <div class="n14-ov-desc" id="n14-ov-desc">Your little reindeer slides across frozen ice until hitting a pine tree or soft snow patch. Collect every Golden Present and glide into the glowing chimney — use <strong>Firefly Hint (H)</strong> if a puzzle ever stumps you!</div>
            <div class="n14-ov-actions">
              <button type="button" class="n14-cta-btn" id="n14-ov-primary">Start Stage I</button>
              <button type="button" class="n14-cta-btn snowglobe-prize" id="n14-ov-globe" style="display:none;">Open Crystal Snowglobe →</button>
            </div>
          </div>
        </div>

        <!-- POST-VICTORY PRIZE STAGE: VICTORIAN CRYSTAL SNOWGLOBE -->
        <div class="n14-globe-stage hidden" id="n14-globe-stage">
          <div class="n14-globe-assembly" id="n14-globe" role="button" tabindex="0" title="Click to shake the snowglobe!">
            <div class="n14-dome">
              <canvas id="n14-globe-canvas" width="260" height="260"></canvas>
              <svg class="n14-cottage-svg" viewBox="0 0 180 120">
                <ellipse cx="90" cy="110" rx="82" ry="12" fill="#E2ECF7"/>
                <polygon points="28,96 42,60 56,96" fill="#184336"/>
                <polygon points="124,96 140,54 156,96" fill="#14372C"/>
                <rect x="64" y="64" width="52" height="40" rx="2" fill="#5A3724" stroke="#E2C67C" stroke-width="1.2"/>
                <polygon points="56,66 90,34 124,66" fill="#8C232C" stroke="#F8FAFC" stroke-width="3" stroke-linejoin="round"/>
                <rect x="74" y="74" width="12" height="12" rx="1" fill="#FDE68A"/>
                <rect x="94" y="74" width="12" height="12" rx="1" fill="#FDE68A"/>
                <rect x="85" y="88" width="10" height="16" fill="#3B2316"/>
              </svg>
            </div>
            <div class="n14-base">BETTINA · WINTER 2026</div>
          </div>

          <button type="button" class="arc2-btn-secondary" id="n14-shake-btn">Shake Snowglobe (0 / 3)</button>

          <div class="n14-secrets-grid">
            ${SECRETS.map((s, i) => `
              <div class="n14-secret-pill" id="n14-secret-${i}">
                <div style="font-family:'Montserrat',sans-serif;font-size:0.64rem;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#E2C67C;margin-bottom:0.35rem;">${s.title}</div>
                <div style="font-family:'Playfair Display',serif;font-size:0.88rem;line-height:1.45;color:#E2E8F0;" id="n14-secret-text-${i}">Shake the globe to reveal…</div>
              </div>
            `).join('')}
          </div>

          <button type="button" class="n14-cta-btn ghost" id="n14-back-game">← Back to Reindeer Courier</button>
        </div>

        <div class="arc2-status-bar" id="n14-status" style="color:#BACFE8;">Solve all 5 Frozen Snowglobe Stages to earn +1,100 MikeyCoins &amp; unlock the Victorian Crystal Snowglobe!</div>
        <div style="display:none;margin-top:0.2rem;" id="n14-reopen-globe-wrap">
          <button type="button" class="n14-cta-btn snowglobe-prize" id="n14-reopen-globe" style="padding:0.62rem 1.45rem;font-size:0.72rem;">Open Victorian Crystal Snowglobe →</button>
        </div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n14-ambient'), 'snow');

    // DOM Refs
    const cabinetEl = container.querySelector('#n14-cabinet');
    const canvas = container.querySelector('#n14-courier-canvas');
    const ctx = canvas.getContext('2d');
    const stageKickerEl = container.querySelector('#n14-stage-kicker');
    const stageNameEl = container.querySelector('#n14-stage-name');
    const stageDotsEl = container.querySelector('#n14-stage-dots');
    const movesValEl = container.querySelector('#n14-moves-val');
    const parValEl = container.querySelector('#n14-par-val');
    const giftsValEl = container.querySelector('#n14-gifts-val');
    const hintBarEl = container.querySelector('#n14-hint-bar');
    const overlayEl = container.querySelector('#n14-overlay');
    const ovKickerEl = container.querySelector('#n14-ov-kicker');
    const ovTitleEl = container.querySelector('#n14-ov-title');
    const ovDescEl = container.querySelector('#n14-ov-desc');
    const ovPrimaryBtn = container.querySelector('#n14-ov-primary');
    const ovGlobeBtn = container.querySelector('#n14-ov-globe');
    const undoBtn = container.querySelector('#n14-undo-btn');
    const resetBtn = container.querySelector('#n14-reset-btn');
    const hintBtn = container.querySelector('#n14-hint-btn');
    const statusEl = container.querySelector('#n14-status');
    const globeStageEl = container.querySelector('#n14-globe-stage');
    const backGameBtn = container.querySelector('#n14-back-game');
    const reopenWrapEl = container.querySelector('#n14-reopen-globe-wrap');
    const reopenBtn = container.querySelector('#n14-reopen-globe');

    // Game State
    let levelIdx = 0;
    let totalMovesAll = 0;
    let overlayAction = 'start';
    let grid = [];
    let H = 8, W = 9;
    let gifts = [];
    let portals = [];
    let hasSwitch = false;
    let player = { r: 1, c: 1, vx: 1, vy: 1, dir: 'R', bump: 0 };
    let collectedSet = new Set();
    let gateUnlocked = true;
    let brokenSet = new Set();
    let moves = 0;
    let history = [];
    let slideQueue = [];
    let sliding = false;
    let hintArrow = null; // { dir, ttl }
    let particles = [];
    let animTime = 0;

    function setHintBar(msg, cls = '') {
      hintBarEl.className = 'n14-hint-bar' + (cls ? ' ' + cls : '');
      hintBarEl.textContent = msg;
    }

    function spawnBurst(gc, gr, color, count = 12, speed = 2.6) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 0.7 + Math.random() * speed;
        particles.push({
          gx: gc + 0.5, gy: gr + 0.5,
          vx: Math.cos(a) * s * 0.045,
          vy: Math.sin(a) * s * 0.045 - 0.02,
          r: 2 + Math.random() * 3.5,
          color, life: 1
        });
      }
    }

    function updateHUD() {
      const lv = LEVELS[levelIdx];
      stageKickerEl.textContent = `Stage ${lv.roman} of V`;
      stageNameEl.textContent = lv.name;
      Array.from(stageDotsEl.children).forEach((d, i) => {
        d.className = 'n14-stage-dot' + (i < levelIdx ? ' done' : i === levelIdx ? ' active' : '');
      });
      movesValEl.textContent = String(moves);
      parValEl.textContent = String(lv.par);
      giftsValEl.textContent = `${collectedSet.size}/${gifts.length}`;
    }

    function loadLevel(idx) {
      levelIdx = idx;
      const lv = LEVELS[idx];
      grid = lv.grid.map(row => row.split(''));
      H = grid.length;
      W = grid[0].length;
      gifts = [];
      portals = [];
      hasSwitch = false;
      let start = { r: 1, c: 1 };

      for (let r = 0; r < H; r++) {
        for (let c = 0; c < W; c++) {
          const ch = grid[r][c];
          if (ch === 'S') start = { r, c };
          else if (ch === 'G') gifts.push(`${r},${c}`);
          else if (ch === '1') portals.push([r, c]);
          else if (ch === 'K') hasSwitch = true;
        }
      }

      player = { r: start.r, c: start.c, vx: start.c, vy: start.r, dir: 'R', bump: 0 };
      collectedSet = new Set();
      gateUnlocked = !hasSwitch;
      brokenSet = new Set();
      moves = 0;
      history = [];
      slideQueue = [];
      sliding = false;
      hintArrow = null;
      particles = [];
      setHintBar(lv.tip);
      updateHUD();
    }

    // Live Client-Side BFS Firefly Hint Solver from current state
    function computeNextHint() {
      const giftIdxMap = new Map(gifts.map((k, i) => [k, i]));
      const allMask = (1 << gifts.length) - 1;
      let startMask = 0;
      collectedSet.forEach(k => { if (giftIdxMap.has(k)) startMask |= (1 << giftIdxMap.get(k)); });
      const initBroken = Array.from(brokenSet).sort().join('|');
      const startKey = `${player.r},${player.c},${startMask},${gateUnlocked ? 1 : 0},${initBroken}`;

      const queue = [{ r: player.r, c: player.c, mask: startMask, unl: gateUnlocked, broken: new Set(brokenSet), firstDir: null, depth: 0 }];
      const seen = new Set([startKey]);
      const dirs = [[-1, 0, 'U'], [1, 0, 'D'], [0, -1, 'L'], [0, 1, 'R']];

      let nodes = 0;
      while (queue.length > 0 && nodes < 18000) {
        const cur = queue.shift();
        nodes++;
        if (grid[cur.r][cur.c] === 'E' && cur.mask === allMask && cur.unl) {
          return cur.firstDir;
        }
        if (cur.depth >= 26) continue;

        for (const [dr, dc, dn] of dirs) {
          let nr = cur.r, nc = cur.c, nm = cur.mask, nu = cur.unl;
          const nb = new Set(cur.broken);
          let alive = true, moved = false, hops = 0;

          while (true) {
            const tr = nr + dr, tc = nc + dc;
            if (tr < 0 || tr >= H || tc < 0 || tc >= W) break;
            const cell = grid[tr][tc];
            if (cell === '#' || (cell === 'D' && !nu)) break;
            if (moved && grid[nr][nc] === 'C') nb.add(`${nr},${nc}`);
            if (cell === 'W' || (cell === 'C' && nb.has(`${tr},${tc}`))) { alive = false; break; }
            nr = tr; nc = tc; moved = true;
            const gKey = `${nr},${nc}`;
            if (giftIdxMap.has(gKey)) nm |= (1 << giftIdxMap.get(gKey));
            if (cell === 'K') nu = true;
            if (cell === 'E' && nm === allMask && nu) break;
            if (cell === 'P' || cell === 'S') break;
            if (cell === '1' && portals.length === 2) {
              hops++;
              if (hops > 4) { alive = false; break; }
              const [p0, p1] = portals;
              if (nr === p0[0] && nc === p0[1]) { nr = p1[0]; nc = p1[1]; }
              else { nr = p0[0]; nc = p0[1]; }
            }
          }
          if (!alive || !moved) continue;
          const bStr = Array.from(nb).sort().join('|');
          const key = `${nr},${nc},${nm},${nu ? 1 : 0},${bStr}`;
          if (!seen.has(key)) {
            seen.add(key);
            queue.push({ r: nr, c: nc, mask: nm, unl: nu, broken: nb, firstDir: cur.firstDir || dn, depth: cur.depth + 1 });
          }
        }
      }
      return null;
    }

    function showFireflyHint() {
      if (sliding || !overlayEl.classList.contains('hidden')) return;
      const dir = computeNextHint();
      if (!dir) {
        setHintBar('Dead-end from here! Press Undo (Z) or Reset (R) to try a fresh route.', 'warn');
        playChime(210, 'sine', 0.2, 0.055);
        return;
      }
      const names = { U: 'UP ▲', D: 'DOWN ▼', L: 'LEFT ◀', R: 'RIGHT ▶' };
      hintArrow = { dir, ttl: 150 };
      setHintBar(`Winter Firefly Hint: Try sliding ${names[dir]}!`, 'gold');
      playChord([659.25, 880], 'sine', 0.05);
    }

    function tryMove(dir) {
      if (sliding || !overlayEl.classList.contains('hidden')) return;
      const dMap = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };
      const [dr, dc] = dMap[dir];
      player.dir = dir;
      hintArrow = null;

      // Save undo snapshot
      const snap = {
        r: player.r, c: player.c,
        collected: new Set(collectedSet),
        gateUnlocked,
        broken: new Set(brokenSet),
        moves
      };

      // Pre-simulate slide step-by-step for smooth animation queue
      const steps = [];
      let nr = player.r, nc = player.c;
      const simCollected = new Set(collectedSet);
      let simUnlocked = gateUnlocked;
      const simBroken = new Set(brokenSet);
      let moved = false;
      let fell = false;
      let hops = 0;

      while (true) {
        const tr = nr + dr, tc = nc + dc;
        if (tr < 0 || tr >= H || tc < 0 || tc >= W) break;
        const cell = grid[tr][tc];
        if (cell === '#' || (cell === 'D' && !simUnlocked)) break;

        let crackedBehind = null;
        if (moved && grid[nr][nc] === 'C') {
          crackedBehind = `${nr},${nc}`;
          simBroken.add(crackedBehind);
        }

        if (cell === 'W' || (cell === 'C' && simBroken.has(`${tr},${tc}`))) {
          steps.push({ r: tr, c: tc, fell: true, crackedBehind });
          moved = true;
          fell = true;
          break;
        }

        nr = tr; nc = tc; moved = true;
        const key = `${nr},${nc}`;
        const pickedGift = (cell === 'G' && !simCollected.has(key)) ? key : null;
        if (pickedGift) simCollected.add(pickedGift);
        const hitSwitch = (cell === 'K' && !simUnlocked);
        if (hitSwitch) simUnlocked = true;

        steps.push({ r: nr, c: nc, pickedGift, hitSwitch, crackedBehind, teleportTo: null, fell: false });

        if (cell === 'E' && simCollected.size === gifts.length && simUnlocked) break;
        if (cell === 'P' || cell === 'S') break;

        if (cell === '1' && portals.length === 2) {
          hops++;
          if (hops > 4) { fell = true; break; }
          const [p0, p1] = portals;
          const dest = (nr === p0[0] && nc === p0[1]) ? p1 : p0;
          steps[steps.length - 1].teleportTo = { r: dest[0], c: dest[1] };
          nr = dest[0]; nc = dest[1];
        }
      }

      if (!moved) {
        player.bump = 1;
        playChime(180, 'sine', 0.1, 0.04);
        return;
      }

      history.push(snap);
      moves++;
      totalMovesAll++;
      slideQueue = steps;
      sliding = true;
      playChime(440, 'triangle', 0.1, 0.04);
      updateHUD();
    }

    function undoMove() {
      if (sliding || history.length === 0 || !overlayEl.classList.contains('hidden')) return;
      const snap = history.pop();
      player.r = snap.r; player.c = snap.c;
      player.vx = snap.c; player.vy = snap.r;
      collectedSet = snap.collected;
      gateUnlocked = snap.gateUnlocked;
      brokenSet = snap.broken;
      moves = snap.moves;
      hintArrow = null;
      playChime(350, 'sine', 0.12, 0.045);
      setHintBar('Stepped back one move.');
      updateHUD();
    }

    function onStageCleared() {
      const lv = LEVELS[levelIdx];
      playChord([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.075);

      if (levelIdx < LEVELS.length - 1) {
        const nextLv = LEVELS[levelIdx + 1];
        overlayAction = 'next';
        ovKickerEl.textContent = `Stage ${lv.roman} Cleared in ${moves} Moves (Par ${lv.par})`;
        ovTitleEl.textContent = `Up Next: ${nextLv.name}`;
        ovDescEl.textContent = nextLv.tip;
        ovPrimaryBtn.textContent = `Start Stage ${nextLv.roman}`;
        ovPrimaryBtn.classList.remove('ghost');
        ovGlobeBtn.style.display = 'none';
        overlayEl.classList.remove('hidden');
      } else {
        localStorage.setItem('n14_courier_won', '1');
        const rewarded = awardCoinsOnce('n14_courier_bonus', 1100, 'Node 14: Reindeer Ice Courier');
        if (window.NodeEngine && typeof window.NodeEngine.unlockAchievement === 'function') {
          window.NodeEngine.unlockAchievement(14, 'snowglobe_pathfinder', '🦌 Snowglobe Pathfinder', 'Solved all 5 stages of the Reindeer Ice Courier labyrinth', '🦌');
        }
        overlayAction = 'replay';
        ovKickerEl.textContent = `All 5 Snowglobe Stages Conquered!`;
        ovTitleEl.textContent = 'Master Winter Courier!';
        ovDescEl.innerHTML = `You guided the little reindeer across every icy pond, candy-cane portal, and crystal gate! Your <strong>Victorian Crystal Snowglobe</strong> keepsake is now ready to shake and explore.`;
        ovPrimaryBtn.textContent = 'Replay From Stage I';
        ovPrimaryBtn.classList.add('ghost');
        ovGlobeBtn.style.display = 'inline-flex';
        reopenWrapEl.style.display = 'block';
        statusEl.textContent = rewarded
          ? 'All 5 Stages solved! +1,100 MikeyCoins awarded — open your Crystal Snowglobe!'
          : 'All 5 Stages solved! Open your Victorian Crystal Snowglobe prize!';
        overlayEl.classList.remove('hidden');
      }
    }

    function drawReindeer(cx, cy, tileSize, time) {
      ctx.save();
      const bounce = Math.sin(time * 0.09) * 1.5;
      const sx = player.bump > 0.05 ? 1 + player.bump * 0.18 : 1;
      const sy = player.bump > 0.05 ? 1 - player.bump * 0.16 : 1;
      ctx.translate(cx, cy + bounce);
      ctx.scale(sx, sy);

      // Soft snow shadow
      ctx.fillStyle = 'rgba(7, 15, 31, 0.38)';
      ctx.beginPath();
      ctx.ellipse(0, tileSize * 0.34, tileSize * 0.28, tileSize * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute Antlers
      ctx.strokeStyle = '#E2C67C';
      ctx.lineWidth = Math.max(2, tileSize * 0.065);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-tileSize * 0.12, -tileSize * 0.22);
      ctx.lineTo(-tileSize * 0.24, -tileSize * 0.42);
      ctx.moveTo(-tileSize * 0.18, -tileSize * 0.33);
      ctx.lineTo(-tileSize * 0.1, -tileSize * 0.39);
      ctx.moveTo(tileSize * 0.12, -tileSize * 0.22);
      ctx.lineTo(tileSize * 0.24, -tileSize * 0.42);
      ctx.moveTo(tileSize * 0.18, -tileSize * 0.33);
      ctx.lineTo(tileSize * 0.1, -tileSize * 0.39);
      ctx.stroke();

      // Ears
      ctx.fillStyle = '#9A5B2C';
      ctx.beginPath();
      ctx.ellipse(-tileSize * 0.24, -tileSize * 0.16, tileSize * 0.1, tileSize * 0.06, -0.4, 0, Math.PI * 2);
      ctx.ellipse(tileSize * 0.24, -tileSize * 0.16, tileSize * 0.1, tileSize * 0.06, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Fluttering Red Knitted Scarf
      const scarfWave = Math.sin(time * 0.16) * 3;
      const tailDir = player.dir === 'L' ? 1 : -1;
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.roundRect(-tileSize * 0.22, tileSize * 0.08, tileSize * 0.44, tileSize * 0.14, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tailDir * tileSize * 0.16, tileSize * 0.14);
      ctx.quadraticCurveTo(tailDir * tileSize * 0.34, tileSize * 0.12 + scarfWave, tailDir * tileSize * 0.42, tileSize * 0.25 + scarfWave);
      ctx.lineWidth = Math.max(4, tileSize * 0.11);
      ctx.strokeStyle = '#EF4444';
      ctx.stroke();

      // Warm Chestnut Head & Snout
      ctx.fillStyle = '#B46934';
      ctx.strokeStyle = '#F5D59B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -tileSize * 0.04, tileSize * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cream Muzzle
      ctx.fillStyle = '#F5E6D0';
      ctx.beginPath();
      ctx.ellipse(0, tileSize * 0.06, tileSize * 0.15, tileSize * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute Eyes
      ctx.fillStyle = '#1E1B18';
      ctx.beginPath();
      ctx.arc(-tileSize * 0.09, -tileSize * 0.08, tileSize * 0.04, 0, Math.PI * 2);
      ctx.arc(tileSize * 0.09, -tileSize * 0.08, tileSize * 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-tileSize * 0.08, -tileSize * 0.095, tileSize * 0.015, 0, Math.PI * 2);
      ctx.arc(tileSize * 0.1, -tileSize * 0.095, tileSize * 0.015, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Rudolph Red Nose!
      ctx.fillStyle = '#F43F5E';
      ctx.shadowColor = '#FB7185';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, tileSize * 0.03, tileSize * 0.065, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.restore();
    }

    function renderLoop() {
      if (!document.body.contains(canvas)) return;
      animTime++;

      // Advance slide animation
      if (sliding && slideQueue.length > 0) {
        const target = slideQueue[0];
        const dx = target.c - player.vx;
        const dy = target.r - player.vy;
        const dist = Math.hypot(dx, dy);
        const speed = 0.28;

        if (dist <= speed) {
          player.vx = target.c;
          player.vy = target.r;
          player.r = target.r;
          player.c = target.c;

          if (target.crackedBehind) {
            brokenSet.add(target.crackedBehind);
            const [br, bc] = target.crackedBehind.split(',').map(Number);
            spawnBurst(bc, br, '#BAE6FD', 10, 2.2);
            playChime(740, 'triangle', 0.1, 0.045);
          }

          if (target.fell) {
            spawnBurst(target.c, target.r, '#7DD3FC', 18, 3.2);
            playChime(170, 'sawtooth', 0.28, 0.065);
            setHintBar('Splash! Fell through cracked ice — automatically rewound 1 step!', 'warn');
            slideQueue = [];
            sliding = false;
            // Rewind the fatal move smoothly
            if (history.length > 0) {
              const snap = history.pop();
              player.r = snap.r; player.c = snap.c;
              player.vx = snap.c; player.vy = snap.r;
              collectedSet = snap.collected;
              gateUnlocked = snap.gateUnlocked;
              brokenSet = snap.broken;
              moves = snap.moves;
              updateHUD();
            }
          } else {
            if (target.pickedGift) {
              collectedSet.add(target.pickedGift);
              spawnBurst(target.c, target.r, '#FDE047', 14, 3.0);
              playChord([659.25, 880, 1174.66], 'triangle', 0.055);
              updateHUD();
            }
            if (target.hitSwitch) {
              gateUnlocked = true;
              spawnBurst(target.c, target.r, '#FEF08A', 16, 3.2);
              playChord([523.25, 659.25, 1046.5], 'sine', 0.06);
              setHintBar('Crystal Switch activated — the Ice Gate melted open!', 'gold');
            }
            if (target.teleportTo) {
              spawnBurst(target.c, target.r, '#FDA4AF', 14, 2.8);
              player.r = target.teleportTo.r;
              player.c = target.teleportTo.c;
              player.vx = player.c;
              player.vy = player.r;
              spawnBurst(player.c, player.r, '#FEF08A', 14, 2.8);
              playChord([783.99, 1046.5], 'sine', 0.055);
            }

            slideQueue.shift();
            if (slideQueue.length === 0) {
              sliding = false;
              player.bump = 0.85;
              spawnBurst(player.c, player.r, '#E0F2FE', 5, 1.5);
              if (grid[player.r][player.c] === 'E' && collectedSet.size === gifts.length && gateUnlocked) {
                onStageCleared();
              } else if (grid[player.r][player.c] === 'E' && collectedSet.size < gifts.length) {
                setHintBar(`Collect all ${gifts.length} Golden Presents before delivering to the Chimney!`, 'gold');
              }
            }
          }
        } else {
          player.vx += (dx / dist) * speed;
          player.vy += (dy / dist) * speed;
          if (animTime % 2 === 0) {
            particles.push({ gx: player.vx + 0.5, gy: player.vy + 0.72, vx: 0, vy: -0.008, r: 2.2, color: '#E0F2FE', life: 0.7 });
          }
        }
      }
      if (player.bump > 0.02) player.bump *= 0.84;

      // Draw Board
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const pad = 18;
      const tile = Math.floor(Math.min((canvas.width - pad * 2) / W, (canvas.height - pad * 2) / H));
      const offX = Math.floor((canvas.width - tile * W) / 2);
      const offY = Math.floor((canvas.height - tile * H) / 2);

      for (let r = 0; r < H; r++) {
        for (let c = 0; c < W; c++) {
          const x = offX + c * tile;
          const y = offY + r * tile;
          const ch = grid[r][c];
          const key = `${r},${c}`;
          const isBroken = brokenSet.has(key);

          // Base tile
          if (ch === '#') {
            ctx.fillStyle = '#0D1E38';
            ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
            // Cute snow-capped Pine Tree
            ctx.fillStyle = '#144939';
            ctx.beginPath();
            ctx.moveTo(x + tile * 0.5, y + tile * 0.12);
            ctx.lineTo(x + tile * 0.16, y + tile * 0.76);
            ctx.lineTo(x + tile * 0.84, y + tile * 0.76);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#E2F1FF';
            ctx.beginPath();
            ctx.moveTo(x + tile * 0.5, y + tile * 0.12);
            ctx.lineTo(x + tile * 0.34, y + tile * 0.36);
            ctx.lineTo(x + tile * 0.66, y + tile * 0.36);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#6B3E23';
            ctx.fillRect(x + tile * 0.43, y + tile * 0.76, tile * 0.14, tile * 0.14);
            continue;
          }

          if (ch === 'W' || (ch === 'C' && isBroken)) {
            ctx.fillStyle = '#061A33';
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, tile - 4, tile - 4, 7);
            ctx.fill();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.lineWidth = 1.4;
            const rip = Math.sin(animTime * 0.08 + r + c) * 2;
            ctx.beginPath();
            ctx.arc(x + tile * 0.5, y + tile * 0.5, tile * 0.2 + rip, 0, Math.PI * 2);
            ctx.stroke();
            continue;
          }

          // Ice or Snow floor
          if (ch === 'P' || ch === 'S') {
            ctx.fillStyle = '#EBF5FF';
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, tile - 4, tile - 4, 8);
            ctx.fill();
            ctx.strokeStyle = '#93C5FD';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          } else {
            const iceGrad = ctx.createLinearGradient(x, y, x + tile, y + tile);
            iceGrad.addColorStop(0, '#1D4E89');
            iceGrad.addColorStop(1, '#153B6B');
            ctx.fillStyle = iceGrad;
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, tile - 4, tile - 4, 7);
            ctx.fill();
            // Ice sheen highlight
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(x + 8, y + tile - 10);
            ctx.lineTo(x + tile - 10, y + 8);
            ctx.stroke();
          }

          // Cracked Thin Ice overlay
          if (ch === 'C') {
            ctx.strokeStyle = '#BAE6FD';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(x + 8, y + 10);
            ctx.lineTo(x + tile * 0.5, y + tile * 0.48);
            ctx.lineTo(x + tile - 9, y + tile * 0.35);
            ctx.moveTo(x + tile * 0.5, y + tile * 0.48);
            ctx.lineTo(x + tile * 0.34, y + tile - 9);
            ctx.moveTo(x + tile * 0.5, y + tile * 0.48);
            ctx.lineTo(x + tile * 0.72, y + tile - 10);
            ctx.stroke();
          }

          // Candy-Cane Portal
          if (ch === '1') {
            ctx.save();
            ctx.translate(x + tile * 0.5, y + tile * 0.5);
            ctx.rotate(animTime * 0.05);
            ctx.strokeStyle = '#FB7185';
            ctx.lineWidth = 3.5;
            ctx.setLineDash([7, 5]);
            ctx.beginPath();
            ctx.arc(0, 0, tile * 0.32, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
            ctx.beginPath();
            ctx.arc(0, 0, tile * 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Crystal Key Switch
          if (ch === 'K') {
            ctx.save();
            ctx.translate(x + tile * 0.5, y + tile * 0.5);
            ctx.fillStyle = gateUnlocked ? '#34D399' : '#FACC15';
            ctx.shadowColor = gateUnlocked ? '#34D399' : '#FACC15';
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.moveTo(0, -tile * 0.28);
            ctx.lineTo(tile * 0.24, 0);
            ctx.lineTo(0, tile * 0.28);
            ctx.lineTo(-tile * 0.24, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Ice Gate
          if (ch === 'D' && !gateUnlocked) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.strokeStyle = '#E0F2FE';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(x + 4, y + 4, tile - 8, tile - 8, 6);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x + tile * 0.33, y + 6); ctx.lineTo(x + tile * 0.33, y + tile - 6);
            ctx.moveTo(x + tile * 0.66, y + 6); ctx.lineTo(x + tile * 0.66, y + tile - 6);
            ctx.stroke();
          }

          // Floating Golden Present
          if (ch === 'G' && !collectedSet.has(key)) {
            const bob = Math.sin(animTime * 0.08 + r + c) * 2.5;
            ctx.save();
            ctx.translate(x + tile * 0.5, y + tile * 0.5 + bob);
            ctx.fillStyle = '#DC2626';
            ctx.strokeStyle = '#FEF08A';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(-tile * 0.24, -tile * 0.2, tile * 0.48, tile * 0.42, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#FDE047';
            ctx.fillRect(-3, -tile * 0.2, 6, tile * 0.42);
            ctx.fillRect(-tile * 0.24, -3, tile * 0.48, 5);
            ctx.restore();
          }

          // Glowing Chimney Exit
          if (ch === 'E') {
            const ready = collectedSet.size === gifts.length && gateUnlocked;
            ctx.save();
            ctx.translate(x + tile * 0.5, y + tile * 0.5);
            if (ready) {
              ctx.shadowColor = '#FACC15';
              ctx.shadowBlur = 16;
            }
            ctx.fillStyle = ready ? '#B91C1C' : '#64748B';
            ctx.strokeStyle = ready ? '#FEF08A' : '#CBD5E1';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-tile * 0.3, -tile * 0.24, tile * 0.6, tile * 0.5, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#F8FAFC';
            ctx.beginPath();
            ctx.roundRect(-tile * 0.35, -tile * 0.3, tile * 0.7, tile * 0.14, 4);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // Draw Hint Arrow if active
      if (hintArrow && hintArrow.ttl > 0) {
        hintArrow.ttl--;
        const dOff = { U: [0, -0.7], D: [0, 0.7], L: [-0.7, 0], R: [0.7, 0] }[hintArrow.dir];
        const hx = offX + (player.vx + 0.5 + dOff[0]) * tile;
        const hy = offY + (player.vy + 0.5 + dOff[1]) * tile;
        ctx.save();
        ctx.fillStyle = '#FEF08A';
        ctx.shadowColor = '#FACC15';
        ctx.shadowBlur = 14;
        ctx.font = 'bold 20px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const sym = { U: '▲', D: '▼', L: '◀', R: '▶' }[hintArrow.dir];
        ctx.fillText(sym, hx, hy + Math.sin(animTime * 0.2) * 3);
        ctx.restore();
      }

      // Draw Cute Reindeer Courier
      drawReindeer(offX + (player.vx + 0.5) * tile, offY + (player.vy + 0.5) * tile, tile, animTime);

      // Draw Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.gx += p.vx; p.gy += p.vy; p.life -= 0.032;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(offX + p.gx * tile, offY + p.gy * tile, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      requestAnimationFrame(renderLoop);
    }
    requestAnimationFrame(renderLoop);

    // ── VICTORIAN CRYSTAL SNOWGLOBE PRIZE STAGE ──
    const gCanvas = container.querySelector('#n14-globe-canvas');
    const gCtx = gCanvas.getContext('2d');
    const flakes = Array.from({ length: 120 }, () => ({
      x: Math.random() * 260, y: Math.random() * 260,
      r: 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.5, vy: 0.4 + Math.random() * 0.9
    }));
    let swirlPower = 0;
    let globeRunning = false;
    let globeRAF = null;

    function renderGlobe() {
      if (!globeRunning || !document.body.contains(gCanvas)) {
        globeRunning = false;
        globeRAF = null;
        return;
      }
      gCtx.clearRect(0, 0, 260, 260);
      swirlPower *= 0.965;
      for (const f of flakes) {
        if (swirlPower > 0.1) {
          const dx = f.x - 130, dy = f.y - 130;
          f.vx += (-dy * 0.0022 * swirlPower) + (Math.random() - 0.5) * 0.35;
          f.vy += (dx * 0.0022 * swirlPower) - 0.08 * swirlPower;
        } else {
          f.vx *= 0.98;
          f.vy = Math.min(1.1, f.vy + 0.02);
        }
        f.x += f.vx; f.y += f.vy;
        if (f.y > 256) { f.y = 6; f.x = 30 + Math.random() * 200; }
        if (f.y < 4) f.y = 250;
        if (f.x < 4) f.x = 252;
        if (f.x > 256) f.x = 6;
        gCtx.fillStyle = 'rgba(248, 250, 252, 0.88)';
        gCtx.beginPath();
        gCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        gCtx.fill();
      }
      globeRAF = requestAnimationFrame(renderGlobe);
    }

    function startGlobeLoop() {
      if (globeRunning) return;
      globeRunning = true;
      globeRAF = requestAnimationFrame(renderGlobe);
    }

    function stopGlobeLoop() {
      globeRunning = false;
      if (globeRAF) {
        cancelAnimationFrame(globeRAF);
        globeRAF = null;
      }
    }

    let shakes = 0;
    const doShake = () => {
      const globe = container.querySelector('#n14-globe');
      globe.classList.remove('shaking');
      void globe.offsetWidth;
      globe.classList.add('shaking');
      swirlPower = 5.5;
      playChord([783.99, 1046.5, 1318.5], 'sine', 0.05);
      if (shakes < 3) {
        const idx = shakes++;
        container.querySelector(`#n14-secret-${idx}`).classList.add('unlocked');
        container.querySelector(`#n14-secret-text-${idx}`).textContent = SECRETS[idx].text;
        container.querySelector('#n14-shake-btn').textContent = shakes < 3
          ? `Shake Snowglobe (${shakes} / 3)`
          : 'All 3 Secrets Unlocked · Shake Again';
        if (shakes === 3) {
          const gotBonus = awardCoinsOnce('n14_snowglobe_secret3', 1200, 'Node 14: Snowglobe Secret III');
          statusEl.textContent = gotBonus
            ? 'All 3 Winter Secrets revealed! +1,200 MikeyCoins added to your balance!'
            : 'All 3 Winter Secrets revealed! (1,200 MikeyCoins already in your balance!)';
        }
      }
    };
    container.querySelector('#n14-globe').addEventListener('click', doShake);
    container.querySelector('#n14-shake-btn').addEventListener('click', doShake);

    function openSnowglobePrize() {
      cabinetEl.style.display = 'none';
      reopenWrapEl.style.display = 'none';
      globeStageEl.classList.remove('hidden');
      startGlobeLoop();
      playChord([523.25, 659.25, 783.99, 1046.5], 'sine', 0.055);
      statusEl.textContent = 'Shake the Victorian Crystal Snowglobe 3 times to swirl the snow & reveal your secrets!';
    }

    function backToCourier() {
      stopGlobeLoop();
      globeStageEl.classList.add('hidden');
      cabinetEl.style.display = 'grid';
      if (localStorage.getItem('n14_courier_won') === '1') {
        reopenWrapEl.style.display = 'block';
      }
    }

    // Event Bindings
    ovPrimaryBtn.addEventListener('click', () => {
      overlayEl.classList.add('hidden');
      if (overlayAction === 'next') loadLevel(levelIdx + 1);
      else if (overlayAction === 'replay') { totalMovesAll = 0; loadLevel(0); }
    });
    ovGlobeBtn.addEventListener('click', openSnowglobePrize);
    reopenBtn.addEventListener('click', openSnowglobePrize);
    backGameBtn.addEventListener('click', backToCourier);
    undoBtn.addEventListener('click', undoMove);
    resetBtn.addEventListener('click', () => {
      if (!overlayEl.classList.contains('hidden')) return;
      loadLevel(levelIdx);
      playChime(300, 'sine', 0.14, 0.045);
    });
    hintBtn.addEventListener('click', showFireflyHint);

    container.querySelectorAll('.n14-dpad-btn').forEach(btn => {
      btn.addEventListener('click', () => tryMove(btn.dataset.dir));
    });

    // Swipe support on canvas
    let swipeStart = null;
    canvas.addEventListener('pointerdown', (e) => { swipeStart = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', (e) => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x;
      const dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.hypot(dx, dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) tryMove(dx > 0 ? 'R' : 'L');
      else tryMove(dy > 0 ? 'D' : 'U');
    });

    const onKey = (e) => {
      if (!document.body.contains(cabinetEl)) {
        window.removeEventListener('keydown', onKey);
        return;
      }
      if (!overlayEl.classList.contains('hidden') || !globeStageEl.classList.contains('hidden')) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowUp' || k === 'w') { e.preventDefault(); tryMove('U'); }
      else if (e.key === 'ArrowDown' || k === 's') { e.preventDefault(); tryMove('D'); }
      else if (e.key === 'ArrowLeft' || k === 'a') { e.preventDefault(); tryMove('L'); }
      else if (e.key === 'ArrowRight' || k === 'd') { e.preventDefault(); tryMove('R'); }
      else if (k === 'z') undoMove();
      else if (k === 'r') loadLevel(levelIdx);
      else if (k === 'h') showFireflyHint();
    };
    window.addEventListener('keydown', onKey);

    loadLevel(0);
    if (localStorage.getItem('n14_courier_won') === '1') {
      reopenWrapEl.style.display = 'block';
    }
    if (window.location.search.includes('snowglobe')) {
      openSnowglobePrize();
    }
  }

  /* ── NODE 15: CHRISTMAS #5 — NORTH POLE WRAPPED PRESENTS (PICK 1 OF 3) ── */
  function buildNode15(container) {
    container.classList.add('theme-node15');
    const boxColors = [
      { name: 'Crimson Velvet Box', lid: '#A5202B', base: '#7E1720' },
      { name: 'Evergreen Pine Box', lid: '#1D6446', base: '#144933' },
      { name: 'Champagne Gold Box', lid: '#B98E39', base: '#8E6B27' }
    ];
    const prizes = [
      { title: 'Personal Christmas Voice Note', desc: 'A special warm holiday voice note recorded exclusively for you.', coins: 0 },
      { title: '+2,000 MikeyCoins', desc: 'Instant holiday gold treasure added directly to your balance!', coins: 2000 },
      { title: 'Something You Want From Me', desc: 'Anything you want to ask me for — tell me and I’ll make it happen for you.', coins: 0 }
    ];

    container.innerHTML = `
      <div class="arc2-inner">
        <div class="arc2-eyebrow">Christmas Gift V · Node 15</div>
        <h1 class="arc2-title">Unwrap One Holiday Present</h1>
        <p class="arc2-subtitle">Three wrapped presents sit beneath the tree. You get one pick—after you untie your ribbon, the other two boxes reveal what else was inside.</p>

        <div class="n15-gifts-grid">
          ${boxColors.map((b, i) => `
            <div class="n15-gift-card" data-gift="${i}" role="button" tabindex="0">
              <div class="n15-box-visual" style="--gift-lid:${b.lid}; --gift-base:${b.base};">
                <div class="n15-box-lid"></div>
                <div class="n15-box-base"></div>
                <div class="n15-ribbon-v"></div>
              </div>
              <div class="n15-cover-label" style="font-family:'Playfair Display',serif;font-size:1rem;color:#E2BE70;">${b.name}</div>
              <div class="n15-cover-sub" style="font-size:0.72rem;color:#A69788;margin-top:0.2rem;text-transform:uppercase;letter-spacing:1px;">Click to Untie</div>
              <div class="n15-prize-reveal">
                <span class="n15-tag" style="font-size:0.65rem;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;padding:3px 8px;border-radius:4px;background:#1D1510;color:#E2BE70;">YOUR GIFT</span>
                <div style="font-family:'Playfair Display',serif;font-size:1.25rem;font-weight:700;margin-top:0.2rem;">${prizes[i].title}</div>
                <div style="font-size:0.82rem;line-height:1.45;opacity:0.88;">${prizes[i].desc}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="arc2-status-bar" id="n15-status" style="color:#E2BE70;">Choose 1 of the 3 Christmas presents above.</div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    let picked = false;
    function revealGiftSelection(idx, isRestore = false) {
      picked = true;
      const chosen = prizes[idx];
      const cards = container.querySelectorAll('.n15-gift-card');
      const card = cards[idx];
      if (!card) return;

      card.classList.add('opened', 'chosen');
      card.querySelector('.n15-cover-label').style.display = 'none';
      card.querySelector('.n15-cover-sub').style.display = 'none';

      const revealOthers = () => {
        cards.forEach(other => {
          const oIdx = parseInt(other.dataset.gift, 10);
          if (oIdx !== idx) {
            other.classList.add('opened', 'void');
            other.querySelector('.n15-cover-label').style.display = 'none';
            other.querySelector('.n15-cover-sub').style.display = 'none';
            const tag = other.querySelector('.n15-tag');
            tag.textContent = 'NOT CHOSEN';
            tag.style.background = 'rgba(255,255,255,0.08)';
            tag.style.color = '#9E9388';
          }
        });
        container.querySelector('#n15-status').textContent = `Official Gift Claimed: "${chosen.title}".`;
      };

      if (isRestore) {
        revealOthers();
        return;
      }

      try { localStorage.setItem('n15_picked_idx', String(idx)); } catch (_) {}
      const stored = parseInt(localStorage.getItem('pirateUnlocked') || '0', 10);
      if (stored <= 15) localStorage.setItem('pirateUnlocked', '16');

      playChord([523.25, 659.25, 783.99, 1046.5]);
      if (chosen.coins > 0) {
        awardCoinsOnce('n15_coins', chosen.coins, 'Node 15: Wrapped Christmas Present');
      }
      container.querySelector('#n15-status').textContent = `You unwrapped: ${chosen.title}! Revealing the other two boxes…`;
      setTimeout(revealOthers, 800);
    }

    container.querySelectorAll('.n15-gift-card').forEach(card => {
      const handlePick = () => {
        if (picked) return;
        revealGiftSelection(parseInt(card.dataset.gift, 10), false);
      };
      card.addEventListener('click', handlePick);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handlePick(); }
      });
    });

    // Restore official claimed gift if previously opened (unless ?preview)
    const savedPick = localStorage.getItem('n15_picked_idx');
    if (savedPick !== null && !window.location.search.includes('preview')) {
      const parsedIdx = parseInt(savedPick, 10);
      if (!isNaN(parsedIdx) && parsedIdx >= 0 && parsedIdx < prizes.length) {
        revealGiftSelection(parsedIdx, true);
      }
    }
  }

  /* ── NODE 16: CHRISTMAS #6 — THE NUTCRACKER'S MIDNIGHT BALLET (DUAL-DANCER MIRROR WALTZ + PLAYBILL PRIZE) ── */
  function buildNode16(container) {
    container.classList.add('theme-node16');

    /* 4 BFS-VERIFIED ROMANTIC CHRISTMAS BALLET ACTS */
    const ACTS = [
      {
        num: 1, roman: 'I', name: 'Curtain Call Waltz', par: 11,
        tip: 'In Mirror Waltz, Up/Down moves both dancers together while Left/Right moves them like reflections. Use Christmas trees to adjust alignment, gather both Roses, and meet under the Mistletoe Hearts!',
        quote: '“Even when a whole ballroom stands between us, every single step brings me closer to you.”',
        grid: [
          '##########',
          '##..HH.###',
          '##..#....#',
          '#..##.##.#',
          '##..R....#',
          '#M..R...T#',
          '##########'
        ]
      },
      {
        num: 2, roman: 'II', name: 'Velvet Rope Duet', par: 13,
        tip: 'A crimson Velvet Rope guards the stage! Guide one dancer onto the glowing Brass Floor Pedal to lower the rope so the other can dance right through!',
        quote: '“Whenever the way feels locked or far away, we always open the door for each other.”',
        grid: [
          '##########',
          '#..#HH...#',
          '##.#V###B#',
          '##R..##..#',
          '#R..#....#',
          '#M..##..T#',
          '##########'
        ]
      },
      {
        num: 3, roman: 'III', name: 'Ribbon Step Reversal', par: 14,
        tip: 'Step onto the sparkling Golden Ballet Ribbon Star to switch between Mirror Waltz (opposite L/R) and Parallel Waltz (both move the same direction)!',
        quote: '“Mirror or side-by-side, you will always be my favorite dance partner in the entire world.”',
        grid: [
          '##########',
          '#...HHR..#',
          '#.#.##.###',
          '##.##F.#R#',
          '#.......R#',
          '#M#.#...T#',
          '##########'
        ]
      },
      {
        num: 4, roman: 'IV', name: 'Grand Midnight Encore', par: 19,
        tip: 'The Grand Finale: combine the Brass Pedal, Velvet Rope, and Ballet Ribbon Flip to gather all 3 Crimson Roses and reunite beneath the Mistletoe Chandelier!',
        quote: '“One Christmas midnight soon, there won’t be a screen or miles between us — just one real waltz under the lights, Tina.”',
        grid: [
          '##########',
          '#..#HH..F#',
          '##.RV#...#',
          '####R#B..#',
          '#....##..#',
          '##R.#..#.#',
          '#M.#.#.#T#',
          '##########'
        ]
      }
    ];

    /* ── GRAND CHRISTMAS + BIRTHDAY FINALE LETTER ── */
    const NODE16_FINALE_LETTER = {
      eyebrow: 'Grand Finale · 20th Birthday & Christmas Edition',
      title: 'For My Favorite Person in the World',
      salutation: 'My Dearest Bettina,',
      body: `Hello Bettina, today it's the day i'm telling you that the gift is finally here, it took me a long time to do and it has a lot of stuff in the coding, so i'm sorry if u find any bugs or something, the shop is something i still havent finished but working on it, also the last games will be unlocked soon because yes i'm a tease. Well this message is the last long message youll see in here, first let's start with saying once again, i hope ur enjoying ur 20 years so far, i want to congratulate you for all the things u did in this year, like the car license, that you worked hard for it and now u got it and can enjoy it freely.

First, i want to express the love that i've got for you, i met you 860 days ago, and those 860 days have been the best ones i could dream about. And to be honest i'm hoping for more years and years together, because ur someone i'm sure i'll never meet in my whole life, like ur so unique frrr, i told you that a lotttt because it's the truth HAHAHAH. Also i have to admit that i wanted to have more close moments together, because we only had few like playing roblox and minecraft and nothing much.... I don't like that so hard because bro we sometimes have free time and then we don't do anything (which is crazy and shouldn't happen) But well its something we must improve by next year :DDD,

Also, to continue this message i want to tell you that i'll be always here in case u feel sad or just low in mood, i really want to protect you and to keep u safe from all the people that really want to hurt you, i don't want you to experience some things i had to go through. And i really want to see you smiling like the Bettina i know. The big problem is that you don't like to share ur problems and u prefer to keep them for yourself, which i don't like but i also can't change about you, i just can tell you to trust more and just open your feeling about me because girl i really want to help u in those moments where we both know you need it so hard even if you dont tell me directly.

OK so, to finish my little message i just want you to know that i love you more than anyone else, you are the person i always wanted in my life and now it feels like a dream to have you at my side, i'm really grateful with the world and also with you because there's 8 bill of people and u decided to let me know more about you and know who really Bettina is, so thank you for it, i know i have been so silly and sometimes weird but i want to tell you thank you for always staying at my side, no matter what.`,
      closingVow: `I love you bettina, i love you every day harder and i just want to spend my whole life at ur side, because ur the person that made my world shine and recover the bright that was being lost slowly.`,
      ps: 'P.S. Don’t forget to come back on January 1 at 00:00 — Nodes 17, 18, and 19 are waiting for New Year’s midnight!',
      signature: 'Always yours, Mikey ♥'
    };

    const cornerFiligreeSVG = `<svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 44 V14 C4 8 8 4 14 4 H44"/><path d="M12 30 C12 18 18 12 30 12"/><circle cx="14" cy="14" r="3" fill="currentColor" opacity="0.55"/></svg>`;
    const floatingHeartsHTML = Array.from({ length: 12 }, (_, i) => {
      const left = 6 + ((i * 8.3) % 88);
      const dur = 8 + (i % 5) * 2.1;
      const delay = -(i * 1.1);
      const size = 0.95 + (i % 3) * 0.35;
      return `<span class="n16-float-heart" style="left:${left.toFixed(1)}%;animation-duration:${dur}s;animation-delay:${delay}s;font-size:${size}rem;">♥</span>`;
    }).join('');

    // Sugar Plum Fairy celesta melody motif (Hz)
    const SUGAR_PLUM_MOTIF = [783.99, 987.77, 783.99, 739.99, 659.25, 739.99, 587.33, 783.99];

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n16-ambient"></canvas>
      <div class="n16-curtain-left" id="n16-cl"></div>
      <div class="n16-curtain-right" id="n16-cr"></div>

      <div class="arc2-inner" style="max-width:1010px;">
        <div class="arc2-eyebrow">Christmas Gift VI · Node 16 Ballet Duet</div>
        <h1 class="arc2-title">The Nutcracker’s Midnight Ballet</h1>
        <p class="arc2-subtitle">Choreograph <strong>Prince Mikey</strong> and <strong>Ballerina Tina</strong> together with a single control across <strong>4 enchanted ballroom acts</strong> until both dancers reunite beneath the Mistletoe Chandelier.</p>

        <div class="n16-theater" id="n16-theater">
          <!-- LEFT PLAYBILL SIDEBAR -->
          <div class="n16-sidebar">
            <div class="n16-panel">
              <div class="n16-kicker" id="n16-act-kicker">Act I of IV</div>
              <div class="n16-act-title" id="n16-act-title">Curtain Call Waltz</div>
              <div class="n16-act-dots" id="n16-act-dots">
                <span class="n16-act-dot active"></span>
                <span class="n16-act-dot"></span>
                <span class="n16-act-dot"></span>
                <span class="n16-act-dot"></span>
              </div>
            </div>

            <div class="n16-mode-card" id="n16-mode-card">
              <div>
                <div class="n16-mode-name" id="n16-mode-name">Mirror Waltz</div>
                <div class="n16-mode-sub" id="n16-mode-sub">Left / Right move opposite</div>
              </div>
              <span style="font-size:1.15rem;color:#FEF08A;" id="n16-mode-icon">⇄</span>
            </div>

            <div class="n16-stats-row">
              <div class="n16-stat-tile">
                <div class="n16-kicker">Steps</div>
                <div class="n16-stat-val" id="n16-steps">0</div>
              </div>
              <div class="n16-stat-tile">
                <div class="n16-kicker">Par</div>
                <div class="n16-stat-val" id="n16-par">11</div>
              </div>
              <div class="n16-stat-tile">
                <div class="n16-kicker">Roses</div>
                <div class="n16-stat-val" id="n16-roses">0/2</div>
              </div>
            </div>

            <div class="n16-panel">
              <div class="n16-kicker">Ballroom Symbols</div>
              <div class="n16-legend-grid">
                <div class="n16-leg-item"><span class="n16-leg-swatch" style="background:#DC2626;"></span>Prince Mikey</div>
                <div class="n16-leg-item"><span class="n16-leg-swatch" style="background:#F9A8D4;"></span>Ballerina Tina</div>
                <div class="n16-leg-item"><span class="n16-leg-swatch" style="background:#F43F5E;"></span>Crimson Rose</div>
                <div class="n16-leg-item"><span class="n16-leg-swatch" style="background:#FDE047;"></span>Mistletoe Hearts</div>
                <div class="n16-leg-item"><span class="n16-leg-swatch" style="background:#D97706;"></span>Brass Pedal</div>
                <div class="n16-leg-item"><span class="n16-leg-swatch" style="background:#38BDF8;"></span>Ribbon Flip</div>
              </div>
            </div>

            <div class="n16-btn-grid">
              <button type="button" class="n16-tool-btn" id="n16-undo">↩ Undo (Z)</button>
              <button type="button" class="n16-tool-btn" id="n16-reset">↻ Reset (R)</button>
              <button type="button" class="n16-tool-btn rose" id="n16-hint">✦ Hint (H)</button>
              <button type="button" class="n16-tool-btn" id="n16-howto">? Rules</button>
            </div>

            <div class="n16-dpad">
              <div></div>
              <button type="button" class="n16-dpad-btn" data-dir="U" aria-label="Step Up">▲</button>
              <div></div>
              <button type="button" class="n16-dpad-btn" data-dir="L" aria-label="Step Left">◀</button>
              <button type="button" class="n16-dpad-btn" data-dir="D" aria-label="Step Down">▼</button>
              <button type="button" class="n16-dpad-btn" data-dir="R" aria-label="Step Right">▶</button>
            </div>
          </div>

          <!-- RIGHT 60FPS BALLROOM OPERA STAGE -->
          <div class="n16-stage-col">
            <div class="n16-whisper-bar" id="n16-whisper">Collect every Crimson Rose &amp; land both dancers on the Twin Mistletoe Hearts!</div>
            <div class="n16-canvas-frame">
              <canvas id="n16-ballet-canvas" width="660" height="490"></canvas>
            </div>
          </div>

          <!-- PLAYBILL BRIEFING / RULES / ACT CLEAR OVERLAY -->
          <div class="n16-overlay" id="n16-overlay">
            <div class="n16-kicker" id="n16-ov-kicker">Royal Christmas Opera · How to Play</div>
            <div class="n16-ov-title" id="n16-ov-title">Act I · Curtain Call Waltz</div>
            <div class="n16-ov-quote" id="n16-ov-quote"></div>
            <div class="n16-ov-desc" id="n16-ov-desc">You conduct <strong>both dancers at once</strong> with Arrow / WASD keys or the theater D-Pad. Learn the choreography below and reunite Mikey &amp; Tina beneath the mistletoe!</div>

            <div class="n16-how-grid" id="n16-how-grid">
              <div class="n16-how-card">
                <div class="n16-how-step">1 · Mirror Choreography</div>
                <div class="n16-how-txt"><strong>Up &amp; Down</strong> move Mikey &amp; Tina together. In <strong>Mirror Waltz</strong>, pressing Right moves Mikey right and Tina <em>left</em> toward him!</div>
              </div>
              <div class="n16-how-card">
                <div class="n16-how-step">2 · Align With Trees</div>
                <div class="n16-how-txt">If one dancer meets a Christmas tree or velvet wall, they gracefully hold their pose while the other still moves — use this to line them up!</div>
              </div>
              <div class="n16-how-card">
                <div class="n16-how-step">3 · Pedals &amp; Ribbons</div>
                <div class="n16-how-txt">Stand on a <strong>Brass Pedal</strong> to lower Velvet Ropes, tap a <strong>Ribbon Star</strong> to flip Mirror ↔ Parallel, gather all <strong>Roses</strong>, and meet on the Twin Hearts!</div>
              </div>
            </div>

            <div class="n16-ov-actions">
              <button type="button" class="n16-cta-btn" id="n16-ov-primary">Raise the Curtain — Act I</button>
              <button type="button" class="n16-cta-btn playbill-prize" id="n16-ov-finale" style="display:none;">Open Christmas + Birthday Finale Letter →</button>
            </div>
          </div>
        </div>

        <!-- POST-VICTORY FINALE STAGE: GRAND CHRISTMAS + BIRTHDAY KEEPSAKE LETTER -->
        <div class="n16-finale-stage hidden" id="n16-finale-stage">
          <!-- STEP A: WAX-SEALED ROYAL KEEPSAKE FOLIO -->
          <div class="n16-folio-wrap" id="n16-folio-wrap">
            <div class="n16-folio-ribbon-h"></div>
            <div class="n16-folio-sparks" id="n16-folio-sparks"></div>
            <div class="n16-kicker" style="position:relative;z-index:2;">Last Reward of the Christmas + Birthday Chapter</div>
            <div class="n16-ov-title" style="position:relative;z-index:2;font-size:2rem;">The Grand Holiday Finale Letter</div>
            <div class="n16-ov-desc" style="position:relative;z-index:2;">You completed all 4 Acts of the Midnight Ballet. Break the rose-crimson wax seal below to unfold my closing letter for your Birthday &amp; Christmas adventure.</div>

            <button type="button" class="n16-wax-btn" id="n16-wax-btn" aria-label="Break wax seal and open finale letter">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
              <span style="font-family:'Montserrat',sans-serif;font-size:0.54rem;font-weight:800;letter-spacing:1.4px;margin-top:4px;text-transform:uppercase;">UNSEAL</span>
            </button>

            <button type="button" class="n16-cta-btn playbill-prize" id="n16-unseal-btn" style="position:relative;z-index:2;">Break Wax Seal &amp; Read Letter</button>
          </div>

          <!-- STEP B: ARCHIVAL LONG-FORM FINALE LETTER -->
          <div class="n16-letter-paper hidden" id="n16-letter-paper">
            <div class="n16-silk-bookmark" aria-hidden="true">♥</div>
            <div class="n16-corner tl">${cornerFiligreeSVG}</div>
            <div class="n16-corner tr">${cornerFiligreeSVG}</div>
            <div class="n16-corner bl">${cornerFiligreeSVG}</div>
            <div class="n16-corner br">${cornerFiligreeSVG}</div>
            <div class="n16-letter-hearts" aria-hidden="true">${floatingHeartsHTML}</div>

            <div class="n16-letter-head">
              <svg viewBox="0 0 160 28" width="144" height="26" fill="none" stroke="#B88B31" stroke-width="1.3">
                <path d="M8 14 H60 M100 14 H152"/>
                <path d="M80 22 C79 21 69 14 69 9 C69 6 72 4 75 4 C77.5 4 79.3 5.5 80 7.2 C80.7 5.5 82.5 4 85 4 C88 4 91 6 91 9 C91 14 81 21 80 22 Z" fill="#BE185D" stroke="#DFBD69" stroke-width="1.4"/>
              </svg>
              <div class="n16-letter-eyebrow">${NODE16_FINALE_LETTER.eyebrow}</div>
              <div class="n16-letter-title">${NODE16_FINALE_LETTER.title}</div>
              <div class="n16-love-badges">
                <span class="n16-love-pill">♥ 860 Days Together</span>
                <span class="n16-love-pill">✦ Out of 8 Billion People</span>
                <span class="n16-love-pill">★ Happy 20th &amp; Merry Christmas</span>
              </div>
            </div>

            <div class="n16-letter-salutation">${NODE16_FINALE_LETTER.salutation}</div>
            <div class="n16-letter-body">${NODE16_FINALE_LETTER.body}</div>

            <div class="n16-love-vow">
              <div class="n16-love-vow-hearts"><span>♥</span><span>✦</span><span>♥</span></div>
              ${NODE16_FINALE_LETTER.closingVow}
            </div>

            <div class="n16-letter-foot">
              <div class="n16-letter-ps">${NODE16_FINALE_LETTER.ps}</div>
              <div class="n16-letter-sign-wrap">
                <div class="n16-letter-sign">${NODE16_FINALE_LETTER.signature}</div>
                <div class="n16-sealed-emblem" id="n16-sealed-emblem" title="Sealed with love">♥</div>
              </div>
            </div>

            <div class="n16-heart-seal-row">
              <button type="button" class="n16-seal-heart-btn" id="n16-seal-heart-btn">♥ Seal This Memory in My Heart (+1,500 MC)</button>
            </div>
          </div>

          <!-- NEW YEAR TEASER CARD -->
          <div class="n16-ny-teaser" id="n16-ny-teaser">
            <div>
              <div class="n16-kicker" style="color:#93C5FD;">What Awaits Next · New Year’s Midnight</div>
              <div style="font-family:'Playfair Display',serif;font-size:1rem;color:#F8FAFC;margin-top:2px;">Nodes 17, 18 &amp; 19 unlock automatically on <strong>January 1 at 00:00</strong></div>
            </div>
            <div class="n16-ny-teaser-cd" id="n16-ny-teaser-cd">Jan 1 · 00:00</div>
          </div>

          <button type="button" class="n16-cta-btn ghost" id="n16-back-ballet">← Back to Midnight Ballet</button>
        </div>

        <div class="arc2-status-bar" id="n16-status" style="color:#DFBD69;">Complete all 4 Ballet Acts to unlock your Grand Christmas + Birthday Finale Letter!</div>
        <div style="display:none;margin-top:0.2rem;" id="n16-reopen-wrap">
          <button type="button" class="n16-cta-btn playbill-prize" id="n16-reopen-btn" style="padding:0.62rem 1.45rem;font-size:0.72rem;">Open Christmas + Birthday Finale Letter →</button>
        </div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n16-ambient'), 'gala');

    // Dramatic velvet curtains part after mount
    setTimeout(() => {
      container.querySelector('#n16-cl')?.classList.add('open');
      container.querySelector('#n16-cr')?.classList.add('open');
    }, 180);

    // DOM Refs
    const theaterEl = container.querySelector('#n16-theater');
    const canvas = container.querySelector('#n16-ballet-canvas');
    const ctx = canvas.getContext('2d');
    const actKickerEl = container.querySelector('#n16-act-kicker');
    const actTitleEl = container.querySelector('#n16-act-title');
    const actDotsEl = container.querySelector('#n16-act-dots');
    const modeCardEl = container.querySelector('#n16-mode-card');
    const modeNameEl = container.querySelector('#n16-mode-name');
    const modeSubEl = container.querySelector('#n16-mode-sub');
    const modeIconEl = container.querySelector('#n16-mode-icon');
    const stepsEl = container.querySelector('#n16-steps');
    const parEl = container.querySelector('#n16-par');
    const rosesEl = container.querySelector('#n16-roses');
    const whisperEl = container.querySelector('#n16-whisper');
    const overlayEl = container.querySelector('#n16-overlay');
    const ovKickerEl = container.querySelector('#n16-ov-kicker');
    const ovTitleEl = container.querySelector('#n16-ov-title');
    const ovQuoteEl = container.querySelector('#n16-ov-quote');
    const ovDescEl = container.querySelector('#n16-ov-desc');
    const howGridEl = container.querySelector('#n16-how-grid');
    const ovPrimaryBtn = container.querySelector('#n16-ov-primary');
    const ovFinaleBtn = container.querySelector('#n16-ov-finale');
    const undoBtn = container.querySelector('#n16-undo');
    const resetBtn = container.querySelector('#n16-reset');
    const hintBtn = container.querySelector('#n16-hint');
    const howtoBtn = container.querySelector('#n16-howto');
    const statusEl = container.querySelector('#n16-status');
    const finaleStage = container.querySelector('#n16-finale-stage');
    const folioWrapEl = container.querySelector('#n16-folio-wrap');
    const folioSparksEl = container.querySelector('#n16-folio-sparks');
    const waxBtn = container.querySelector('#n16-wax-btn');
    const unsealBtn = container.querySelector('#n16-unseal-btn');
    const letterPaperEl = container.querySelector('#n16-letter-paper');
    const sealedEmblemEl = container.querySelector('#n16-sealed-emblem');
    const sealHeartBtn = container.querySelector('#n16-seal-heart-btn');
    const nyTeaserCdEl = container.querySelector('#n16-ny-teaser-cd');
    const backBalletBtn = container.querySelector('#n16-back-ballet');
    const reopenWrapEl = container.querySelector('#n16-reopen-wrap');
    const reopenBtn = container.querySelector('#n16-reopen-btn');

    // Game State
    let actIdx = 0;
    let overlayAction = 'start';
    let grid = [];
    let H = 7, W = 10;
    let hearts = [];
    let roses = [];
    let pedals = new Set();
    let mikey = { r: 5, c: 1, vx: 1, vy: 5 };
    let tina = { r: 5, c: 8, vx: 8, vy: 5 };
    let collectedRoses = new Set();
    let mode = 0; // 0 = Mirror, 1 = Parallel
    let steps = 0;
    let history = [];
    let celebrating = false;
    let celebrateTimer = 0;
    let particles = [];
    let flipFlash = 0;
    let animTick = 0;

    function setWhisper(msg, rose = false) {
      whisperEl.className = 'n16-whisper-bar' + (rose ? ' rose' : '');
      whisperEl.textContent = msg;
    }

    function spawnBalletParticles(gx, gy, colors, count = 14, heartsMode = false) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 0.6 + Math.random() * 2.2;
        particles.push({
          gx: gx + 0.5, gy: gy + 0.5,
          vx: Math.cos(a) * s * 0.035,
          vy: Math.sin(a) * s * 0.035 - 0.03,
          r: 2.5 + Math.random() * 3.5,
          color: colors[i % colors.length],
          isHeart: heartsMode && i % 2 === 0,
          life: 1
        });
      }
    }

    function isRopeOpen() {
      return pedals.has(`${mikey.r},${mikey.c}`) || pedals.has(`${tina.r},${tina.c}`);
    }

    function updateHUD() {
      const act = ACTS[actIdx];
      actKickerEl.textContent = `Act ${act.roman} of IV`;
      actTitleEl.textContent = act.name;
      Array.from(actDotsEl.children).forEach((d, i) => {
        d.className = 'n16-act-dot' + (i < actIdx ? ' done' : i === actIdx ? ' active' : '');
      });
      stepsEl.textContent = String(steps);
      parEl.textContent = String(act.par);
      rosesEl.textContent = `${collectedRoses.size}/${roses.length}`;

      modeCardEl.classList.toggle('parallel', mode === 1);
      modeNameEl.textContent = mode === 0 ? 'Mirror Waltz' : 'Parallel Waltz';
      modeSubEl.textContent = mode === 0 ? 'Left / Right move opposite' : 'Both dancers move same way';
      modeIconEl.textContent = mode === 0 ? '⇄' : '⇉';
    }

    function loadAct(idx) {
      actIdx = idx;
      const act = ACTS[idx];
      grid = act.grid.map(r => r.split(''));
      H = grid.length;
      W = grid[0].length;
      hearts = [];
      roses = [];
      pedals = new Set();

      for (let r = 0; r < H; r++) {
        for (let c = 0; c < W; c++) {
          const ch = grid[r][c];
          if (ch === 'M') mikey = { r, c, vx: c, vy: r };
          else if (ch === 'T') tina = { r, c, vx: c, vy: r };
          else if (ch === 'H') hearts.push(`${r},${c}`);
          else if (ch === 'R') roses.push(`${r},${c}`);
          else if (ch === 'B') pedals.add(`${r},${c}`);
        }
      }

      collectedRoses = new Set();
      mode = 0;
      steps = 0;
      history = [];
      celebrating = false;
      celebrateTimer = 0;
      particles = [];
      flipFlash = 0;
      setWhisper(act.tip);
      updateHUD();
    }

    // Live Client-Side BFS Stage Director Hint
    function computeDirectorHint() {
      const heartSet = new Set(hearts);
      const roseMap = new Map(roses.map((k, i) => [k, i]));
      const allMask = (1 << roses.length) - 1;
      let initMask = 0;
      collectedRoses.forEach(k => { if (roseMap.has(k)) initMask |= (1 << roseMap.get(k)); });

      const startKey = `${mikey.r},${mikey.c},${tina.r},${tina.c},${initMask},${mode}`;
      const queue = [{ mr: mikey.r, mc: mikey.c, tr: tina.r, tc: tina.c, mask: initMask, md: mode, first: null, depth: 0 }];
      const seen = new Set([startKey]);
      const dirs = [['U', -1, 0, -1, 0], ['D', 1, 0, 1, 0], ['L', 0, -1, 0, 1], ['R', 0, 1, 0, -1]];

      let visited = 0;
      while (queue.length > 0 && visited < 28000) {
        const cur = queue.shift();
        visited++;
        const mKey = `${cur.mr},${cur.mc}`, tKey = `${cur.tr},${cur.tc}`;
        if (heartSet.has(mKey) && heartSet.has(tKey) && mKey !== tKey && cur.mask === allMask) {
          return cur.first;
        }
        if (cur.depth >= 28) continue;

        const open = pedals.has(mKey) || pedals.has(tKey);
        const canIn = (r, c) => {
          if (r < 0 || r >= H || c < 0 || c >= W) return false;
          const ch = grid[r][c];
          if (ch === '#') return false;
          if (ch === 'V' && !open) return false;
          return true;
        };

        for (const [dn, mdr, mdc, tdrMir, tdcMir] of dirs) {
          const tdr = cur.md === 1 ? mdr : tdrMir;
          const tdc = cur.md === 1 ? mdc : tdcMir;
          let nmr = canIn(cur.mr + mdr, cur.mc + mdc) ? cur.mr + mdr : cur.mr;
          let nmc = canIn(cur.mr + mdr, cur.mc + mdc) ? cur.mc + mdc : cur.mc;
          let ntr = canIn(cur.tr + tdr, cur.tc + tdc) ? cur.tr + tdr : cur.tr;
          let ntc = canIn(cur.tr + tdr, cur.tc + tdc) ? cur.tc + tdc : cur.tc;

          if (nmr === ntr && nmc === ntc) {
            if (nmr === cur.mr && nmc === cur.mc) { ntr = cur.tr; ntc = cur.tc; }
            else if (ntr === cur.tr && ntc === cur.tc) { nmr = cur.mr; nmc = cur.mc; }
            else { nmr = cur.mr; nmc = cur.mc; ntr = cur.tr; ntc = cur.tc; }
          }
          if (nmr === cur.tr && nmc === cur.tc && ntr === cur.mr && ntc === cur.mc) {
            nmr = cur.mr; nmc = cur.mc; ntr = cur.tr; ntc = cur.tc;
          }
          if (nmr === cur.mr && nmc === cur.mc && ntr === cur.tr && ntc === cur.tc) continue;

          let nmask = cur.mask;
          const nk1 = `${nmr},${nmc}`, nk2 = `${ntr},${ntc}`;
          if (roseMap.has(nk1)) nmask |= (1 << roseMap.get(nk1));
          if (roseMap.has(nk2)) nmask |= (1 << roseMap.get(nk2));

          let nmd = cur.md;
          const mf = (nmr !== cur.mr || nmc !== cur.mc) && grid[nmr][nmc] === 'F';
          const tf = (ntr !== cur.tr || ntc !== cur.tc) && grid[ntr][ntc] === 'F';
          if (mf !== tf) nmd = 1 - nmd;

          const key = `${nmr},${nmc},${ntr},${ntc},${nmask},${nmd}`;
          if (!seen.has(key)) {
            seen.add(key);
            queue.push({ mr: nmr, mc: nmc, tr: ntr, tc: ntc, mask: nmask, md: nmd, first: cur.first || dn, depth: cur.depth + 1 });
          }
        }
      }
      return null;
    }

    function stepDancers(dir) {
      if (celebrating || !overlayEl.classList.contains('hidden')) return;
      const dMap = { U: [-1, 0, -1, 0], D: [1, 0, 1, 0], L: [0, -1, 0, 1], R: [0, 1, 0, -1] };
      const [mdr, mdc, tdrMir, tdcMir] = dMap[dir];
      const tdr = mode === 1 ? mdr : tdrMir;
      const tdc = mode === 1 ? mdc : tdcMir;

      const open = isRopeOpen();
      const canIn = (r, c) => {
        if (r < 0 || r >= H || c < 0 || c >= W) return false;
        const ch = grid[r][c];
        if (ch === '#') return false;
        if (ch === 'V' && !open) return false;
        return true;
      };

      let nmr = canIn(mikey.r + mdr, mikey.c + mdc) ? mikey.r + mdr : mikey.r;
      let nmc = canIn(mikey.r + mdr, mikey.c + mdc) ? mikey.c + mdc : mikey.c;
      let ntr = canIn(tina.r + tdr, tina.c + tdc) ? tina.r + tdr : tina.r;
      let ntc = canIn(tina.r + tdr, tina.c + tdc) ? tina.c + tdc : tina.c;

      if (nmr === ntr && nmc === ntc) {
        if (nmr === mikey.r && nmc === mikey.c) { ntr = tina.r; ntc = tina.c; }
        else if (ntr === tina.r && ntc === tina.c) { nmr = mikey.r; nmc = mikey.c; }
        else { nmr = mikey.r; nmc = mikey.c; ntr = tina.r; ntc = tina.c; }
      }
      if (nmr === tina.r && nmc === tina.c && ntr === mikey.r && ntc === mikey.c) {
        nmr = mikey.r; nmc = mikey.c; ntr = tina.r; ntc = tina.c;
      }

      if (nmr === mikey.r && nmc === mikey.c && ntr === tina.r && ntc === tina.c) {
        playChime(210, 'sine', 0.1, 0.04);
        return;
      }

      history.push({
        mr: mikey.r, mc: mikey.c, tr: tina.r, tc: tina.c,
        roses: new Set(collectedRoses), mode, steps
      });

      const mMoved = nmr !== mikey.r || nmc !== mikey.c;
      const tMoved = ntr !== tina.r || ntc !== tina.c;
      mikey.r = nmr; mikey.c = nmc;
      tina.r = ntr; tina.c = ntc;
      steps++;

      // Tiny stardust trail
      if (mMoved) spawnBalletParticles(mikey.c, mikey.r, ['#FEF08A', '#FCA5A5'], 4);
      if (tMoved) spawnBalletParticles(tina.c, tina.r, ['#FBCFE8', '#FEF08A'], 4);

      // Rose pickups
      const mKey = `${mikey.r},${mikey.c}`, tKey = `${tina.r},${tina.c}`;
      let pickedRose = false;
      if (grid[mikey.r][mikey.c] === 'R' && !collectedRoses.has(mKey)) {
        collectedRoses.add(mKey);
        pickedRose = true;
        spawnBalletParticles(mikey.c, mikey.r, ['#F43F5E', '#FEF08A', '#FBCFE8'], 14, true);
      }
      if (grid[tina.r][tina.c] === 'R' && !collectedRoses.has(tKey)) {
        collectedRoses.add(tKey);
        pickedRose = true;
        spawnBalletParticles(tina.c, tina.r, ['#F43F5E', '#FEF08A', '#FBCFE8'], 14, true);
      }
      if (pickedRose) {
        playChord([659.25, 880, 1046.5], 'triangle', 0.055);
        setWhisper('Crimson Rose gathered! Now waltz toward the Twin Mistletoe Hearts!', true);
      } else {
        playChime(440 + (steps % 4) * 55, 'sine', 0.1, 0.038);
      }

      // Ribbon flip check
      const mf = mMoved && grid[mikey.r][mikey.c] === 'F';
      const tf = tMoved && grid[tina.r][tina.c] === 'F';
      if (mf !== tf) {
        mode = 1 - mode;
        flipFlash = 1;
        playChord([523.25, 783.99], 'sine', 0.055);
        setWhisper(mode === 1 ? 'Ribbon Flip! Now in PARALLEL WALTZ (both dancers step the same way)!' : 'Ribbon Flip! Back to MIRROR WALTZ (Left & Right move opposite)!', true);
      }

      if (isRopeOpen() && !open) {
        playChime(783.99, 'triangle', 0.18, 0.055);
        setWhisper('Brass Pedal pressed — the Crimson Velvet Rope is lowered!', false);
      }

      updateHUD();

      // Check Mistletoe Reunion!
      const heartSet = new Set(hearts);
      if (heartSet.has(mKey) && heartSet.has(tKey) && mKey !== tKey) {
        if (collectedRoses.size === roses.length) {
          triggerActFinale();
        } else {
          setWhisper(`Gather all ${roses.length} Crimson Roses before the final bow under the Mistletoe!`, true);
        }
      }
    }

    function triggerActFinale() {
      celebrating = true;
      celebrateTimer = 0;
      const act = ACTS[actIdx];
      setWhisper('Mistletoe Reunion! Bravo!!', true);

      // Play Sugar Plum Fairy celesta arpeggio
      SUGAR_PLUM_MOTIF.forEach((f, i) => playChime(f, 'triangle', 0.3, 0.06, i * 0.14));

      // Shower roses & hearts
      const midC = (mikey.c + tina.c) / 2;
      const midR = (mikey.r + tina.r) / 2;
      spawnBalletParticles(midC, midR, ['#F43F5E', '#FBCFE8', '#FEF08A', '#86EFAC'], 32, true);

      setTimeout(() => {
        if (!document.body.contains(theaterEl)) return;
        howGridEl.style.display = 'none';
        ovQuoteEl.style.display = 'block';
        ovQuoteEl.textContent = act.quote;

        if (actIdx < ACTS.length - 1) {
          const next = ACTS[actIdx + 1];
          overlayAction = 'next';
          ovKickerEl.textContent = `Act ${act.roman} Curtain Call · ${steps} Steps (Par ${act.par})`;
          ovTitleEl.textContent = `Up Next: Act ${next.roman} · ${next.name}`;
          ovDescEl.textContent = next.tip;
          ovPrimaryBtn.textContent = `Begin Act ${next.roman}`;
          ovPrimaryBtn.classList.remove('ghost');
          ovFinaleBtn.style.display = 'none';
          overlayEl.classList.remove('hidden');
        } else {
          localStorage.setItem('n16_ballet_won', '1');
          const rewarded = awardCoinsOnce('n16_ballet_bonus', 1000, 'Node 16: Nutcracker Midnight Ballet');
          if (window.NodeEngine && typeof window.NodeEngine.unlockAchievement === 'function') {
            window.NodeEngine.unlockAchievement(16, 'grand_choreographer', '🩰 Grand Choreographer', 'Reunited Mikey & Tina across all 4 acts of the Midnight Ballet', '🩰');
          }
          overlayAction = 'replay';
          ovKickerEl.textContent = 'Standing Ovation · Christmas + Birthday Finale Unlocked';
          ovTitleEl.textContent = 'Grand Midnight Encore!';
          ovDescEl.innerHTML = `Every rose gathered, every waltz perfected beneath the mistletoe. Your <strong>Grand Christmas + Birthday Finale Letter</strong> is now unsealed and waiting for you, Tina!`;
          ovPrimaryBtn.textContent = 'Dance Again From Act I';
          ovPrimaryBtn.classList.add('ghost');
          ovFinaleBtn.style.display = 'inline-flex';
          reopenWrapEl.style.display = 'block';
          statusEl.textContent = rewarded
            ? 'Standing ovation! +1,000 MikeyCoins awarded — open your Grand Christmas + Birthday Finale Letter!'
            : 'All 4 Ballet Acts complete! Open your Grand Christmas + Birthday Finale Letter!';
          overlayEl.classList.remove('hidden');
        }
      }, 1550);
    }

    function drawDancer(cx, cy, tile, who, time) {
      ctx.save();
      const hop = Math.abs(Math.sin(time * 0.1 + (who === 'T' ? 1.4 : 0))) * 2.5;
      ctx.translate(cx, cy - hop);

      // Warm stage floor shadow
      ctx.fillStyle = 'rgba(12, 3, 6, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, tile * 0.35 + hop, tile * 0.27, tile * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();

      if (who === 'M') {
        // Nutcracker Prince Mikey — Royal Crimson Coat + Gold Epaulets + Shako Hat
        ctx.fillStyle = '#B91C1C';
        ctx.strokeStyle = '#F5D59B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-tile * 0.2, -tile * 0.02, tile * 0.4, tile * 0.34, 6);
        ctx.fill();
        ctx.stroke();
        // Gold cross-buttons
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(-tile * 0.1, tile * 0.08, tile * 0.2, 2.5);
        ctx.fillRect(-tile * 0.1, tile * 0.18, tile * 0.2, 2.5);
        // Face
        ctx.fillStyle = '#FDE4C8';
        ctx.beginPath();
        ctx.arc(0, -tile * 0.14, tile * 0.17, 0, Math.PI * 2);
        ctx.fill();
        // Rosy cheeks & cute eyes
        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.beginPath();
        ctx.arc(-tile * 0.09, -tile * 0.11, tile * 0.04, 0, Math.PI * 2);
        ctx.arc(tile * 0.09, -tile * 0.11, tile * 0.04, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E1B18';
        ctx.beginPath();
        ctx.arc(-tile * 0.06, -tile * 0.16, 2.2, 0, Math.PI * 2);
        ctx.arc(tile * 0.06, -tile * 0.16, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Nutcracker Royal Hat
        ctx.fillStyle = '#2B0912';
        ctx.strokeStyle = '#DFBD69';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-tile * 0.16, -tile * 0.41, tile * 0.32, tile * 0.18, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(0, -tile * 0.44, tile * 0.055, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Sugar Plum Ballerina Tina — Blush Ivory Tutu + Golden Tiara
        ctx.fillStyle = '#F9A8D4';
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -tile * 0.06);
        ctx.lineTo(-tile * 0.29, tile * 0.3);
        ctx.quadraticCurveTo(0, tile * 0.38, tile * 0.29, tile * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gold bodice sash
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(-tile * 0.12, tile * 0.06, tile * 0.24, 3);
        // Hair bun & Face
        ctx.fillStyle = '#4A2618';
        ctx.beginPath();
        ctx.arc(0, -tile * 0.22, tile * 0.19, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE4C8';
        ctx.beginPath();
        ctx.arc(0, -tile * 0.14, tile * 0.16, 0, Math.PI * 2);
        ctx.fill();
        // Blush & eyes
        ctx.fillStyle = 'rgba(244, 63, 94, 0.38)';
        ctx.beginPath();
        ctx.arc(-tile * 0.085, -tile * 0.11, tile * 0.04, 0, Math.PI * 2);
        ctx.arc(tile * 0.085, -tile * 0.11, tile * 0.04, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E1B18';
        ctx.beginPath();
        ctx.arc(-tile * 0.055, -tile * 0.16, 2.2, 0, Math.PI * 2);
        ctx.arc(tile * 0.055, -tile * 0.16, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Miniature Golden Tiara
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.moveTo(-tile * 0.12, -tile * 0.3);
        ctx.lineTo(-tile * 0.06, -tile * 0.41);
        ctx.lineTo(0, -tile * 0.34);
        ctx.lineTo(tile * 0.06, -tile * 0.41);
        ctx.lineTo(tile * 0.12, -tile * 0.3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function renderBalletLoop() {
      if (!document.body.contains(canvas)) return;
      animTick++;

      // Smoothly interpolate dancer coordinates
      mikey.vx += (mikey.c - mikey.vx) * 0.28;
      mikey.vy += (mikey.r - mikey.vy) * 0.28;
      tina.vx += (tina.c - tina.vx) * 0.28;
      tina.vy += (tina.r - tina.vy) * 0.28;

      if (celebrating) {
        celebrateTimer++;
        if (celebrateTimer % 8 === 0) {
          spawnBalletParticles((mikey.c + tina.c) / 2, (mikey.r + tina.r) / 2, ['#F43F5E', '#FEF08A', '#FBCFE8'], 5, true);
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Warm Theater Stage Backdrop Glow
      const bg = ctx.createRadialGradient(canvas.width / 2, 40, 20, canvas.width / 2, canvas.height / 2, canvas.width * 0.7);
      bg.addColorStop(0, '#330D19');
      bg.addColorStop(1, '#120308');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const pad = 22;
      const tile = Math.floor(Math.min((canvas.width - pad * 2) / W, (canvas.height - pad * 2 - 14) / H));
      const offX = Math.floor((canvas.width - tile * W) / 2);
      const offY = Math.floor((canvas.height - tile * H) / 2) + 8;

      const open = isRopeOpen();

      // Draw Ballroom Floor & Tiles
      for (let r = 0; r < H; r++) {
        for (let c = 0; c < W; c++) {
          const x = offX + c * tile;
          const y = offY + r * tile;
          const ch = grid[r][c];
          const key = `${r},${c}`;

          if (ch === '#') {
            // Velvet border base + festive frosted pine or gold urn
            ctx.fillStyle = '#240710';
            ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
            ctx.fillStyle = '#134E3A';
            ctx.beginPath();
            ctx.moveTo(x + tile * 0.5, y + tile * 0.14);
            ctx.lineTo(x + tile * 0.17, y + tile * 0.78);
            ctx.lineTo(x + tile * 0.83, y + tile * 0.78);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(223, 189, 105, 0.45)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            // Tiny golden star topper
            ctx.fillStyle = '#FDE047';
            ctx.beginPath();
            ctx.arc(x + tile * 0.5, y + tile * 0.14, 3, 0, Math.PI * 2);
            ctx.fill();
            continue;
          }

          // Checkerboard Champagne-Velvet Marble Floor
          const isEven = (r + c) % 2 === 0;
          ctx.fillStyle = isEven ? '#2F111B' : '#250D15';
          ctx.beginPath();
          ctx.roundRect(x + 1.5, y + 1.5, tile - 3, tile - 3, 6);
          ctx.fill();
          ctx.strokeStyle = 'rgba(223, 189, 105, 0.14)';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Twin Mistletoe Heart Spotlights
          if (ch === 'H') {
            const pulse = 0.75 + Math.sin(animTick * 0.08) * 0.22;
            ctx.save();
            ctx.fillStyle = `rgba(250, 204, 21, ${0.22 * pulse})`;
            ctx.beginPath();
            ctx.arc(x + tile * 0.5, y + tile * 0.5, tile * 0.44, 0, Math.PI * 2);
            ctx.fill();
            ctx.translate(x + tile * 0.5, y + tile * 0.52);
            ctx.fillStyle = '#F43F5E';
            ctx.strokeStyle = '#FEF08A';
            ctx.lineWidth = 1.6;
            const s = tile * 0.22;
            ctx.beginPath();
            ctx.moveTo(0, s * 0.75);
            ctx.bezierCurveTo(-s * 1.2, 0, -s * 0.9, -s, 0, -s * 0.35);
            ctx.bezierCurveTo(s * 0.9, -s, s * 1.2, 0, 0, s * 0.75);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Brass Floor Pedal
          if (ch === 'B') {
            ctx.save();
            ctx.translate(x + tile * 0.5, y + tile * 0.5);
            ctx.fillStyle = open ? '#34D399' : '#D97706';
            ctx.strokeStyle = '#FEF08A';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, tile * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#FFFBEB';
            ctx.font = `bold ${Math.round(tile * 0.32)}px serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('♪', 0, 1);
            ctx.restore();
          }

          // Velvet Stanchion Rope Barrier
          if (ch === 'V') {
            ctx.save();
            if (!open) {
              ctx.strokeStyle = '#EF4444';
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(x + 8, y + tile * 0.5);
              ctx.quadraticCurveTo(x + tile * 0.5, y + tile * 0.72, x + tile - 8, y + tile * 0.5);
              ctx.stroke();
              ctx.fillStyle = '#DFBD69';
              ctx.beginPath();
              ctx.arc(x + 8, y + tile * 0.5, 5, 0, Math.PI * 2);
              ctx.arc(x + tile - 8, y + tile * 0.5, 5, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
              ctx.setLineDash([4, 4]);
              ctx.strokeRect(x + 6, y + 6, tile - 12, tile - 12);
              ctx.setLineDash([]);
            }
            ctx.restore();
          }

          // Ballet Ribbon Flip Tile
          if (ch === 'F') {
            ctx.save();
            ctx.translate(x + tile * 0.5, y + tile * 0.5);
            ctx.rotate(animTick * 0.035);
            ctx.strokeStyle = mode === 1 ? '#7DD3FC' : '#F9A8D4';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(0, 0, tile * 0.3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#FEF08A';
            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
              const a = (i * Math.PI) / 2;
              ctx.lineTo(Math.cos(a) * tile * 0.24, Math.sin(a) * tile * 0.24);
              ctx.lineTo(Math.cos(a + Math.PI / 4) * tile * 0.09, Math.sin(a + Math.PI / 4) * tile * 0.09);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Floating Crimson Rose
          if (ch === 'R' && !collectedRoses.has(key)) {
            const bob = Math.sin(animTick * 0.08 + r + c) * 2.5;
            ctx.save();
            ctx.translate(x + tile * 0.5, y + tile * 0.5 + bob);
            ctx.fillStyle = '#16A34A';
            ctx.beginPath();
            ctx.ellipse(-6, 7, 7, 3.5, -0.4, 0, Math.PI * 2);
            ctx.ellipse(6, 7, 7, 3.5, 0.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#E11D48';
            ctx.shadowColor = '#FB7185';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(0, -1, tile * 0.19, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FECDD3';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(0, -1, tile * 0.1, 0, Math.PI * 1.5);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Sweeping Golden Opera Spotlights onto the Twin Mistletoe Hearts
      if (hearts.length === 2) {
        const [hr, hc] = hearts[0].split(',').map(Number);
        const [hr2, hc2] = hearts[1].split(',').map(Number);
        const midX = offX + ((hc + hc2) / 2 + 0.5) * tile;
        const midY = offY + ((hr + hr2) / 2 + 0.5) * tile;

        ctx.save();
        const beam = ctx.createLinearGradient(midX, 0, midX, midY + tile);
        beam.addColorStop(0, celebrating ? 'rgba(254, 240, 138, 0.42)' : 'rgba(254, 240, 138, 0.18)');
        beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(midX - 24, 0);
        ctx.lineTo(midX + 24, 0);
        ctx.lineTo(midX + tile * 1.4, midY + tile * 0.8);
        ctx.lineTo(midX - tile * 1.4, midY + tile * 0.8);
        ctx.closePath();
        ctx.fill();

        // Hanging Mistletoe Sprig at top center above the Hearts
        ctx.fillStyle = '#15803D';
        ctx.beginPath();
        ctx.ellipse(midX - 10, offY + 6, 10, 4.5, -0.35, 0, Math.PI * 2);
        ctx.ellipse(midX + 10, offY + 6, 10, 4.5, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(midX - 3, offY + 9, 3, 0, Math.PI * 2);
        ctx.arc(midX + 3, offY + 9, 3, 0, Math.PI * 2);
        ctx.arc(midX, offY + 13, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Dancers (twirl gently during Mistletoe Celebration!)
      let mx = offX + (mikey.vx + 0.5) * tile;
      let my = offY + (mikey.vy + 0.5) * tile;
      let tx = offX + (tina.vx + 0.5) * tile;
      let ty = offY + (tina.vy + 0.5) * tile;

      if (celebrating) {
        const cx = (mx + tx) / 2, cy = (my + ty) / 2;
        const rad = tile * 0.42;
        const ang = celebrateTimer * 0.12;
        mx = cx + Math.cos(ang + Math.PI) * rad;
        my = cy + Math.sin(ang + Math.PI) * rad * 0.45;
        tx = cx + Math.cos(ang) * rad;
        ty = cy + Math.sin(ang) * rad * 0.45;
      }

      drawDancer(mx, my, tile, 'M', animTick);
      drawDancer(tx, ty, tile, 'T', animTick);

      // Ribbon Flip Stage Flash
      if (flipFlash > 0.02) {
        ctx.fillStyle = mode === 1 ? `rgba(125, 211, 252, ${flipFlash * 0.22})` : `rgba(249, 168, 212, ${flipFlash * 0.22})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        flipFlash *= 0.88;
      }

      // Particles (Petals, Stardust & Mini Hearts)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.gx += p.vx; p.gy += p.vy; p.life -= 0.024;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        const px = offX + p.gx * tile, py = offY + p.gy * tile;
        if (p.isHeart) {
          ctx.font = '13px serif';
          ctx.textAlign = 'center';
          ctx.fillText('♥', px, py);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      requestAnimationFrame(renderBalletLoop);
    }
    requestAnimationFrame(renderBalletLoop);

    // ── GRAND CHRISTMAS + BIRTHDAY FINALE LETTER PRIZE STAGE ──
    let finaleUnsealed = false;
    let finaleHeartSealed = localStorage.getItem('n16_finale_hearted') === '1';

    if (finaleHeartSealed) {
      sealHeartBtn.classList.add('sealed');
      sealHeartBtn.textContent = '♥ Memory Sealed Forever (+1,500 MC Claimed)';
      if (sealedEmblemEl) sealedEmblemEl.classList.add('stamped');
    }

    function updateTeaserCountdown() {
      if (!nyTeaserCdEl) return;
      const st = getNewYearLock();
      if (!st.locked) {
        nyTeaserCdEl.textContent = 'Unlocked Now!';
        return;
      }
      const p = formatCountdownParts(st.msLeft);
      nyTeaserCdEl.textContent = `${p.d}d : ${p.h}h : ${p.m}m : ${p.s}s`;
    }
    updateTeaserCountdown();
    const teaserInterval = setInterval(() => {
      if (!document.body.contains(theaterEl)) { clearInterval(teaserInterval); return; }
      updateTeaserCountdown();
    }, 1000);

    function openFinaleStage() {
      theaterEl.style.display = 'none';
      reopenWrapEl.style.display = 'none';
      finaleStage.classList.remove('hidden');
      if (finaleUnsealed) {
        folioWrapEl.style.display = 'none';
        letterPaperEl.classList.remove('hidden');
      } else {
        folioWrapEl.style.display = 'flex';
        letterPaperEl.classList.add('hidden');
      }
      playChord([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.06);
      statusEl.textContent = 'The Grand Christmas + Birthday Finale Keepsake Letter.';
    }

    function breakFinaleSeal() {
      if (finaleUnsealed) return;
      finaleUnsealed = true;
      waxBtn.classList.add('breaking');
      unsealBtn.disabled = true;

      folioSparksEl.innerHTML = '';
      for (let i = 0; i < 26; i++) {
        const ang = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
        const dist = 75 + Math.random() * 115;
        const sp = document.createElement('span');
        sp.className = 'n16-fspark';
        sp.style.setProperty('--fx', `${Math.cos(ang) * dist}px`);
        sp.style.setProperty('--fy', `${Math.sin(ang) * dist}px`);
        sp.style.background = i % 3 === 0 ? '#F9A8D4' : i % 3 === 1 ? '#FEF08A' : '#FFFFFF';
        folioSparksEl.appendChild(sp);
      }

      SUGAR_PLUM_MOTIF.slice(0, 5).forEach((f, i) => playChime(f, 'triangle', 0.34, 0.065, i * 0.11));

      setTimeout(() => {
        folioWrapEl.style.display = 'none';
        letterPaperEl.classList.remove('hidden');
      }, 680);
    }

    sealHeartBtn.addEventListener('click', () => {
      if (finaleHeartSealed) return;
      finaleHeartSealed = true;
      localStorage.setItem('n16_finale_hearted', '1');
      sealHeartBtn.classList.add('sealed');
      sealHeartBtn.textContent = '♥ Memory Sealed Forever (+1,500 MC Added!)';
      if (sealedEmblemEl) sealedEmblemEl.classList.add('stamped');
      playChord([523.25, 659.25, 783.99, 1046.5, 1318.5], 'triangle', 0.07);
      awardCoinsOnce('n16_finale_bonus', 1500, 'Node 16: Christmas + Birthday Grand Finale');
      statusEl.textContent = 'Christmas + Birthday Finale sealed in your heart! +1,500 MikeyCoins added.';
    });

    function backToBallet() {
      finaleStage.classList.add('hidden');
      theaterEl.style.display = 'grid';
      if (localStorage.getItem('n16_ballet_won') === '1') {
        reopenWrapEl.style.display = 'block';
      }
    }

    // Event Bindings
    ovPrimaryBtn.addEventListener('click', () => {
      overlayEl.classList.add('hidden');
      if (overlayAction === 'next') loadAct(actIdx + 1);
      else if (overlayAction === 'replay') loadAct(0);
    });

    ovFinaleBtn.addEventListener('click', openFinaleStage);
    reopenBtn.addEventListener('click', openFinaleStage);
    waxBtn.addEventListener('click', breakFinaleSeal);
    unsealBtn.addEventListener('click', breakFinaleSeal);
    backBalletBtn.addEventListener('click', backToBallet);

    undoBtn.addEventListener('click', () => {
      if (celebrating || history.length === 0 || !overlayEl.classList.contains('hidden')) return;
      const snap = history.pop();
      mikey.r = snap.mr; mikey.c = snap.mc; mikey.vx = snap.mc; mikey.vy = snap.mr;
      tina.r = snap.tr; tina.c = snap.tc; tina.vx = snap.tc; tina.vy = snap.tr;
      collectedRoses = snap.roses;
      mode = snap.mode;
      steps = snap.steps;
      playChime(360, 'sine', 0.12, 0.045);
      updateHUD();
    });

    resetBtn.addEventListener('click', () => {
      if (celebrating || !overlayEl.classList.contains('hidden')) return;
      loadAct(actIdx);
      playChime(300, 'sine', 0.14, 0.045);
    });

    hintBtn.addEventListener('click', () => {
      if (celebrating || !overlayEl.classList.contains('hidden')) return;
      const dir = computeDirectorHint();
      if (!dir) {
        setWhisper('No path from here — tap Undo (Z) or Reset (R) to adjust your steps!', true);
        playChime(210, 'sine', 0.18, 0.05);
        return;
      }
      const labels = { U: 'UP ▲', D: 'DOWN ▼', L: 'LEFT ◀', R: 'RIGHT ▶' };
      setWhisper(`Stage Director’s Hint: Step ${labels[dir]}!`, true);
      playChord([659.25, 880], 'sine', 0.05);
    });

    howtoBtn.addEventListener('click', () => {
      if (celebrating) return;
      overlayAction = 'resume';
      ovKickerEl.textContent = 'Royal Christmas Opera · Choreography Rules';
      ovTitleEl.textContent = 'How to Conduct the Duet';
      ovQuoteEl.style.display = 'none';
      howGridEl.style.display = 'grid';
      ovDescEl.textContent = 'Guide both Prince Mikey and Ballerina Tina together across the ballroom stage!';
      ovPrimaryBtn.textContent = 'Resume Act ' + ACTS[actIdx].roman;
      ovPrimaryBtn.classList.remove('ghost');
      ovFinaleBtn.style.display = 'none';
      overlayEl.classList.remove('hidden');
    });

    container.querySelectorAll('.n16-dpad-btn').forEach(b => {
      b.addEventListener('click', () => stepDancers(b.dataset.dir));
    });

    // Swipe support on stage canvas
    let swipePt = null;
    canvas.addEventListener('pointerdown', (e) => { swipePt = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', (e) => {
      if (!swipePt) return;
      const dx = e.clientX - swipePt.x, dy = e.clientY - swipePt.y;
      swipePt = null;
      if (Math.hypot(dx, dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) stepDancers(dx > 0 ? 'R' : 'L');
      else stepDancers(dy > 0 ? 'D' : 'U');
    });

    const onKey = (e) => {
      if (!document.body.contains(theaterEl)) {
        window.removeEventListener('keydown', onKey);
        return;
      }
      if (!overlayEl.classList.contains('hidden') || !finaleStage.classList.contains('hidden')) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowUp' || k === 'w') { e.preventDefault(); stepDancers('U'); }
      else if (e.key === 'ArrowDown' || k === 's') { e.preventDefault(); stepDancers('D'); }
      else if (e.key === 'ArrowLeft' || k === 'a') { e.preventDefault(); stepDancers('L'); }
      else if (e.key === 'ArrowRight' || k === 'd') { e.preventDefault(); stepDancers('R'); }
      else if (k === 'z') undoBtn.click();
      else if (k === 'r') resetBtn.click();
      else if (k === 'h') hintBtn.click();
    };
    window.addEventListener('keydown', onKey);

    loadAct(0);
    if (localStorage.getItem('n16_ballet_won') === '1') {
      reopenWrapEl.style.display = 'block';
    }
    if (window.location.search.includes('finale') || window.location.search.includes('playbill')) {
      openFinaleStage();
    }
  }

  /* ── NODE 17: CHRISTMAS #7 — WINTER SOLSTICE 6-DOOR ADVENT CALENDAR ── */
  function buildNode17(container) {
    container.classList.add('theme-node17');
    const doors = [
      { day: '01', gift: 'Warm Compliment', note: 'You make ordinary days feel like something worth celebrating.' },
      { day: '02', gift: '+250 MikeyCoins', note: 'A little stocking stuffer of gold coins for the shop.' },
      { day: '03', gift: 'Late-Night Pass', note: 'Redeemable for one guilt-free late night talking about everything.' },
      { day: '04', gift: '+250 MikeyCoins', note: 'Another golden Christmas coin pouch tucked behind Door 4.' },
      { day: '05', gift: 'Song Dedication', note: 'Send me any song and I will listen on repeat thinking of you.' },
      { day: '06', gift: '+1,000 Bonus', note: 'All 6 Solstice Doors complete — full Advent Treasury unlocked!' }
    ];

    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n17-canvas"></canvas>
      <div class="arc2-inner">
        <div class="arc2-eyebrow">Christmas Gift VII · Node 17</div>
        <h1 class="arc2-title">Solstice Advent Calendar</h1>
        <p class="arc2-subtitle">Swing open all six golden Advent doors to reveal each little Christmas surprise and claim the +1,500 MikeyCoins calendar treasury.</p>

        <div class="n17-advent-grid">
          ${doors.map((d, i) => `
            <div class="n17-door-frame" data-door="${i}" role="button" tabindex="0">
              <div class="n17-door-interior">
                <div style="font-family:'Montserrat',sans-serif;font-size:0.64rem;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#E5CE8A;">${d.gift}</div>
                <div style="font-family:'Playfair Display',serif;font-size:0.92rem;line-height:1.45;color:#F3EFE6;margin-top:0.35rem;">${d.note}</div>
              </div>
              <div class="n17-door-leaf">
                <span style="font-family:'Montserrat',sans-serif;font-size:0.62rem;letter-spacing:1.6px;text-transform:uppercase;color:#9BA3B8;">Door</span>
                <div class="n17-door-num">${d.day}</div>
                <span style="font-size:0.68rem;color:#E5CE8A;">Tap to Open</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="arc2-status-bar" id="n17-status" style="color:#E5CE8A;">0 of 6 Advent doors opened</div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n17-canvas'), 'snow');
    const opened = new Set();
    let bonusGiven = false;

    container.querySelectorAll('.n17-door-frame').forEach(door => {
      door.addEventListener('click', () => {
        const idx = door.dataset.door;
        if (opened.has(idx)) return;
        opened.add(idx);
        door.classList.add('opened');
        playChime(523.25 + opened.size * 70, 'triangle', 0.22, 0.06);

        const st = container.querySelector('#n17-status');
        if (opened.size === doors.length) {
          st.textContent = 'All 6 Solstice Advent doors opened — +1,500 MikeyCoins added!';
          if (!bonusGiven) {
            bonusGiven = true;
            playChord([523.25, 659.25, 783.99, 1046.5]);
            awardCoinsOnce('n17_bonus', 1500, 'Node 17: Solstice Advent Calendar');
          }
        } else {
          st.textContent = `${opened.size} of 6 Advent doors opened`;
        }
      });
    });
  }

  /* ── NODE 18: CHRISTMAS #8 — WAX-SEALED NORTH POLE NICE LIST CERTIFICATE ── */
  function buildNode18(container) {
    container.classList.add('theme-node18');
    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n18-canvas"></canvas>
      <div class="arc2-inner">
        <div class="arc2-eyebrow">Christmas Gift VIII · Node 18</div>
        <h1 class="arc2-title">North Pole Official Telegram</h1>
        <p class="arc2-subtitle">Unrolled straight from the North Pole archives. Press the crimson wax seal below to certify your #1 spot on the Nice List.</p>

        <div class="n18-certificate">
          <div class="n18-cert-inner-border">
            <div style="font-family:'Montserrat',sans-serif;font-size:0.68rem;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:#8E6D28;">Department of Holiday Cheer · Registry No. 1225</div>
            <div style="font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:#153326;margin:0.5rem 0 0.25rem 0;">Official Nice List Certificate</div>
            <div style="font-family:'Great Vibes',cursive;font-size:2.9rem;color:#9B1C26;line-height:1.1;margin:0.4rem 0;">Bettina</div>
            <p style="font-family:'Inter',sans-serif;font-size:0.9rem;line-height:1.65;color:#2E4A3E;max-width:500px;margin:0.5rem auto 0 auto;">
              Is hereby officially recognized as <strong>#1 on the Nice List</strong> for bringing unmatched warmth, laughter, and light all year long. This certificate also grants <strong>One Free Forgiveness / Veto Pass</strong> redeemable whenever you need it—no questions asked.
            </p>

            <button type="button" class="n18-wax-stamp" id="n18-seal-btn">
              <span style="font-family:'Playfair Display',serif;font-size:1.1rem;font-weight:700;">#1</span>
              <span id="n18-seal-text">Stamp Seal</span>
            </button>
          </div>
        </div>

        <div class="arc2-status-bar" id="n18-status" style="color:#D4AF5A;">Tap the crimson wax seal to certify and claim +1,000 MikeyCoins.</div>
        ${footerButtonsHTML('Continue to Map')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n18-canvas'), 'snow');
    let stamped = false;
    container.querySelector('#n18-seal-btn').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      btn.classList.remove('stamped');
      void btn.offsetWidth;
      btn.classList.add('stamped');
      container.querySelector('#n18-seal-text').textContent = 'CERTIFIED';
      playChord([440, 554.37, 659.25, 880], 'triangle', 0.07);
      if (!stamped) {
        stamped = true;
        container.querySelector('#n18-status').textContent = 'Officially Wax-Sealed! #1 Nice List & Veto Pass active (+1,000 MikeyCoins).';
        awardCoinsOnce('n18_bonus', 1000, 'Node 18: Official Nice List Seal');
      }
    });
  }

  /* ── NODE 19: CHRISTMAS #9 — GRAND MIDNIGHT CHRISTMAS EVE GALA ── */
  function buildNode19(container) {
    container.classList.add('theme-node19');
    container.innerHTML = `
      <canvas class="arc2-ambient-canvas" id="n19-canvas"></canvas>
      <div class="arc2-inner">
        <div class="arc2-eyebrow">Christmas Eve Grand Finale · Node 19</div>
        <h1 class="arc2-title">The Golden Master Key</h1>
        <p class="arc2-subtitle">You made it through every single challenge on the map. Turn the Master Key below to open the Christmas Eve Keepsake Vault.</p>

        <div class="n19-key-gate" id="n19-key-gate" role="button" tabindex="0">
          <svg class="n19-key-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="22" cy="32" r="11"/>
            <circle cx="22" cy="32" r="4"/>
            <path d="M33 32h23"/>
            <path d="M46 32v9"/>
            <path d="M53 32v7"/>
          </svg>
          <div style="font-family:'Playfair Display',serif;font-size:1.35rem;color:#FAF4EA;">Tap to Turn the Master Key</div>
          <div style="font-size:0.78rem;color:#B4ADA2;letter-spacing:1.2px;text-transform:uppercase;">Unlocks Grand Finale Letter &amp; +5,000 MC</div>
        </div>

        <div class="n19-finale-card" id="n19-finale-card">
          <div style="font-family:'Montserrat',sans-serif;font-size:0.7rem;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:#DFBD69;margin-bottom:0.65rem;">20-Node Voyage Complete · Happy Birthday &amp; Merry Christmas</div>
          <h2 style="font-family:'Playfair Display',serif;font-size:2.1rem;font-weight:600;color:#FAF4EA;margin:0 0 1.15rem 0;">To My Favorite Person, Bettina</h2>
          <p style="font-family:'Inter',sans-serif;font-size:0.98rem;line-height:1.8;color:#DDD6C9;max-width:580px;margin:0 auto 1rem auto;">
            You conquered every single puzzle, boss battle, casino spin, and riddle from Shipwreck Beach all the way to the Golden Vault. Even with miles between us right now, building this whole adventure for you was my favorite way to celebrate your birthday and the Christmas season with you.
          </p>
          <p style="font-family:'Inter',sans-serif;font-size:0.98rem;line-height:1.8;color:#DDD6C9;max-width:580px;margin:0 auto;">
            Thank you for every laugh, every call, and every memory. I cannot wait for all the birthdays and Christmases we will spend side by side.
          </p>
          <div style="display:inline-flex;align-items:center;gap:0.5rem;margin-top:1.35rem;padding:0.45rem 1.1rem;border-radius:99px;border:1px solid rgba(223,189,105,0.5);background:rgba(223,189,105,0.12);color:#E5CA7E;font-size:0.8rem;font-weight:600;letter-spacing:0.6px;">
            +5,000 MikeyCoins Grand Finale Treasury Added
          </div>
          <div class="n19-signature">Always yours, Mikey</div>
        </div>

        ${footerButtonsHTML('Return to Map as Grand Champion')}
      </div>
    `;

    startAmbientCanvas(container.querySelector('#n19-canvas'), 'gala');
    let unlocked = false;
    container.querySelector('#n19-key-gate').addEventListener('click', (e) => {
      if (unlocked) return;
      unlocked = true;
      const gate = e.currentTarget;
      gate.classList.add('turning');
      playChord([392, 493.88, 587.33, 783.99, 987.77], 'triangle', 0.07);

      setTimeout(() => {
        gate.style.display = 'none';
        container.querySelector('#n19-finale-card').classList.add('revealed');
        awardCoinsOnce('n19_grand_bonus', 5000, 'Node 19: Grand Christmas Eve Finale');
      }, 900);
    });
  }

  /* ── BUILDERS REGISTRY ── */
  const BUILDERS = {
    8: buildNode8,
    9: buildNode9,
    10: buildNode10,
    11: buildNode11,
    12: buildNode12,
    13: buildNode13,
    14: buildNode14,
    15: buildNode15,
    16: buildNode16,
    17: buildNode17,
    18: buildNode18,
    19: buildNode19
  };

  /* ── TIME-LOCKED GATE FOR NODES 17, 18, 19 BEFORE JAN 1 00:00 ── */
  function buildNewYearLockGate(container) {
    container.innerHTML = `
      <div class="arc2-ny-gate">
        <div class="arc2-ny-card">
          <div style="font-family:'Montserrat',sans-serif;font-size:0.65rem;font-weight:800;letter-spacing:2.4px;text-transform:uppercase;color:#93C5FD;">Node ${nodeIdx} · Sealed Until New Year’s Midnight</div>
          <h1 style="font-family:'Playfair Display',Georgia,serif;font-size:2.1rem;color:#FEF08A;margin:0;line-height:1.15;">Unlocks January 1 at 00:00</h1>
          <p style="font-family:'Inter',sans-serif;font-size:0.9rem;line-height:1.6;color:#CBD5E1;max-width:440px;margin:0;">Nodes 17, 18, and 19 are saved for New Year’s Day! Come back when the clock hits <strong>Jan 1 at 0:00</strong> to open this chapter.</p>
          <div class="arc2-ny-cd-grid">
            <div class="arc2-ny-cd-cell"><div class="arc2-ny-cd-num" id="arc2-ny-d">00</div><div class="arc2-ny-cd-lbl">Days</div></div>
            <div class="arc2-ny-cd-cell"><div class="arc2-ny-cd-num" id="arc2-ny-h">00</div><div class="arc2-ny-cd-lbl">Hours</div></div>
            <div class="arc2-ny-cd-cell"><div class="arc2-ny-cd-num" id="arc2-ny-m">00</div><div class="arc2-ny-cd-lbl">Mins</div></div>
            <div class="arc2-ny-cd-cell"><div class="arc2-ny-cd-num" id="arc2-ny-s">00</div><div class="arc2-ny-cd-lbl">Secs</div></div>
          </div>
          <button type="button" class="arc2-btn-primary" id="arc2-ny-back" style="background:#E2C67C;color:#070D1D;margin-top:0.4rem;">← Return to Map</button>
        </div>
      </div>
    `;
    const tickGate = () => {
      const st = getNewYearLock();
      if (!st.locked) { window.location.reload(); return; }
      const p = formatCountdownParts(st.msLeft);
      const d = container.querySelector('#arc2-ny-d');
      if (!d) return;
      d.textContent = p.d;
      container.querySelector('#arc2-ny-h').textContent = p.h;
      container.querySelector('#arc2-ny-m').textContent = p.m;
      container.querySelector('#arc2-ny-s').textContent = p.s;
    };
    tickGate();
    const iv = setInterval(() => {
      if (!document.body.contains(container)) { clearInterval(iv); return; }
      tickGate();
    }, 1000);
    container.querySelector('#arc2-ny-back').addEventListener('click', () => {
      window.location.href = '../../index.html';
    });
  }

  /* ── LAUNCH THEATER CONTROLLER ── */
  let theaterEl = null;
  function launchBespokeRewardTheater() {
    const builder = BUILDERS[nodeIdx];
    if (!builder) return;

    // Hide generic NodeEngine overlay if active
    const genericOverlay = document.getElementById('reward-overlay');
    if (genericOverlay) genericOverlay.classList.remove('active');

    if (theaterEl) theaterEl.remove();
    theaterEl = document.createElement('div');
    theaterEl.id = 'arc2-reward-theater';
    document.body.appendChild(theaterEl);

    const isPreviewBypass = window.location.search.includes('preview');
    if (nodeIdx >= 17 && nodeIdx <= 19 && getNewYearLock().locked && !isPreviewBypass) {
      buildNewYearLockGate(theaterEl);
      requestAnimationFrame(() => theaterEl.classList.add('active'));
      return;
    }

    builder(theaterEl);

    const continueBtn = theaterEl.querySelector('#arc2-continue-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', finishNodeAndReturn);
    }
    const replayBtn = theaterEl.querySelector('#arc2-replay-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        theaterEl.classList.remove('active');
        if (ambientRAF) cancelAnimationFrame(ambientRAF);
        setTimeout(() => {
          if (theaterEl) theaterEl.remove();
          theaterEl = null;
        }, 450);
        const gameSec = document.querySelector('#game-section');
        if (gameSec) {
          gameSec.classList.remove('hidden');
          gameSec.style.opacity = '1';
        }
      });
    }

    requestAnimationFrame(() => {
      theaterEl.classList.add('active');
    });
  }

  /* ── HOOK INTO NodeEngine.showReward() ── */
  if (window.NodeEngine && typeof window.NodeEngine.showReward === 'function') {
    window.NodeEngine.showReward = function () {
      const stored = parseInt(localStorage.getItem('pirateUnlocked') || '0', 10);
      if (nodeIdx >= 0 && stored <= nodeIdx) {
        localStorage.setItem('pirateUnlocked', String(nodeIdx + 1));
      }
      if (window.NodeEngine.addMikeyCoins) {
        window.NodeEngine.addMikeyCoins(200, 'Challenge Victory Bonus');
      }
      if (window.NodeEngine.stopMusic) {
        window.NodeEngine.stopMusic();
      }
      try {
        const owned = JSON.parse(localStorage.getItem('purchased_shop_items') || '[]');
        if (owned.includes('item_victory_fanfare')) {
          playChord([523.25, 659.25, 783.99, 1046.5], 'triangle', 0.075);
        }
      } catch (_) {}
      setTimeout(() => {
        launchBespokeRewardTheater();
      }, 650);
    };
    window.NodeEngine.openBespokeReward = launchBespokeRewardTheater;
  }

  /* ── AUTO-LAUNCH DIRECT NODES (10, 11, 12) OR ?reward PREVIEW ── */
  if (isDirectNode || window.location.search.includes('reward') || window.location.search.includes('prize')) {
    const gameSec = document.querySelector('#game-section');
    if (gameSec) gameSec.classList.add('hidden');
    if (isDirectNode) {
      launchBespokeRewardTheater();
    } else {
      setTimeout(launchBespokeRewardTheater, 120);
    }
  }
})();
