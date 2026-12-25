document.addEventListener('DOMContentLoaded', () => {
    let unlockedNode = 0; // Current progress

    // Draw Map Path
    function drawMapPath() {
        const pathLine = document.getElementById('map-line');
        const pathProgress = document.getElementById('map-line-progress');
        const nodes = document.querySelectorAll('.node');
        
        let d = '';
        nodes.forEach((node, i) => {
            const rect = node.getBoundingClientRect();
            // Since map is fullscreen, left/top percentages map nicely to vw/vh, but we'll use exact percentages for SVG
            const left = node.style.left;
            const top = node.style.top;
            
            if (i === 0) d += `M ${left} ${top} `;
            else {
                // Add a small curve or just straight line for now
                d += `L ${left} ${top} `;
            }
        });
        pathLine.setAttribute('d', d);
        pathProgress.setAttribute('d', d);
        
        // Setup dash array for progress
        const length = pathProgress.getTotalLength();
        pathProgress.style.strokeDasharray = length;
        
        updateMapProgress();
    }

    function updateMapProgress() {
        const pathProgress = document.getElementById('map-line-progress');
        const length = pathProgress.getTotalLength();
        
        // Rough estimate of progress
        const percentage = unlockedNode / 7;
        const offset = length - (length * percentage);
        pathProgress.style.strokeDashoffset = offset;
        
        // Update Node Styles
        document.querySelectorAll('.node').forEach((node, i) => {
            if (i < unlockedNode) {
                node.classList.remove('locked', 'active');
                node.classList.add('completed');
            } else if (i === unlockedNode) {
                node.classList.remove('locked', 'completed');
                node.classList.add('active');
            } else {
                node.classList.remove('active', 'completed');
                node.classList.add('locked');
            }
        });
    }

    // Call initially and on resize
    drawMapPath();
    window.addEventListener('resize', drawMapPath);

    // Node Clicks
    document.querySelectorAll('.node').forEach(node => {
        node.addEventListener('click', () => {
            if (node.classList.contains('locked')) return;
            const target = document.getElementById(node.getAttribute('data-target'));
            target.classList.remove('hidden');
            setTimeout(() => target.classList.add('active'), 10);
            
            // Init specific game if it hasn't been solved
            const nodeId = parseInt(node.id.split('-')[1]);
            if(nodeId === 1 && !game1Solved) initGame1();
            if(nodeId === 2 && !game2Solved) initGame2();
            if(nodeId === 3 && !game3Solved) initGame3();
            if(nodeId === 4 && !game4Solved) initGame4();
            if(nodeId === 6 && !game6Solved) initGame6();
        });
    });

    // Close Buttons
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const overlay = e.target.closest('.overlay');
            overlay.classList.remove('active');
            setTimeout(() => overlay.classList.add('hidden'), 500);
            updateMapProgress();
        });
    });

    // NODE 0: Password
    const passwordInput = document.getElementById('password-input');
    const unlockBtn = document.getElementById('unlock-btn');
    const errorMsg = document.getElementById('error-msg');
    
    unlockBtn.addEventListener('click', () => {
        if (passwordInput.value === '08172024') {
            document.getElementById('treasure-map').classList.remove('locked');
            document.getElementById('overlay-0').classList.remove('active');
            setTimeout(() => document.getElementById('overlay-0').classList.add('hidden'), 500);
            unlockedNode = 1;
            updateMapProgress();
        } else {
            errorMsg.classList.remove('hidden');
        }
    });

    // GAME 1: Memory Match
    let game1Solved = false;
    function initGame1() {
        const grid = document.getElementById('memory-grid');
        grid.innerHTML = '';
        const icons = ['heart', 'star', 'music', 'gift'];
        const cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
        
        let firstCard = null, secondCard = null, matches = 0;

        cards.forEach(icon => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.innerHTML = `<i data-lucide="${icon}"></i>`;
            card.dataset.icon = icon;
            
            card.addEventListener('click', () => {
                if (card.classList.contains('flipped') || card.classList.contains('matched') || (firstCard && secondCard)) return;
                
                card.classList.add('flipped');
                lucide.createIcons(); // render icon
                
                if (!firstCard) firstCard = card;
                else {
                    secondCard = card;
                    if (firstCard.dataset.icon === secondCard.dataset.icon) {
                        setTimeout(() => {
                            firstCard.classList.add('matched');
                            secondCard.classList.add('matched');
                            firstCard = null; secondCard = null;
                            matches++;
                            if (matches === 4) completeGame1();
                        }, 500);
                    } else {
                        setTimeout(() => {
                            firstCard.classList.remove('flipped');
                            secondCard.classList.remove('flipped');
                            firstCard = null; secondCard = null;
                        }, 1000);
                    }
                }
            });
            grid.appendChild(card);
        });
        lucide.createIcons();
    }
    
    function completeGame1() {
        game1Solved = true;
        document.getElementById('game-1-container').classList.add('hidden');
        document.getElementById('reward-1').classList.remove('hidden');
        document.getElementById('desc-1').innerText = "You found them! Here are our favorite memories.";
        
        // Show polaroids
        const table = document.getElementById('polaroid-table');
        table.innerHTML = `
            <div class="polaroid"><img src="https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=200" alt="Memory"></div>
            <div class="polaroid" style="transform: rotate(5deg);"><img src="https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=200" alt="Memory"></div>
        `;
        
        document.querySelector('#overlay-1 .close-btn').classList.remove('hidden');
        if (unlockedNode === 1) unlockedNode = 2;
    }

    // GAME 2: Catch Envelope
    let game2Solved = false;
    function initGame2() {
        const env = document.getElementById('flying-envelope');
        const area = document.getElementById('game-2-container');
        let catches = 0;
        let interval;

        function moveEnv() {
            const w = area.clientWidth - 60;
            const h = area.clientHeight - 40;
            env.style.left = Math.random() * w + 'px';
            env.style.top = Math.random() * h + 'px';
        }
        
        interval = setInterval(moveEnv, 800);
        
        env.addEventListener('click', () => {
            catches++;
            document.getElementById('catch-counter').innerText = `${catches} / 3`;
            if(catches >= 3) {
                clearInterval(interval);
                completeGame2();
            } else {
                moveEnv();
            }
        });
    }

    function completeGame2() {
        game2Solved = true;
        document.getElementById('game-2-container').classList.add('hidden');
        document.getElementById('reward-2').classList.remove('hidden');
        document.getElementById('desc-2').innerText = "You caught it! Here is a reason why I love you.";
        
        document.getElementById('reasons-container').innerHTML = "You always know how to make me smile.";
        
        document.querySelector('#overlay-2 .close-btn').classList.remove('hidden');
        if (unlockedNode === 2) unlockedNode = 3;
    }

    // GAME 3: Simon Says
    let game3Solved = false;
    function initGame3() {
        const btns = document.querySelectorAll('.simon-btn');
        const startBtn = document.getElementById('start-simon');
        let sequence = [], userIndex = 0, playing = false;
        
        startBtn.addEventListener('click', () => {
            if(playing) return;
            sequence = [Math.floor(Math.random()*4), Math.floor(Math.random()*4), Math.floor(Math.random()*4)];
            userIndex = 0;
            playSequence();
        });

        function playSequence() {
            playing = true;
            let i = 0;
            const interval = setInterval(() => {
                const btn = document.querySelector(`.simon-btn[data-val="${sequence[i]}"]`);
                btn.classList.add('lit');
                setTimeout(() => btn.classList.remove('lit'), 400);
                i++;
                if(i >= sequence.length) {
                    clearInterval(interval);
                    playing = false;
                }
            }, 800);
        }

        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                if(playing || sequence.length === 0) return;
                
                const val = parseInt(btn.getAttribute('data-val'));
                if(val === sequence[userIndex]) {
                    userIndex++;
                    if(userIndex === sequence.length) {
                        completeGame3();
                    }
                } else {
                    document.getElementById('desc-3').innerText = "Oops! Try again.";
                    sequence = [];
                }
            });
        });
    }

    function completeGame3() {
        game3Solved = true;
        document.getElementById('game-3-container').classList.add('hidden');
        document.getElementById('reward-3').classList.remove('hidden');
        document.getElementById('desc-3').innerText = "Perfect harmony!";
        
        document.querySelector('#overlay-3 .close-btn').classList.remove('hidden');
        if (unlockedNode === 3) unlockedNode = 4;
    }

    // GAME 4: Scratch-off
    let game4Solved = false;
    function initGame4() {
        const canvas = document.getElementById('scratch-canvas');
        const ctx = canvas.getContext('2d');
        
        // Fill silver
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(0,0, canvas.width, canvas.height);
        
        // Draw text pattern
        ctx.fillStyle = '#A0A0A0';
        ctx.font = '20px sans-serif';
        for(let i=0; i<10; i++){
            for(let j=0; j<5; j++){
                ctx.fillText('SCRATCH', i*80 - 20, j*40);
            }
        }

        let isDrawing = false;
        let scratchedPixels = 0;
        const totalPixels = canvas.width * canvas.height;
        
        function getPos(e) {
            const rect = canvas.getBoundingClientRect();
            const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
            const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
            return {x, y};
        }
        
        function scratch(e) {
            if(!isDrawing) return;
            const {x, y} = getPos(e);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 15, 0, Math.PI*2);
            ctx.fill();
            
            // Roughly check completion every few frames
            if(Math.random() < 0.1) checkCompletion();
        }
        
        function checkCompletion() {
            const imgData = ctx.getImageData(0,0,canvas.width,canvas.height).data;
            let clear = 0;
            for(let i=3; i<imgData.length; i+=4) {
                if(imgData[i] === 0) clear++;
            }
            if(clear / (totalPixels) > 0.4 && !game4Solved) { // 40% cleared
                completeGame4();
            }
        }

        canvas.addEventListener('mousedown', () => isDrawing = true);
        canvas.addEventListener('mousemove', scratch);
        canvas.addEventListener('mouseup', () => isDrawing = false);
        canvas.addEventListener('touchstart', (e) => { isDrawing = true; e.preventDefault(); scratch(e); }, {passive: false});
        canvas.addEventListener('touchmove', (e) => { e.preventDefault(); scratch(e); }, {passive: false});
        canvas.addEventListener('touchend', () => isDrawing = false);
    }
    
    function completeGame4() {
        game4Solved = true;
        document.getElementById('scratch-canvas').style.transition = 'opacity 0.5s';
        document.getElementById('scratch-canvas').style.opacity = '0';
        
        setTimeout(() => {
            document.querySelector('#overlay-4 .close-btn').classList.remove('hidden');
            if (unlockedNode === 4) unlockedNode = 5;
        }, 1000);
    }

    // GAME 5: Quiz
    document.querySelectorAll('.quiz-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('correct')) {
                btn.classList.add('correct-flash');
                document.querySelector('#overlay-5 .close-btn').classList.remove('hidden');
                if (unlockedNode === 5) unlockedNode = 6;
            } else {
                btn.classList.add('wrong-flash');
                setTimeout(() => btn.classList.remove('wrong-flash'), 500);
            }
        });
    });

    // GAME 6: Balloon Pop
    let game6Solved = false;
    function initGame6() {
        const area = document.getElementById('game-6-container');
        let popped = 0;
        
        const interval = setInterval(() => {
            if (game6Solved || !document.getElementById('overlay-6').classList.contains('active')) return;
            
            const balloon = document.createElement('div');
            balloon.className = 'game-balloon';
            balloon.style.left = `${Math.random() * 80 + 10}vw`;
            balloon.style.animationDuration = `${Math.random() * 2 + 2}s`;
            
            const colors = ['#EC4899', '#F472B6', '#4F46E5', '#FBBF24'];
            balloon.style.backgroundColor = colors[Math.floor(Math.random()*colors.length)];
            
            balloon.addEventListener('click', () => {
                balloon.remove();
                popped++;
                document.getElementById('balloon-counter').innerText = `${popped} / 10`;
                if(popped >= 10 && !game6Solved) {
                    clearInterval(interval);
                    completeGame6();
                }
            });
            
            area.appendChild(balloon);
            
            setTimeout(() => { if (balloon.parentNode) balloon.remove(); }, 4000);
        }, 500);
    }

    function completeGame6() {
        game6Solved = true;
        document.getElementById('balloon-title').innerText = "Amazing!";
        document.getElementById('game-6-container').innerHTML = "";
        
        document.querySelector('#overlay-6 .close-btn').classList.remove('hidden');
        if (unlockedNode === 6) unlockedNode = 7;
    }

    // GAME 7: Finale
    document.getElementById('finale-btn').addEventListener('click', (e) => {
        e.target.closest('button').classList.add('hidden');
        document.getElementById('finale-letter').classList.remove('hidden');
        document.getElementById('overlay-7').style.background = '#FDF8E1'; // Change to parchment color
        
        // Blossoms
        setInterval(() => {
            const b = document.createElement('div');
            b.style.position = 'absolute';
            b.style.width = '10px'; b.style.height = '10px';
            b.style.background = '#F472B6';
            b.style.borderRadius = '50%';
            b.style.left = `${Math.random()*100}vw`;
            b.style.top = `-20px`;
            b.style.transition = 'top 5s linear, left 5s linear';
            b.style.zIndex = 10;
            document.getElementById('blossoms-container').appendChild(b);
            
            setTimeout(() => {
                b.style.top = '120vh';
                b.style.left = `${parseFloat(b.style.left) + (Math.random()*20-10)}vw`;
            }, 50);
            
            setTimeout(() => b.remove(), 5000);
        }, 300);
    });
});
