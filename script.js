document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    const html = document.documentElement;
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    const backToTop = document.getElementById('back-to-top');
    const langButtons = document.querySelectorAll('.language-switcher button');
    const revealButtons = document.querySelectorAll('.contact-reveal');

    // --- Store helpers (localStorage may be unavailable in private mode) ---
    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
    };

    // --- UI strings not contained in the HTML ---
    const ui = {
        en: {
            pageTitle: 'Stefano Siani - eDiscovery Manager | DFIR & Cybersecurity',
            toggleTheme: 'Toggle theme', backToTop: 'Back to top',
            showEmail: 'Show email', hideEmail: 'Hide email',
            showPhone: 'Show phone', hidePhone: 'Hide phone',
            emailLabel: 'Email', phoneLabel: 'Phone',
            copied: 'Copied!', copyError: 'Copy failed', clickToCopy: 'Click to copy'
        },
        it: {
            pageTitle: 'Stefano Siani - eDiscovery Manager | DFIR & Cybersecurity',
            toggleTheme: 'Cambia tema', backToTop: 'Torna su',
            showEmail: 'Mostra email', hideEmail: 'Nascondi email',
            showPhone: 'Mostra telefono', hidePhone: 'Nascondi telefono',
            emailLabel: 'Email', phoneLabel: 'Tel',
            copied: 'Copiato!', copyError: 'Errore copia', clickToCopy: 'Clicca per copiare'
        }
    };

    // Obfuscated contacts (not present in the HTML source)
    const hiddenContacts = {
        email: ['mystefano', 'gmail.com'].join('@'),
        phone: '(+39) ' + '393' + ' 245' + ' 4455'
    };

    // --- 1. Theme ---
    const systemTheme = () =>
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
    let theme = store.get('theme') || systemTheme();

    function applyTheme(t) {
        theme = t;
        body.classList.toggle('dark-mode', t === 'dark');
        body.classList.toggle('light-mode', t !== 'dark');
        if (themeToggle) {
            themeToggle.textContent = t === 'dark' ? '☀️' : '🌙';
        }
    }
    applyTheme(theme);
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            applyTheme(theme === 'dark' ? 'light' : 'dark');
            store.set('theme', theme);
        });
    }
    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!store.get('theme')) applyTheme(e.matches ? 'dark' : 'light');
        });
    }

    // --- 2. Language ---
    const browserLang = (navigator.language || 'en').toLowerCase().startsWith('it') ? 'it' : 'en';
    let lang = store.get('language') || browserLang;
    const t = (key) => (ui[lang] && ui[lang][key]) || ui.en[key] || key;

    function updateRevealLabels() {
        revealButtons.forEach((btn) => {
            const type = btn.dataset.contactType;
            const ph = document.getElementById('contact-placeholder-' + type);
            const visible = ph && ph.classList.contains('visible');
            const key = (visible ? 'hide' : 'show') + (type === 'email' ? 'Email' : 'Phone');
            btn.querySelector('.reveal-label').textContent = t(key);
            if (visible) renderContact(type, ph);
        });
    }

    function setLanguage(l) {
        lang = ui[l] ? l : 'en';
        html.lang = lang;
        document.title = t('pageTitle');
        store.set('language', lang);
        if (themeToggle) themeToggle.setAttribute('aria-label', t('toggleTheme'));
        if (backToTop) backToTop.setAttribute('aria-label', t('backToTop'));
        langButtons.forEach((b) => {
            const active = b.dataset.lang === lang;
            b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', String(active));
        });
        updateRevealLabels();
    }
    langButtons.forEach((b) => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
    setLanguage(lang);

    // --- 3. Contact reveal & copy ---
    function renderContact(type, ph, suffix) {
        const label = t(type === 'email' ? 'emailLabel' : 'phoneLabel');
        ph.textContent = label + ': ' + hiddenContacts[type] + (suffix ? ' (' + suffix + ')' : '');
        ph.title = t('clickToCopy');
    }

    revealButtons.forEach((btn) => {
        const type = btn.dataset.contactType;
        const ph = document.getElementById('contact-placeholder-' + type);
        if (!ph || !hiddenContacts[type]) return;

        btn.addEventListener('click', () => {
            const visible = ph.classList.toggle('visible');
            btn.setAttribute('aria-expanded', String(visible));
            if (visible) renderContact(type, ph);
            updateRevealLabels();
        });

        ph.addEventListener('click', () => {
            if (!navigator.clipboard) return;
            navigator.clipboard.writeText(hiddenContacts[type])
                .then(() => {
                    renderContact(type, ph, t('copied'));
                    setTimeout(() => { if (ph.classList.contains('visible')) renderContact(type, ph); }, 2000);
                })
                .catch(() => renderContact(type, ph, t('copyError')));
        });
    });

    // --- 4. Back to top ---
    function onScroll() {
        if (backToTop) backToTop.classList.toggle('show', window.scrollY > 300);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // --- 5. Active nav link & reveal-on-scroll ---
    if ('IntersectionObserver' in window) {
        const navLinks = document.querySelectorAll('.nav-links a');
        const sections = document.querySelectorAll('main section[id]');
        const navObs = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach((s) => navObs.observe(s));

        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduce) {
            const items = document.querySelectorAll('main section');
            const revObs = new IntersectionObserver((entries, obs) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
                });
            }, { threshold: 0.08 });
            items.forEach((el) => { el.classList.add('reveal'); revObs.observe(el); });
        }
    }

    // --- 6. Footer year ---
    const year = document.getElementById('currentYear');
    if (year) year.textContent = new Date().getFullYear();
});
