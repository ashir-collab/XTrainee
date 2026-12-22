(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasMotion = !!window.Motion && !reduce;

    /* ---------- Nav: scrolled state + mobile menu (works without Motion) ---------- */
    const nav = document.getElementById('nav');
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');

    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const setMenu = (open) => {
        links.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
    links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

    /* ---------- Before / after sliders ---------- */
    document.querySelectorAll('.compare-stage').forEach((stage) => {
        const input = stage.querySelector('input');
        const update = () => stage.style.setProperty('--pos', input.value + '%');
        input.addEventListener('input', update);
        update();
    });

    /* ---------- Contact form ---------- */
    const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const note = document.getElementById('formNote');
            note.classList.add('show');
            form.reset();
        });
    }

    /* ---------- Count-up numbers (plain JS fallback if Motion is missing) ---------- */
    const counters = document.querySelectorAll('[data-count]');
    const setCount = (el, v) => { el.textContent = Math.round(v) + (el.dataset.suffix || ''); };

    if (!hasMotion) {
        counters.forEach((el) => setCount(el, +el.dataset.count));
        return;
    }

    /* ---------- Motion animations ---------- */
    const { animate, inView, scroll, stagger } = window.Motion;
    root.classList.add('motion-ok');

    // 1. The one orchestrated moment: hero headline lines rise out of their masks
    animate('.hero h1 .line > span', { transform: ['translateY(110%)', 'translateY(0%)'] },
        { duration: 0.9, delay: stagger(0.14, { startDelay: 0.15 }), ease: [0.22, 1, 0.36, 1] });
    animate('.hero [data-reveal]', { opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0px)'] },
        { duration: 0.7, delay: stagger(0.15, { startDelay: 0.9 }) });

    // 2. Hero image drifts slower than the page
    scroll(animate('.hero-img', { transform: ['translateY(0px)', 'translateY(90px)'] }, { ease: 'linear' }),
        { target: document.querySelector('.hero'), offset: ['start start', 'end start'] });

    // 3. Scroll reveals for the rest of the page
    document.querySelectorAll('[data-reveal]').forEach((el) => {
        if (el.closest('.hero')) return;
        inView(el, () => {
            animate(el, { opacity: [0, 1], transform: ['translateY(36px)', 'translateY(0px)'] },
                { duration: 0.7, ease: [0.22, 1, 0.36, 1] });
        }, { amount: 0.2 });
    });

    // 4. Stats count up once when they come into view
    counters.forEach((el) => {
        inView(el, () => {
            animate(0, +el.dataset.count, {
                duration: 1.8,
                ease: [0.16, 1, 0.3, 1],
                onUpdate: (v) => setCount(el, v),
            });
        }, { amount: 0.8 });
    });
})();