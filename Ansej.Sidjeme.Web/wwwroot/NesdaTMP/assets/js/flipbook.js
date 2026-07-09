/* ═══════════════════════════════════════════════════════
   NESDA Flipbook — flipbook.js
   Requires: GSAP + PDF.js loaded before this script
   Globals:  PDF_URL, JOURNAL_ID, JOURNAL_TITLE (set inline in Razor view)
   ═══════════════════════════════════════════════════════ */

pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

/* ═══════════════════════════════════════════════════════
   STATE
   ═══════════════════════════════════════════════════════ */
let pdfDoc = null;
let totalPages = 0;
let spreadIndex = 0;
let animating = false;

const isMobile = () => window.innerWidth <= 600;

/* ═══════════════════════════════════════════════════════
   DOM REFERENCES
   ═══════════════════════════════════════════════════════ */
const pageFlip = document.getElementById('pageFlip');
const pageLeft = document.getElementById('pageLeft');
const leftPh = document.getElementById('leftPlaceholder');
const leftCanvas = document.getElementById('leftCanvas');
const leftBadge = document.getElementById('leftBadge');
const frontPh = document.getElementById('frontPlaceholder');
const frontCanvas = document.getElementById('frontCanvas');
const frontBadge = document.getElementById('frontBadge');
const backPh = document.getElementById('backPlaceholder');
const backCanvas = document.getElementById('backCanvas');
const backBadge = document.getElementById('backBadge');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const fbDots = document.getElementById('fbDots');
const fbCounter = document.getElementById('fbCounter');
const fbThumbs = document.getElementById('fbThumbs');
const swipeHint = document.getElementById('swipeHint');
const shell = document.getElementById('shell');
const btnFs = document.getElementById('btnFs');
const fsIcon = document.getElementById('fsIcon');
const btnDownload = document.getElementById('btnDownload');
const btnShare = document.getElementById('btnShare');

/* ═══════════════════════════════════════════════════════
   PDF RENDERING
   ═══════════════════════════════════════════════════════ */
async function renderPage(pageNum, canvas, scale) {
    scale = scale || 1.8;
    if (!pdfDoc || pageNum < 1 || pageNum > totalPages) {
        canvas.style.display = 'none';
        return;
    }
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    canvas.style.display = 'block';
}

function setFace(phEl, canvasEl, badgeEl, pageNum) {
    if (!pageNum || pageNum < 1 || pageNum > totalPages) {
        canvasEl.style.display = 'none';
        phEl.style.display = 'flex';
        badgeEl.textContent = '';
        return;
    }
    phEl.style.display = 'none';
    badgeEl.textContent = pageNum === 1 ? 'Cover' : `p.${pageNum}`;
    renderPage(pageNum, canvasEl);
}

/* ═══════════════════════════════════════════════════════
   SPREAD HELPERS
   ═══════════════════════════════════════════════════════ */
function totalSpreads() {
    return isMobile() ? totalPages : Math.ceil(totalPages / 2);
}

function spreadPages(si) {
    if (isMobile()) return { left: null, right: si + 1 };
    const l = si * 2 + 1;
    const r = si * 2 + 2;
    return {
        left: l <= totalPages ? l : null,
        right: r <= totalPages ? r : null,
    };
}

/* ═══════════════════════════════════════════════════════
   LAYOUT-MODE TRACKING (mobile ↔ desktop remap)
   Prevents canvases from showing the wrong page when the
   Fullscreen API resizes the viewport across the isMobile()
   breakpoint (600px) on enter/exit fullscreen.
   ═══════════════════════════════════════════════════════ */
let lastIsMobile = isMobile();

function anchorPageNumber() {
    // page number currently visible, used to re-anchor spreadIndex
    // when switching between mobile (1 pg/spread) and desktop (2 pg/spread)
    const { left, right } = spreadPages(spreadIndex);
    return right || left || 1;
}

function spreadIndexForPage(pageNum, mobile) {
    return mobile
        ? Math.max(0, pageNum - 1)
        : Math.max(0, Math.floor((pageNum - 1) / 2));
}

function refreshLayout() {
    const nowMobile = isMobile();
    if (nowMobile !== lastIsMobile) {
        const anchor = anchorPageNumber();
        spreadIndex = spreadIndexForPage(anchor, nowMobile);
        lastIsMobile = nowMobile;
        buildThumbs(); // thumb dataset.si mapping depends on mode too
    }
    buildDots();
    renderSpread();
    updateUI();
}

/* ═══════════════════════════════════════════════════════
   UI SYNC
   ═══════════════════════════════════════════════════════ */
function buildDots() {
    fbDots.innerHTML = '';
    const max = Math.min(totalSpreads(), 10);
    for (let i = 0; i < max; i++) {
        const d = document.createElement('div');
        d.className = 'fb-dot' + (i === spreadIndex ? ' active' : '');
        d.addEventListener('click', () => jumpTo(i));
        fbDots.appendChild(d);
    }
}

async function buildThumbs() {
    fbThumbs.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 0.15 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;

        const si = isMobile() ? i - 1 : Math.floor((i - 1) / 2);
        const thumb = document.createElement('div');
        thumb.className = 'fb-thumb' + (si === spreadIndex ? ' active' : '');
        thumb.dataset.si = si;
        thumb.appendChild(canvas);

        const num = document.createElement('div');
        num.className = 'fb-thumb-num';
        num.textContent = i === 1 ? 'Cover' : `p.${i}`;
        thumb.appendChild(num);

        thumb.addEventListener('click', () => jumpTo(parseInt(thumb.dataset.si)));
        fbThumbs.appendChild(thumb);
    }
}

function updateUI() {
    const t = totalSpreads();
    const { left, right } = spreadPages(spreadIndex);
    fbCounter.textContent = isMobile()
        ? `${spreadIndex + 1} / ${t}`
        : `${left || ''}–${right || ''} / ${totalPages}`;

    btnPrev.disabled = spreadIndex === 0;
    btnNext.disabled = spreadIndex >= t - 1;

    document.querySelectorAll('.fb-dot').forEach((d, i) =>
        d.classList.toggle('active', i === spreadIndex)
    );
    document.querySelectorAll('.fb-thumb').forEach(th =>
        th.classList.toggle('active', parseInt(th.dataset.si) === spreadIndex)
    );

    const activeTh = fbThumbs.querySelector('.fb-thumb.active');
    if (activeTh) activeTh.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

function renderSpread() {
    gsap.set(pageFlip, { rotationY: 0 });
    const { left, right } = spreadPages(spreadIndex);

    if (isMobile()) {
        pageLeft.style.display = 'none';
        setFace(frontPh, frontCanvas, frontBadge, right);
    } else {
        pageLeft.style.display = '';
        setFace(leftPh, leftCanvas, leftBadge, left);
        setFace(frontPh, frontCanvas, frontBadge, right);
    }
}

/* ═══════════════════════════════════════════════════════
   NAVIGATION
   ═══════════════════════════════════════════════════════ */
function goNext() {
    if (animating || spreadIndex >= totalSpreads() - 1) return;
    animating = true;

    const nextSi = spreadIndex + 1;
    const { left: nl } = spreadPages(nextSi);

    if (isMobile()) {
        setFace(backPh, backCanvas, backBadge, nl || spreadPages(nextSi).right);
        gsap.set(pageFlip, { rotationY: 0, transformOrigin: 'right center' });
        gsap.to(pageFlip, {
            rotationY: 180,
            duration: 0.7,
            ease: 'power2.inOut',
            onComplete() {
                spreadIndex = nextSi;
                gsap.set(pageFlip, { rotationY: 0 });
                renderSpread();
                updateUI();
                animating = false;
            },
        });
    } else {
        setFace(backPh, backCanvas, backBadge, nl);
        gsap.set(pageFlip, { rotationY: 0, transformOrigin: 'left center' });
        gsap.to(pageFlip, {
            rotationY: -180,
            duration: 0.75,
            ease: 'power2.inOut',
            onComplete() {
                spreadIndex = nextSi;
                gsap.set(pageFlip, { rotationY: 0 });
                renderSpread();
                updateUI();
                animating = false;
            },
        });
        gsap.delayedCall(0.375, () => setFace(leftPh, leftCanvas, leftBadge, nl));
    }
}

function goPrev() {
    if (animating || spreadIndex <= 0) return;
    animating = true;

    const prevSi = spreadIndex - 1;
    const { left: pl, right: pr } = spreadPages(prevSi);
    const { left: cl } = spreadPages(spreadIndex);

    if (isMobile()) {
        setFace(backPh, backCanvas, backBadge, pr);
        gsap.set(pageFlip, { rotationY: 180, transformOrigin: 'right center' });
        gsap.to(pageFlip, {
            rotationY: 0,
            duration: 0.7,
            ease: 'power2.inOut',
            onComplete() {
                spreadIndex = prevSi;
                gsap.set(pageFlip, { rotationY: 0 });
                renderSpread();
                updateUI();
                animating = false;
            },
        });
    } else {
        setFace(frontPh, frontCanvas, frontBadge, pr);
        setFace(backPh, backCanvas, backBadge, cl);
        setFace(leftPh, leftCanvas, leftBadge, pl);
        gsap.set(pageFlip, { rotationY: -180, transformOrigin: 'left center' });
        gsap.to(pageFlip, {
            rotationY: 0,
            duration: 0.75,
            ease: 'power2.inOut',
            onComplete() {
                spreadIndex = prevSi;
                gsap.set(pageFlip, { rotationY: 0 });
                renderSpread();
                updateUI();
                animating = false;
            },
        });
    }
}

function jumpTo(si) {
    if (animating || si === spreadIndex) return;
    si > spreadIndex ? goNext() : goPrev();
}

/* ═══════════════════════════════════════════════════════
   EVENT LISTENERS
   ═══════════════════════════════════════════════════════ */
btnPrev.addEventListener('click', goPrev);
btnNext.addEventListener('click', goNext);

document.getElementById('book').addEventListener('click', e => {
    const rect = e.currentTarget.getBoundingClientRect();
    (e.clientX - rect.left > rect.width / 2) ? goNext() : goPrev();
});

document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
    if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    // Escape is handled automatically via the fullscreenchange listener below
});

let touchStartX = 0;
document.getElementById('book').addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
}, { passive: true });
document.getElementById('book').addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) dx < 0 ? goNext() : goPrev();
}, { passive: true });

window.addEventListener('resize', refreshLayout);

if (btnDownload) {
    btnDownload.addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = PDF_URL;
        a.download = `NESDA-Magazine-No${JOURNAL_ID}.pdf`;
        a.click();
    });
}

if (btnShare) {
    btnShare.addEventListener('click', () => {
        if (navigator.share) {
            navigator.share({ title: JOURNAL_TITLE, url: location.href });
        }
        else {
            navigator.clipboard.writeText(location.href)
                .then(() => alert('Link copied to clipboard'));
        }
    });
}

/* ═══════════════════════════════════════════════════════
   FULLSCREEN — Native Fullscreen API (with graceful fallback)
   Only expands the flipbook shell (#shell), not the whole
   monitor content otherwise. Falls back to a CSS overlay
   (.is-fullscreen from flipbook.css) if the browser doesn't
   support the Fullscreen API on this element.
   ═══════════════════════════════════════════════════════ */
function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);
}

function enterFullscreen() {
    const req = shell.requestFullscreen
        || shell.webkitRequestFullscreen   // Safari
        || shell.msRequestFullscreen;      // old Edge/IE

    if (req) {
        req.call(shell).catch(err => {
            console.warn('Fullscreen request failed, falling back to CSS overlay:', err);
            shell.classList.add('is-fullscreen');
            document.body.style.overflow = 'hidden';
            syncFsIcon();
        });
    } else {
        // No Fullscreen API support at all — fallback to CSS overlay
        shell.classList.add('is-fullscreen');
        document.body.style.overflow = 'hidden';
        syncFsIcon();
    }
}

function exitFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement) {
        const exit = document.exitFullscreen
            || document.webkitExitFullscreen
            || document.msExitFullscreen;
        if (exit) exit.call(document);
    }
    // Always clean up the CSS-fallback state too
    shell.classList.remove('is-fullscreen');
    document.body.style.overflow = '';
    syncFsIcon();
}

function toggleFullscreen() {
    isFullscreen() || shell.classList.contains('is-fullscreen')
        ? exitFullscreen()
        : enterFullscreen();
}

function syncFsIcon() {
    const full = isFullscreen() || shell.classList.contains('is-fullscreen');
    if (fsIcon) fsIcon.className = full ? 'bi bi-fullscreen-exit' : 'bi bi-fullscreen';
    if (btnFs) btnFs.title = full ? 'Exit fullscreen' : 'Fullscreen';
    setTimeout(refreshLayout, 100);
}

if (btnFs) btnFs.addEventListener('click', toggleFullscreen);

/* Sync icon/state on native fullscreen change (covers Esc key, F11, etc.) */
['fullscreenchange', 'webkitfullscreenchange', 'msfullscreenchange'].forEach(evt => {
    document.addEventListener(evt, () => {
        if (!isFullscreen()) {
            shell.classList.remove('is-fullscreen');
            document.body.style.overflow = '';
        }
        syncFsIcon();
    });
});

/* ═══════════════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════════════ */
(async () => {
    try {
        pdfDoc = await pdfjsLib.getDocument(PDF_URL).promise;
        totalPages = pdfDoc.numPages;

        if (swipeHint && isMobile()) swipeHint.style.display = 'flex';

        buildDots();
        renderSpread();
        updateUI();

        /* Entrance animations */
        gsap.from('.book', { opacity: 0, y: 28, duration: 0.8, ease: 'power3.out' });
        gsap.from('.fb-header', { opacity: 0, y: -18, duration: 0.6, ease: 'power2.out' });
        gsap.from('.fb-controls', { opacity: 0, y: 18, duration: 0.6, delay: 0.25, ease: 'power2.out' });
        gsap.from('.fb-thumbs', { opacity: 0, y: 12, duration: 0.5, delay: 0.40, ease: 'power2.out' });

        /* Build thumbnails in background */
        buildThumbs();

    } catch (err) {
        console.error('NESDA Flipbook — PDF load error:', err);
    }
})();