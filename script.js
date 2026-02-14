/* ============================================
   Valentine's Day Gift — script.js
   Interactive logic + Web Audio music
   ============================================ */

(function () {
    'use strict';

    // ---- Elements ----
    const screenIntro = document.getElementById('screen-intro');
    const screenQuestion = document.getElementById('screen-question');
    const screenCelebration = document.getElementById('screen-celebration');
    const introLine1 = document.getElementById('intro-line-1');
    const introLine2 = document.getElementById('intro-line-2');
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const noTooltip = document.getElementById('no-tooltip');
    const musicToggle = document.getElementById('music-toggle');
    const musicIcon = musicToggle.querySelector('.music-icon');
    const confettiCanvas = document.getElementById('confetti-canvas');
    const heartRain = document.getElementById('heart-rain');
    const heartsBg = document.getElementById('hearts-bg');
    const easterEgg = document.getElementById('easter-egg');
    const easterEggMsg = document.getElementById('easter-egg-msg');

    // ---- State ----
    let noAttempts = 0;
    let musicPlaying = false;
    let audioCtx = null;
    let musicNodes = [];

    // ---- Tooltip Messages ----
    const tooltipMessages = [
        'Emin misin? 🤨',
        'Tekrar düşün 😏',
        'Yanlış cevap! 😤',
        'Ciddi olamazsın 😂',
        'Son şansın… 🥺',
    ];

    // ============================================
    // Background Floating Hearts
    // ============================================
    function createFloatingHearts() {
        const hearts = ['💕', '💖', '💗', '💓', '💝', '✨', '🌸'];
        for (let i = 0; i < 20; i++) {
            const heart = document.createElement('span');
            heart.className = 'floating-heart';
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            heart.style.left = Math.random() * 100 + '%';
            heart.style.fontSize = (Math.random() * 16 + 12) + 'px';
            heart.style.animationDuration = (Math.random() * 8 + 8) + 's';
            heart.style.animationDelay = (Math.random() * 10) + 's';
            heartsBg.appendChild(heart);
        }
    }

    // ============================================
    // Web Audio API — Gentle Background Music
    // ============================================
    function initAudio() {
        if (audioCtx) return;
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    function startMusic() {
        initAudio();
        if (musicPlaying) return;
        musicPlaying = true;

        const masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 2);
        masterGain.connect(audioCtx.destination);

        // Pad chords — warm romantic feel
        const chords = [
            [261.63, 329.63, 392.00],  // C major
            [293.66, 369.99, 440.00],  // D minor
            [349.23, 440.00, 523.25],  // F major
            [392.00, 493.88, 587.33],  // G major
            [261.63, 329.63, 392.00],  // C major
            [220.00, 277.18, 329.63],  // A minor
            [349.23, 440.00, 523.25],  // F major
            [392.00, 493.88, 587.33],  // G major
        ];

        let chordIndex = 0;

        function playChord() {
            if (!musicPlaying) return;

            const chord = chords[chordIndex % chords.length];

            chord.forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                const filter = audioCtx.createBiquadFilter();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

                // Slight detuning for warmth
                osc.detune.setValueAtTime((Math.random() - 0.5) * 10, audioCtx.currentTime);

                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(800, audioCtx.currentTime);
                filter.Q.setValueAtTime(1, audioCtx.currentTime);

                gain.gain.setValueAtTime(0, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 0.5);
                gain.gain.linearRampToValueAtTime(0.05, audioCtx.currentTime + 2.5);
                gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 3.8);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(masterGain);

                osc.start(audioCtx.currentTime);
                osc.stop(audioCtx.currentTime + 4);

                musicNodes.push(osc);
            });

            // Melody note (gentle arpeggio)
            const melodyNotes = [523.25, 587.33, 659.25, 587.33, 523.25, 440.00, 493.88, 523.25];
            const melodyNote = melodyNotes[chordIndex % melodyNotes.length];

            const melOsc = audioCtx.createOscillator();
            const melGain = audioCtx.createGain();
            const melFilter = audioCtx.createBiquadFilter();

            melOsc.type = 'triangle';
            melOsc.frequency.setValueAtTime(melodyNote, audioCtx.currentTime);

            melFilter.type = 'lowpass';
            melFilter.frequency.setValueAtTime(1200, audioCtx.currentTime);

            melGain.gain.setValueAtTime(0, audioCtx.currentTime);
            melGain.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + 0.3);
            melGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 2.5);

            melOsc.connect(melFilter);
            melFilter.connect(melGain);
            melGain.connect(masterGain);

            melOsc.start(audioCtx.currentTime + 0.5);
            melOsc.stop(audioCtx.currentTime + 3);

            musicNodes.push(melOsc);

            chordIndex++;
            if (musicPlaying) {
                setTimeout(playChord, 3500);
            }
        }

        playChord();
        musicToggle.classList.add('playing');
        musicIcon.textContent = '🔊';
    }

    function stopMusic() {
        musicPlaying = false;
        musicNodes.forEach(n => {
            try { n.stop(); } catch (e) { /* already stopped */ }
        });
        musicNodes = [];
        musicToggle.classList.remove('playing');
        musicIcon.textContent = '🔇';
    }

    musicToggle.addEventListener('click', () => {
        if (musicPlaying) {
            stopMusic();
        } else {
            startMusic();
        }
    });

    // ============================================
    // Screen Transitions
    // ============================================
    function showScreen(screen) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        screen.classList.add('active');
    }

    // ---- Intro Sequence ----
    function startIntroSequence() {
        createFloatingHearts();

        // Show line 1 immediately
        introLine1.classList.remove('hidden');

        // Show line 2 after 2.5s
        setTimeout(() => {
            introLine2.classList.remove('hidden');
            introLine2.style.animation = 'fadeInUp 1.2s ease-out forwards';
        }, 2500);

        // Transition to question screen after 5.5s
        setTimeout(() => {
            showScreen(screenQuestion);
        }, 5500);
    }

    // ============================================
    // Runaway "No" Button
    // ============================================
    function moveNoButton() {
        const btn = btnNo;
        const padding = 20;
        const maxX = window.innerWidth - btn.offsetWidth - padding;
        const maxY = window.innerHeight - btn.offsetHeight - padding;

        const newX = Math.random() * maxX;
        const newY = Math.random() * maxY;

        btn.classList.add('runaway');
        btn.style.left = newX + 'px';
        btn.style.top = newY + 'px';

        // Show tooltip near the button
        if (noAttempts < tooltipMessages.length) {
            noTooltip.textContent = tooltipMessages[noAttempts];
            noTooltip.classList.remove('hidden');
            noTooltip.style.left = (newX + btn.offsetWidth / 2 - 60) + 'px';
            noTooltip.style.top = (newY - 50) + 'px';
            noTooltip.style.animation = 'none';
            noTooltip.offsetHeight; // reflow
            noTooltip.style.animation = 'tooltipPop 0.4s ease-out forwards';

            setTimeout(() => {
                noTooltip.classList.add('hidden');
            }, 1500);
        }

        // Grow the Yes button
        noAttempts++;
        if (noAttempts <= 5) {
            btnYes.className = 'btn btn-yes grow-' + noAttempts;
        }

        // Change No button text escalation
        if (noAttempts === 3) {
            btn.textContent = 'Hayır? 🤔';
        } else if (noAttempts === 4) {
            btn.textContent = 'Emin misin? 😅';
        } else if (noAttempts >= 5) {
            // Button disappears
            btn.style.opacity = '0';
            btn.style.transform = 'scale(0)';
            setTimeout(() => {
                btn.style.display = 'none';
            }, 300);

            // Final tooltip
            noTooltip.textContent = 'Artık sadece EVET var 💕';
            noTooltip.classList.remove('hidden');
            noTooltip.style.left = '50%';
            noTooltip.style.top = '75%';
            noTooltip.style.transform = 'translateX(-50%)';
            setTimeout(() => {
                noTooltip.classList.add('hidden');
            }, 2500);
        }
    }

    // Event listeners for No button (both mouse and touch)
    btnNo.addEventListener('mouseover', (e) => {
        e.preventDefault();
        moveNoButton();
    });

    btnNo.addEventListener('touchstart', (e) => {
        e.preventDefault();
        moveNoButton();
    });

    btnNo.addEventListener('click', (e) => {
        e.preventDefault();
        moveNoButton();
    });

    // ============================================
    // Yes Button → Celebration
    // ============================================
    btnYes.addEventListener('click', () => {
        // Start music if not already playing
        if (!musicPlaying) {
            startMusic();
        }
        showScreen(screenCelebration);
        startConfetti();
        startHeartRain();
    });

    // ============================================
    // Confetti Effect (Canvas-based)
    // ============================================
    function startConfetti() {
        const canvas = confettiCanvas;
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const confettiPieces = [];
        const colors = ['#ff6b8a', '#e91e63', '#ff4081', '#f48fb1', '#fce4ec',
            '#9c27b0', '#ba68c8', '#ffeb3b', '#ff9800', '#4caf50',
            '#fff', '#ff1744', '#ff80ab'];

        class Confetti {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height - canvas.height;
                this.w = Math.random() * 12 + 6;
                this.h = Math.random() * 8 + 4;
                this.color = colors[Math.floor(Math.random() * colors.length)];
                this.speed = Math.random() * 3 + 2;
                this.angle = Math.random() * Math.PI * 2;
                this.spin = (Math.random() - 0.5) * 0.2;
                this.drift = (Math.random() - 0.5) * 2;
                this.opacity = 1;
            }

            update() {
                this.y += this.speed;
                this.x += this.drift + Math.sin(this.angle) * 0.5;
                this.angle += this.spin;
                if (this.y > canvas.height + 20) {
                    this.opacity -= 0.02;
                }
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.angle);
                ctx.globalAlpha = Math.max(0, this.opacity);
                ctx.fillStyle = this.color;
                ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
                ctx.restore();
            }
        }

        // Create initial burst
        for (let i = 0; i < 200; i++) {
            confettiPieces.push(new Confetti());
        }

        // Add more over time
        let addedCount = 0;
        const addInterval = setInterval(() => {
            for (let i = 0; i < 5; i++) {
                const c = new Confetti();
                c.y = -20;
                confettiPieces.push(c);
            }
            addedCount++;
            if (addedCount > 40) clearInterval(addInterval);
        }, 300);

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            confettiPieces.forEach(c => {
                c.update();
                c.draw();
            });

            // Clean up fallen pieces
            for (let i = confettiPieces.length - 1; i >= 0; i--) {
                if (confettiPieces[i].opacity <= 0) {
                    confettiPieces.splice(i, 1);
                }
            }

            if (confettiPieces.length > 0) {
                requestAnimationFrame(animate);
            }
        }

        animate();

        // Handle resize
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    // ============================================
    // Heart Rain Effect
    // ============================================
    function startHeartRain() {
        const hearts = ['❤️', '💕', '💖', '💗', '💓', '💝', '🌹', '🥰'];
        let count = 0;

        const interval = setInterval(() => {
            const heart = document.createElement('span');
            heart.className = 'rain-heart';
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            heart.style.left = Math.random() * 100 + '%';
            heart.style.fontSize = (Math.random() * 20 + 16) + 'px';
            heart.style.animationDuration = (Math.random() * 3 + 3) + 's';
            heartRain.appendChild(heart);

            // Clean up after animation
            setTimeout(() => {
                heart.remove();
            }, 6000);

            count++;
            if (count > 100) clearInterval(interval);
        }, 200);
    }

    // ============================================
    // Easter Egg
    // ============================================
    easterEgg.addEventListener('click', () => {
        easterEggMsg.classList.toggle('hidden');
    });

    // ============================================
    // Start the experience!
    // ============================================
    startIntroSequence();
})();
