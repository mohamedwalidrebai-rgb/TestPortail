document.addEventListener("DOMContentLoaded", () => {
    /* ═══════════════════════════════════════════════════════════
    NESDA — scroll-animations.js (Optimized)
    General GSAP + ScrollTrigger animations
    ═══════════════════════════════════════════════════════════ */
    'use strict';

    /* ── Guard ── */
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.warn('[NESDA Animations] GSAP or ScrollTrigger not loaded.');
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    /* ── Respect reduced-motion preference ── */
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    /* ════════════════════════════════════════════════
        CENTRALIZED SELECTORS (For Maintainability)
     ════════════════════════════════════════════════ */
    const SELECTORS = {
        eyebrows: '[class*="-eyebrow"], [class*="eyebrow-text"], .ph-breadcrumb, .ph-breadcrumb-sep, .ph-breadcrumb-current, .article-top-meta, .lg-eyebrow',

        titles: '.hm-title, .hm-faq-title, .hm-steps-heading, .hm-srv-title, .hm-news-title, ' +
            '.org-title, .mv-title, .fm-title, .ac-title, .fn-title, .at-title, ' +
            '.cs-title, .coop-title, .cnrc-title, .proc-title, .ct-section-title, ' +
            '.hs-title, .portal-title, .ph-title, .journal-title, .lg-title, .lg-cat-title, .hm-phone-num',

        subtitles: '[class*="-subtitle"], [class*="-lead"], [class*="-sub"], [class*="-section-text"], [class*="-card-body"], ' +
            '.hm-lead, .org-lead, .ph-sys-label, .motdg-profile-info, .motdg-profile-name, .motdg-profile-title, ' +
            '.motdg-profile-org, .motdg-salutation, .motdg-text, .motdg-highlight, .motdg-sig-name, .motdg-sig-role, ' +
            '.article-body-text, .lg-subtitle, .lg-cat-sub, .lg-item-text',

        dividers: '[class*="-divider"]:not(.hm-section-divider), .ph-axis-line, .ph-frame-h, .ph-sys-line-half, .motdg-profile-divider, .motdg-header-line, .lg-eyebrow-line, .lg-title-underline',

        cards: '.hm-card, .hm-step-card, .hm-gcard, .hm-news-card, .org-gov-card, .org-member-item, .org-detail-card, ' +
            '.org-stat, .mv-card, .mv-axis-card, .fm-prog-card, .fm-stat, .ac-phase-card, .fn-type-card, .fn-feat, ' +
            '.fn-loan-card, .at-sector-card, .at-phase-card, .cs-card, .cs-stat, .coop-prog-card, .coop-stat, .cnrc-card, ' +
            '.proc-card, .portal-card, .portal-service-tile, .ct-card, .ph-wrap, .motdg-inner, .journal-card, .journal-content, .lg-category, .lg-item',

        imageFrames: '.hm-img-frame, .hs-img-frame, .org-img-frame, .mv-img-frame, .fm-img-frame, .ac-img-frame, .fn-img-frame, ' +
            '.at-img-frame, .cnrc-img-frame, .proc-img-frame, .portal-img-frame, .coop-img-frame, .ph-content, .motdg-profile, ' +
            '.motdg-message, .journal-cover-img',

        counters: '.org-stat-num, .cs-stat-num, .coop-stat-num, .fn-loan-amount,  ' +
            '.fcmg-stat-val, .fm-stat-num',

        pills: '.hs-pill, .hm-btn, .cnrc-pill, .coop-org-pill, .at-pill, .fm-prog-tag, .org-member-bullet, .portal-partner-pill, ' +
            '.hm-news-cat, .ph-sys-dot, .motdg-avatar-wrap, .motdg-avatar-ring, .motdg-avatar-corner, .motdg-dot, .motdg-social-btn, ' +
            '.jr-corner, .post-category, .lg-dot, .lg-cat-icon, .lg-cat-count, .lg-item-num, .lg-download, .lg-cancelled-badge, .at-sector-title',

        glowsA: '.hm-glow-a, .org-bg-glow-a, .mv-bg-glow-a, .fm-bg-glow-a, .ac-bg-glow-a, .fn-bg-glow-a, .cs-glow-a, .portal-bg-glow-a, .ph-glow-center, .jr-bg-glow, .lg-bg-glow-a',
        glowsB: '.hm-glow-b, .org-bg-glow-b, .mv-bg-glow-b, .fm-bg-glow-b, .ac-bg-glow-b, .fn-bg-glow-b, .cs-glow-b, .portal-bg-glow-b, .lg-bg-glow-b'
    };

    /* ════════════════════════════════════════════════
        HELPERS
     ════════════════════════════════════════════════ */

    /** Batch-animate a selector with stagger */
    function batchAnimate(selector, fromVars, toVars, batchVars = {}) {
        const els = gsap.utils.toArray(selector);
        if (!els.length) return;
        ScrollTrigger.batch(els, {
            onEnter: batch => gsap.fromTo(batch, fromVars, { ...toVars, stagger: 0.1 }),
            onEnterBack: batch => gsap.fromTo(batch, fromVars, { ...toVars, stagger: 0.08 }),
            once: false,
            start: 'top 88%',
            ...batchVars,
        });
    }

    /** Single element scroll trigger */
    function animateOn(selector, fromVars, toVars, triggerVars = {}) {
        gsap.utils.toArray(selector).forEach(el => {
            gsap.fromTo(el, fromVars, {
                ...toVars,
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse',
                    ...triggerVars,
                },
            });
        });
    }

    /* ════════════════════════════════════════════════
        ANIMATIONS IMPLEMENTATION
     ════════════════════════════════════════════════ */

    // 1. Eyebrows & Breadcrumbs
    batchAnimate(SELECTORS.eyebrows, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.55, ease: 'power2.out' });

    // 2. Section & Page Titles
    batchAnimate(SELECTORS.titles, { opacity: 0, y: 30, skewY: 1 }, { opacity: 1, y: 0, skewY: 0, duration: 0.7, ease: 'power3.out' });

    // 3. Subtitles, Leads & Content Text
    batchAnimate(SELECTORS.subtitles, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });

    // 4. Dividers & Geometric Axis Lines
    animateOn(SELECTORS.dividers, { opacity: 0, scaleX: 0.3 }, { opacity: 1, scaleX: 1, duration: 0.7, ease: 'power2.out', transformOrigin: 'center center' });

    // 5. Glassy Cards & Structural Wrappers
    batchAnimate(SELECTORS.cards, { opacity: 0, y: 36, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power2.out' }, { start: 'top 90%' });

    // 6. Hero Image Frames & System Panels
    animateOn(SELECTORS.imageFrames, { opacity: 0, x: 40, scale: 0.96 }, { opacity: 1, x: 0, scale: 1, duration: 0.9, ease: 'power3.out' });

    // 7. Dual Image Stack & BG Maps
    animateOn('.hm-img-main, .ph-bg-img, .jr-bg-grid, .lg-bg-grid', { opacity: 0, x: -30, y: 20 }, { opacity: 1, x: 0, y: 0, duration: 0.8, ease: 'power3.out' });
    animateOn('.hm-img-accent', { opacity: 0, x: 30, y: 30 }, { opacity: 1, x: 0, y: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' });

    // 8. Stat Numbers — handles integers, decimals, commas, % and + suffixes
    gsap.utils.toArray(SELECTORS.counters).forEach(el => {
        // Grab only the first text node so inner <span> (e.g. "DZD") stays intact
        const textNode = Array.from(el.childNodes).find(n => n.nodeType === Node.TEXT_NODE);
        const raw = textNode ? textNode.textContent.trim() : el.textContent.trim();
        const cleaned = raw.replace(/,/g, '');
        const isFloat = cleaned.includes('.');
        const num = isFloat ? parseFloat(cleaned) : parseInt(cleaned, 10);

        if (isNaN(num)) return;

        const suffix = raw.replace(/[\d,\.]/g, '').trim();   // "+", "%", etc.
        const targetObj = { val: 0 };

        gsap.to(targetObj, {
            val: num,
            duration: isFloat ? 1.4 : 1.8,
            ease: 'power2.out',
            onUpdate() {
                const displayed = isFloat
                    ? targetObj.val.toFixed(2)
                    : Math.round(targetObj.val).toLocaleString('en-US');

                if (textNode) {
                    textNode.textContent = displayed + (suffix ? suffix : '') + ' ';
                } else {
                    el.textContent = displayed + (suffix ? ' ' + suffix : '');
                }
            },
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                once: true,
            },
        });
    });

    // 9. FAQ Items
    batchAnimate('.hm-faq-item, .faq-item, .ph-sys-row', { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' });

    // 10. Pills, Tech Dots, etc.
    batchAnimate(SELECTORS.pills, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.4)' });

    // 11. Section Backgrounds (Parallax Glows)
    gsap.utils.toArray(SELECTORS.glowsA).forEach(el => {
        gsap.to(el, {
            y: -60,
            ease: 'none',
            scrollTrigger: {
                trigger: el.closest('section') || el.closest('header') || el.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.5,
            },
        });
    });

    gsap.utils.toArray(SELECTORS.glowsB).forEach(el => {
        gsap.to(el, {
            y: 60,
            ease: 'none',
            scrollTrigger: {
                trigger: el.closest('section') || el.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.5,
            },
        });
    });

    // 12. Step Cards — staggered reveal per row
    gsap.utils.toArray('.hm-steps-grid, .steps-grid, .journals-grid, .lg-items').forEach(grid => {
        const cards = grid.querySelectorAll('.hm-step-card, .step-card, .journal-card, .lg-item');
        gsap.fromTo(cards,
            { opacity: 0, y: 40 },
            {
                opacity: 1, y: 0,
                duration: 0.55,
                stagger: { each: 0.1, from: 'start' },
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 82%',
                    toggleActions: 'play none none reverse',
                },
            }
        );
    });

    // 13. Table Rows
    gsap.utils.toArray('.fn-table tbody, .cs-table tbody').forEach(tbody => {
        const rows = tbody.querySelectorAll('tr');
        gsap.fromTo(rows,
            { opacity: 0, x: -16 },
            {
                opacity: 1, x: 0,
                duration: 0.4,
                stagger: 0.06,
                ease: 'power1.out',
                scrollTrigger: {
                    trigger: tbody,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse',
                },
            }
        );
    });

    // 14. CTA Banners
    animateOn('.fm-platform, .portal-cta, .hm-faq-cta, .proc-cta, .cnrc-cta, .cs-empty, .motdg-signature, .lg-cta', { opacity: 0, y: 24, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power2.out' });

    // 15. Members Grid
    gsap.utils.toArray('.org-members-grid').forEach(grid => {
        const items = grid.querySelectorAll('.org-member-item');
        gsap.fromTo(items,
            { opacity: 0, y: 20 },
            {
                opacity: 1, y: 0,
                duration: 0.45,
                stagger: { each: 0.07, from: 'start' },
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse',
                },
            }
        );
    });

    // 16. fcmg-stats — values + separators staggered
    gsap.utils.toArray('.fcmg-stats').forEach(wrap => {
        const stats = wrap.querySelectorAll('.fcmg-stat');
        const seps = wrap.querySelectorAll('.fcmg-stat-sep');

        gsap.fromTo(stats,
            { opacity: 0, y: 24, scale: 0.95 },
            {
                opacity: 1, y: 0, scale: 1,
                duration: 0.5,
                stagger: { each: 0.12, from: 'start' },
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: wrap,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse',
                },
            }
        );

        gsap.fromTo(seps,
            { opacity: 0, scaleY: 0 },
            {
                opacity: 1, scaleY: 1,
                duration: 0.4,
                stagger: 0.12,
                delay: 0.15,
                ease: 'power2.out',
                transformOrigin: 'center center',
                scrollTrigger: {
                    trigger: wrap,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse',
                },
            }
        );
    });

    // 17. fm-stats — clears leftover inline GSAP styles then re-animates
    gsap.utils.toArray('.fm-stats').forEach(wrap => {
        const stats = wrap.querySelectorAll('.fm-stat');
        gsap.fromTo(stats,
            { opacity: 0, y: 30, scale: 0.96 },
            {
                opacity: 1, y: 0, scale: 1,
                duration: 0.55,
                stagger: { each: 0.1, from: 'start' },
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: wrap,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse',
                },
            }
        );
    });

    // 18. at-sectors-grid — clears leftover inline GSAP styles then re-animates
    gsap.utils.toArray('.at-sectors-grid').forEach(grid => {
        const cards = grid.querySelectorAll('.at-sector-card');
        gsap.fromTo(cards,
            { opacity: 0, y: 36, scale: 0.97 },
            {
                opacity: 1, y: 0, scale: 1,
                duration: 0.55,
                stagger: { each: 0.1, from: 'start' },
                ease: 'power2.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: grid,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse',
                },
            }
        );
    });

});