/* ═══════════════════════════════════════════════
   NESDA — hero-carousel.js
   Zero dependencies. Reads slides from the DOM.
   ═══════════════════════════════════════════════ */

(function () {
    'use strict';

    /* ── DOM refs ── */
    const track    = document.getElementById('hcTrack');
    if (!track) return;

    const slides   = Array.from(track.querySelectorAll('.hc-slide'));
    const dotWrap  = document.getElementById('hcDots');
    const prevBtn  = document.getElementById('hcPrev');
    const nextBtn  = document.getElementById('hcNext');
    const curEl    = document.getElementById('hcCur');
    const totEl    = document.getElementById('hcTot');
    const catEl    = document.getElementById('hcCat');
    const dateEl   = document.getElementById('hcDate');
    const readBtn  = document.getElementById('hcReadBtn');
    const fillEl   = document.getElementById('hcProgress');
    const clockEl  = document.getElementById('hcClock');

    const TOTAL    = slides.length;
    const INTERVAL = 6000;   /* ms between auto-advances */
    const TRANS    = 850;    /* must match --dur in CSS  */

    let current    = 0;
    let timer      = null;
    let progTimer  = null;
    let busy       = false;
    let progStart  = null;

    /* ── Build background images from data-img ── */
    slides.forEach(slide => {
        const img = slide.dataset.img;
        if (img) slide.style.backgroundImage = `url('${img}')`;
    });

    /* ── Build dot indicators ── */
    const dots = slides.map((_, i) => {
        const btn = document.createElement('button');
        btn.className   = 'hc-dot' + (i === 0 ? ' active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-label', `Article ${i + 1}`);
        btn.addEventListener('click', () => goTo(i));
        dotWrap.appendChild(btn);
        return btn;
    });

    /* ── Total counter ── */
    totEl.textContent = String(TOTAL).padStart(2, '0');

    /* ══════════════════════════════════════
       Core: go to slide index
    ══════════════════════════════════════ */
    function goTo(idx, immediate) {
        if (busy && !immediate) return;
        busy = true;

        const prev = current;
        current    = ((idx % TOTAL) + TOTAL) % TOTAL;

        /* Slide classes */
        slides[prev].classList.remove('active');
        slides[prev].classList.add('prev');
        slides[current].classList.add('active');

        /* After transition clear prev */
        setTimeout(() => {
            slides[prev].classList.remove('prev');
            busy = false;
        }, TRANS);

        /* Update UI */
        updateMeta();
        updateDots();
        restartProgress();
        resetAutoplay();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    /* ── Meta: title, category, date, link ── */
    function updateMeta() {
        const slide = slides[current];

        /* Inject title into .hc-meta above the eyebrow */
        const meta = document.querySelector('.hc-meta');

        /* Remove old title if exists */
        const oldTitle = meta.querySelector('.hc-meta-title');
        if (oldTitle) oldTitle.remove();

        /* Create new title with animation */
        const titleEl = document.createElement('h2');
        titleEl.className   = 'hc-meta-title';
        titleEl.textContent = slide.querySelector('.hc-slide-title').textContent.trim();

        /* Insert after eyebrow */
        const eyebrow = meta.querySelector('.hc-meta-eyebrow');
        eyebrow.after(titleEl);

        /* Category, date */
        catEl.textContent  = slide.dataset.cat  || '';
        dateEl.textContent = slide.dataset.date || '';

        /* Read button link */
        const link = slide.querySelector('.hc-slide-link');
        if (readBtn && link) readBtn.href = link.href;

        /* Counter */
        curEl.textContent = String(current + 1).padStart(2, '0');
    }

    /* ── Dot indicators ── */
    function updateDots() {
        dots.forEach((d, i) => {
            d.classList.toggle('active', i === current);
            d.setAttribute('aria-selected', i === current ? 'true' : 'false');
        });
    }

    /* ── Progress bar ── */
    function restartProgress() {
        cancelAnimationFrame(progTimer);
        fillEl.style.transition = 'none';
        fillEl.style.width      = '0%';

        /* Force reflow */
        void fillEl.offsetWidth;

        progStart = performance.now();

        function tick(ts) {
            const elapsed = ts - progStart;
            const pct     = Math.min((elapsed / INTERVAL) * 100, 100);
            fillEl.style.width = pct + '%';
            if (pct < 100) progTimer = requestAnimationFrame(tick);
        }
        progTimer = requestAnimationFrame(tick);
    }

    /* ── Autoplay ── */
    function resetAutoplay() {
        clearInterval(timer);
        timer = setInterval(next, INTERVAL);
    }

    /* ── Live clock ── */
    function tick() {
        if (!clockEl) return;
        const n  = new Date();
        const hh = String(n.getHours()).padStart(2, '0');
        const mm = String(n.getMinutes()).padStart(2, '0');
        const ss = String(n.getSeconds()).padStart(2, '0');
        clockEl.textContent = `${hh}:${mm}:${ss}`;
    }

    /* ── Event listeners ── */
    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);

    /* Keyboard navigation */
    document.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft')  prev();
        if (e.key === 'ArrowRight') next();
    });

    /* Touch / swipe */
    let touchStartX = 0;
    track.addEventListener('touchstart', e => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
    }, { passive: true });

    /* Pause on hover */
    const section = document.querySelector('.hc-section');
    section.addEventListener('mouseenter', () => clearInterval(timer));
    section.addEventListener('mouseleave', resetAutoplay);

    /* ── Init ── */
    updateMeta();
    updateDots();
    restartProgress();
    resetAutoplay();
    tick();
    setInterval(tick, 1000);

})();
