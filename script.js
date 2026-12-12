(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------------- Footer year ---------------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------------- Typewriter ---------------- */
    const typewriterEl = document.getElementById('typewriter');
    const phrases = [
        'reliable banking systems',
        'full-stack web apps',
        'clean, scalable APIs'
    ];

    if (typewriterEl) {
        let phraseIndex = 0;
        let charIndex = phrases[0].length;
        let deleting = true;

        const tick = () => {
            const current = phrases[phraseIndex];
            charIndex += deleting ? -1 : 1;
            typewriterEl.textContent = current.slice(0, charIndex);

            let delay = deleting ? 40 : 80;

            if (!deleting && charIndex === current.length) {
                deleting = true;
                delay = 2200;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                delay = 300;
            }
            setTimeout(tick, delay);
        };

        setTimeout(tick, 2500);
    }

    /* ---------------- Header & mobile nav ---------------- */
    const header = document.getElementById('header');
    const nav = document.querySelector('.nav');
    const hamburger = document.querySelector('.hamburger');
    const navAnchors = document.querySelectorAll('.nav-links a');

    const setMenu = (open) => {
        nav.classList.toggle('open', open);
        header.classList.toggle('menu-open', open);
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    hamburger.addEventListener('click', () => {
        setMenu(hamburger.getAttribute('aria-expanded') !== 'true');
    });

    navAnchors.forEach((a) => a.addEventListener('click', () => setMenu(false)));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
            setMenu(false);
            hamburger.focus();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 860) setMenu(false);
    });

    /* ---------------- Scroll-driven UI ---------------- */
    const scrollTopBtn = document.querySelector('.scroll-top');
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 20);
        scrollTopBtn.classList.toggle('visible', y > 600);
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    /* ---------------- Active nav link (scroll spy) ---------------- */
    const sections = [...navAnchors]
        .map((a) => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

    const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navAnchors.forEach((a) => {
                const active = a.getAttribute('href') === `#${entry.target.id}`;
                a.classList.toggle('active', active);
                if (active) a.setAttribute('aria-current', 'true');
                else a.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((s) => spy.observe(s));

    /* ---------------- Multiplayer Cursor Builder (Reveal on scroll) ---------------- */
    const revealEls = document.querySelectorAll('.reveal');

    const collaborators = [
        { name: 'UI', color: '#7c74ff' },
        { name: 'Dev', color: '#3ddbd9' },
        { name: 'Design', color: '#ff6b9d' },
        { name: 'Layout', color: '#34d399' },
        { name: 'CSS', color: '#60a5fa' },
        { name: 'Motion', color: '#fbbf24' }
    ];

    const builderLayer = document.createElement('div');
    builderLayer.className = 'cursor-builder-layer';
    builderLayer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(builderLayer);

    let collabIndex = 0;
    let activeCursors = 0;
    const MAX_ACTIVE_CURSORS = 28;

    const nextCollab = () => {
        const c = collaborators[collabIndex % collaborators.length];
        collabIndex++;
        return c;
    };

    const spawnRipple = (x, y, color) => {
        const ripple = document.createElement('div');
        ripple.className = 'cb-ripple';
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.style.setProperty('--cb-color', color);
        builderLayer.appendChild(ripple);
        setTimeout(() => ripple.remove(), 550);
    };

    const createCursor = (collab, startX, startY) => {
        const el = document.createElement('div');
        el.className = 'cb-cursor';
        el.style.setProperty('--cb-color', collab.color);
        el.style.transform = `translate3d(${startX}px, ${startY}px, 0)`;
        el.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 3L19.5 11.2L12.6 13.1L9.6 20L4 3Z"
                      fill="${collab.color}" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
            </svg>
            <span class="cb-tag">${collab.name}</span>
        `;
        builderLayer.appendChild(el);
        activeCursors++;
        return el;
    };

    const removeCursor = (cursorEl) => {
        cursorEl.classList.remove('visible');
        setTimeout(() => {
            cursorEl.remove();
            activeCursors = Math.max(0, activeCursors - 1);
        }, 280);
    };

    const buildWithCursors = (el, staggerDelay) => {
        setTimeout(() => {
            const rect = el.getBoundingClientRect();
            const w = Math.max(el.offsetWidth, 80);
            const h = Math.max(el.offsetHeight, 36);
            const cx = rect.left + rect.width / 2 + window.scrollX;
            const cy = rect.top + rect.height / 2 + window.scrollY - 18;
            const left = cx - w / 2;
            const top = cy - h / 2;

            // Cap cursor count if user scrolls rapidly across the whole page
            if (activeCursors >= MAX_ACTIVE_CURSORS) {
                el.classList.add('in-view');
                return;
            }

            const primary = nextCollab();

            // 1. Figma-style selection frame that expands as the primary cursor drags it
            const startW = Math.max(w * 0.38, 60);
            const startH = Math.max(h * 0.38, 28);
            const frame = document.createElement('div');
            frame.className = 'cb-frame';
            frame.style.setProperty('--cb-color', primary.color);
            frame.style.left = `${left}px`;
            frame.style.top = `${top}px`;
            frame.style.width = `${startW}px`;
            frame.style.height = `${startH}px`;
            frame.innerHTML = `
                <span class="cb-handle cb-handle-tl"></span>
                <span class="cb-handle cb-handle-tr"></span>
                <span class="cb-handle cb-handle-bl"></span>
                <span class="cb-handle cb-handle-br"></span>
                <span class="cb-dim">${primary.name} · ${Math.round(w)}×${Math.round(h)}</span>
            `;
            builderLayer.appendChild(frame);

            // 2. Primary cursor: swoops to top-left corner, clicks, and drags box to full size
            const dragStartX = left + startW;
            const dragStartY = top + startH;
            const dragEndX = left + w;
            const dragEndY = top + h;
            const dragCursor = createCursor(primary, left - 45, top - 35);

            requestAnimationFrame(() => {
                frame.classList.add('active');
                dragCursor.classList.add('visible');
                dragCursor.style.transform = `translate3d(${dragStartX}px, ${dragStartY}px, 0)`;
            });

            // Click & drag resize to full element dimensions
            setTimeout(() => {
                spawnRipple(dragStartX, dragStartY, primary.color);
                frame.style.width = `${w}px`;
                frame.style.height = `${h}px`;
                dragCursor.style.transform = `translate3d(${dragEndX}px, ${dragEndY}px, 0)`;
                el.classList.add('in-view');
            }, 220);

            // Finish click & glide away
            setTimeout(() => {
                spawnRipple(dragEndX, dragEndY, primary.color);
                dragCursor.style.transform = `translate3d(${dragEndX + 48}px, ${dragEndY + 26}px, 0)`;
                removeCursor(dragCursor);
            }, 860);

            // 3. Helper cursors: fly in from edges, click/adjust interior details, then exit
            const isMobile = window.innerWidth < 600;
            const isLarge = w * h > 55000;
            const helperCount = isMobile ? 1 : (isLarge ? 2 : 1);

            for (let i = 0; i < helperCount; i++) {
                if (activeCursors >= MAX_ACTIVE_CURSORS) break;

                const helper = nextCollab();
                const fromRight = i % 2 === 0;
                const entryX = fromRight ? left + w + 55 : left - 55;
                const entryY = top + h * (0.25 + Math.random() * 0.5);
                const targetX = left + w * (0.25 + Math.random() * 0.55);
                const targetY = top + h * (0.2 + Math.random() * 0.55);
                const nudgeX = targetX + (Math.random() - 0.5) * 32;
                const nudgeY = targetY + (Math.random() - 0.5) * 20;

                const helperCursor = createCursor(helper, entryX, entryY);
                const offsetDelay = 120 + i * 160;

                setTimeout(() => {
                    helperCursor.classList.add('visible');
                    helperCursor.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
                }, offsetDelay);

                setTimeout(() => {
                    spawnRipple(targetX, targetY, helper.color);
                    helperCursor.style.transform = `translate3d(${nudgeX}px, ${nudgeY}px, 0)`;
                }, offsetDelay + 420);

                setTimeout(() => {
                    helperCursor.style.transform = `translate3d(${entryX}px, ${entryY - 24}px, 0)`;
                    removeCursor(helperCursor);
                }, offsetDelay + 780);
            }

            // 4. Clean up selection frame after build finishes
            setTimeout(() => {
                frame.classList.add('fade-out');
                setTimeout(() => frame.remove(), 320);
            }, 1050);
        }, staggerDelay);
    };

    if ('IntersectionObserver' in window) {
        const revealer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                obs.unobserve(el);

                const siblings = el.parentElement.querySelectorAll(':scope > .reveal');
                const idx = [...siblings].indexOf(el);
                const delay = idx > 0 ? Math.min(idx, 4) * 110 : 0;

                buildWithCursors(el, delay);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

        revealEls.forEach((el) => revealer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('in-view'));
    }

    /* ---------------- Copy email ---------------- */
    const copyBtn = document.getElementById('copy-email');
    const toast = document.querySelector('.toast');
    let toastTimer;

    const showToast = (msg) => {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    };

    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.dataset.email;
            try {
                await navigator.clipboard.writeText(email);
                showToast('Email copied to clipboard ✓');
            } catch {
                showToast(email);
            }
        });
    }

    /* ---------------- Particles.js background ---------------- */
    if (window.particlesJS) {
        particlesJS('particles-js', {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: '#6c63ff' },
                shape: { type: 'circle', stroke: { width: 0, color: '#000000' }, polygon: { nb_sides: 5 } },
                opacity: { value: 0.5, random: false, anim: { enable: false, speed: 1, opacity_min: 0.1, sync: false } },
                size: { value: 3, random: true, anim: { enable: false, speed: 40, size_min: 0.1, sync: false } },
                line_linked: { enable: true, distance: 150, color: '#6c63ff', opacity: 0.4, width: 1 },
                move: {
                    enable: true, speed: 2, direction: 'none', random: false, straight: false,
                    out_mode: 'out', bounce: false, attract: { enable: false, rotateX: 600, rotateY: 1200 }
                }
            },
            interactivity: {
                detect_on: 'canvas',
                events: {
                    onhover: { enable: true, mode: 'grab' },
                    onclick: { enable: true, mode: 'push' },
                    resize: true
                },
                modes: {
                    grab: { distance: 140, line_linked: { opacity: 1 } },
                    bubble: { distance: 400, size: 40, duration: 2, opacity: 8, speed: 3 },
                    repulse: { distance: 200, duration: 0.4 },
                    push: { particles_nb: 4 },
                    remove: { particles_nb: 2 }
                }
            },
            retina_detect: true
        });
    }

    /* ---------------- Heart trail effect ---------------- */
    const createHeartTrail = (x, y) => {
        const heart = document.createElement('div');
        heart.className = 'heart-trail';
        heart.setAttribute('aria-hidden', 'true');
        heart.textContent = '♥';
        heart.style.left = `${x - 8}px`;
        heart.style.top = `${y - 8}px`;
        document.body.appendChild(heart);
        heart.addEventListener('animationend', () => heart.remove());
        setTimeout(() => heart.remove(), 1600); // fallback
    };

    {
        let heartTimer = 0;

        // Trail while moving the mouse
        document.addEventListener('mousemove', (e) => {
            heartTimer++;
            if (heartTimer > 8) {
                createHeartTrail(e.clientX, e.clientY);
                heartTimer = 0;
            }
        });

        // Burst of hearts on click
        document.addEventListener('click', (e) => {
            for (let i = 0; i < 3; i++) {
                setTimeout(() => {
                    const offsetX = (Math.random() - 0.5) * 30;
                    const offsetY = (Math.random() - 0.5) * 30;
                    createHeartTrail(e.clientX + offsetX, e.clientY + offsetY);
                }, i * 100);
            }
        });
    }
})();
