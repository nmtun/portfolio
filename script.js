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

    /* ---------------- Reveal on scroll ---------------- */
    const revealEls = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const revealer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach((el, i) => {
            // light stagger for siblings inside grids
            const siblings = el.parentElement.querySelectorAll(':scope > .reveal');
            const idx = [...siblings].indexOf(el);
            if (idx > 0) el.style.transitionDelay = `${Math.min(idx, 4) * 80}ms`;
            revealer.observe(el);
        });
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
