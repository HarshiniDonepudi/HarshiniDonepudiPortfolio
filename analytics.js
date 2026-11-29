/*
 * Google Analytics 4 for harshinidonepudi.com
 * Paste your Measurement ID below (GA4 > Admin > Data streams > Web > Measurement ID).
 * Until a real ID is set, nothing is loaded and nothing is tracked.
 */
(function () {
    var GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';

    var enabled = /^G-[A-Z0-9]{6,}$/.test(GA_MEASUREMENT_ID) && GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX';
    window.trackEvent = function (name, params) {
        if (enabled && typeof window.gtag === 'function') window.gtag('event', name, params || {});
    };
    if (!enabled) return;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID);

    // Clicks worth knowing about: resume downloads, project / startup / social links, CTAs
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a, button');
        if (!a) return;
        var label = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
        var card = a.closest('.project-card, .startup-card');
        var name = card && card.querySelector('h3') ? card.querySelector('h3').textContent.trim() : undefined;

        if (a.classList.contains('resume-download')) {
            window.trackEvent('resume_download', { page: location.pathname });
        } else if (a.closest('.project-card')) {
            window.trackEvent('project_link_click', { project: name, link: label, url: a.href || '' });
        } else if (a.closest('.startup-card')) {
            window.trackEvent('startup_link_click', { startup: name, url: a.href || '' });
        } else if (a.closest('.timeline-event') || a.closest('.chapter-nav')) {
            // handled below
        } else if (a.matches('.primary-btn, .beyond-link, .service-link')) {
            window.trackEvent('cta_click', { label: label, url: a.getAttribute('href') || '' });
        }
    }, true);

    // My Journey chapters opened
    document.addEventListener('click', function (e) {
        var ch = e.target.closest && e.target.closest('.timeline-event');
        if (ch) {
            var t = ch.querySelector('h3');
            window.trackEvent('journey_chapter_open', { chapter: t ? t.textContent.trim() : ch.dataset.event });
        }
    }, true);
})();
