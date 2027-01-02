// returns an array of topics whether the entry uses "topics" or the old "topic"
function topicsOf(s) {
  const t = s.topics ?? s.topic ?? [];
  return (Array.isArray(t) ? t : String(t).split(','))
    .map(x => x.trim())
    .filter(Boolean);
}
(() => {
    // Favicons for every page (replaces any old ones in the HTML)
  document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')
    .forEach(el => el.remove());
  [
    { rel: 'icon', type: 'image/x-icon', href: '/fav/favicon.ico' },
    { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/fav/favicon-32x32.png' },
    { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/fav/favicon-16x16.png' },
    { rel: 'apple-touch-icon', sizes: '180x180', href: '/fav/apple-touch-icon.png' },
    { rel: 'manifest', href: '/fav/site.webmanifest' }
  ].forEach(attrs => {
    const link = document.createElement('link');
    Object.entries(attrs).forEach(([k, v]) => link.setAttribute(k, v));
    document.head.appendChild(link);
  });
  // Load Space Grotesk once (skips pages that already load it statically in <head>)
  if (!document.querySelector('link[data-fonts], link[href*="Space+Grotesk"]')) {
    const f = document.createElement('link');
    f.rel = 'stylesheet';
    f.dataset.fonts = '1';
    f.href = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap';
    document.head.appendChild(f);
  }
  // Load Font Awesome once, for the footer social icons and the share buttons
  if (!document.querySelector('link[data-fa]')) {
    const fa = document.createElement('link');
    fa.rel = 'stylesheet';
    fa.dataset.fa = '1';
    fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css';
    document.head.appendChild(fa);
  }
  // Google AdSense configuration (using existing publisher ID from ads.txt)
  // Auto Ads work immediately with just the AdSense script loaded below.
  // To enable manual display ad units, paste your AdSense data-ad-slot IDs below.
  const ADS_CONFIG = {
    client: 'ca-pub-7287344098210114',
    slots: {
      homeTop: '',     // Horizontal responsive banner below top stories on homepage
      homeMid: '',     // In-feed responsive banner between topic sections on homepage
      topicTop: '',    // Horizontal responsive banner above topic listings
      articleMid: '',  // In-article unit after ~3rd paragraph on story pages
      articleEnd: ''   // Responsive banner after story body, before "More stories"
    }
  };

  // Load AdSense once (skips if already present in the page <head>)
  if (!document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
    const ad = document.createElement('script');
    ad.async = true;
    ad.dataset.ads = '1';
    ad.crossOrigin = 'anonymous';
    ad.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS_CONFIG.client}`;
    document.head.appendChild(ad);
  }

  // Ensure the verification meta tag exists on every page (including older story HTML)
  if (!document.querySelector('meta[name="google-adsense-account"]')) {
    const am = document.createElement('meta');
    am.name = 'google-adsense-account';
    am.content = ADS_CONFIG.client;
    document.head.appendChild(am);
  }

  // Helper to build and initialize a manual AdSense unit only when a slot ID is configured
  function createAdSlot(slotKey, opts = {}) {
    const slotId = String(ADS_CONFIG.slots[slotKey] || '').trim();
    if (!slotId) return null;
    const wrap = document.createElement('aside');
    wrap.className = `ad-slot notranslate${opts.className ? ' ' + opts.className : ''}`;
    wrap.setAttribute('translate', 'no');
    wrap.setAttribute('aria-label', 'Advertisement');
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    if (opts.layout === 'in-article') {
      ins.style.textAlign = 'center';
      ins.dataset.adLayout = 'in-article';
      ins.dataset.adFormat = 'fluid';
    } else {
      ins.dataset.adFormat = opts.format || 'auto';
      ins.dataset.fullWidthResponsive = 'true';
    }
    ins.dataset.adClient = ADS_CONFIG.client;
    ins.dataset.adSlot = slotId;
    wrap.appendChild(ins);
    return wrap;
  }

  function pushAd(slotEl) {
    if (!slotEl) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }
  // Load /load.js once, on every page that uses this script
if (!document.querySelector('script[data-load]')) {
  const l = document.createElement('script');
  l.src = 'https://gbps.me/load.js';
  l.defer = true;
  l.dataset.load = '1';
  document.head.appendChild(l);
}
    // Advertise the RSS feed on every page
  if (!document.querySelector('link[type="application/rss+xml"]')) {
    const rss = document.createElement('link');
    rss.rel = 'alternate';
    rss.type = 'application/rss+xml';
    rss.title = 'TheAttn';
    rss.href = '/news/feed.xml';
    document.head.appendChild(rss);
  }
  // Nav + home sections:
  //   Desktop (>1024px): 9 tabs visible; Entertainment/Sports/Automobile in "More"
  //   Tablet (701-1024px): 6 tabs visible; Space/Travel/History + below in "More"
  //   Mobile (<=700px): first 5 tabs visible; Lifestyle + below in "More"
  const MOBILE_TOPICS = ['Popular','World','Science','Health','Technology'];
  const TABLET_EXTRA = ['Lifestyle'];
  const DESKTOP_EXTRA = ['Space','Travel','History'];
  const ALWAYS_MORE = ['Entertainment','Sports','Automobile'];
  const BAR_TOPICS = [...MOBILE_TOPICS, ...TABLET_EXTRA, ...DESKTOP_EXTRA];
  const MENU_TOPICS = [...TABLET_EXTRA, ...DESKTOP_EXTRA, ...ALWAYS_MORE];
  const TOPICS = [...MOBILE_TOPICS, ...TABLET_EXTRA, ...DESKTOP_EXTRA, ...ALWAYS_MORE];
  const params = new URLSearchParams(location.search);
  const activeTopic = (params.get('t') || '').toLowerCase();

  // Subdomain auto-translation (e.g. urdu.theattn.com, hindi.theattn.com, arabic.theattn.com, chinese.theattn.com)
  const TRANSLATE_LANGS = [
    ['en', 'English'],
    ['ur', 'اردو'],
    ['hi', 'हिन्दी'],
    ['ar', 'العربية'],
    ['zh-CN', '中文']
  ];
  const RTL_LANGS = new Set(['ur', 'ar']);
  const SUBDOMAIN_LANGS = {
    urdu: 'ur', ur: 'ur',
    hindi: 'hi', hi: 'hi',
    arabic: 'ar', ar: 'ar',
    chinese: 'zh-CN', zh: 'zh-CN', cn: 'zh-CN'
  };
  const hostPrefix = location.hostname.toLowerCase().split('.')[0];
  const subdomainLang = SUBDOMAIN_LANGS[hostPrefix] || null;
  const OVERRIDE_KEY = 'theattn-lang-override';

  const markNoTranslate = el => {
    if (!el) return;
    el.classList.add('notranslate');
    el.setAttribute('translate', 'no');
  };
  // Protect UI chrome so Google Translate translates headlines, summaries, and story body only
  const protectChrome = () => {
    [
      '#site-header', '#site-footer', '.search-overlay', '.share',
      '.byline', 'article.story > .tags', 'article.story > .tag',
      'article.story figure', 'article.story figcaption',
      '.more-stories', '.ad-slot', '.translate-wrap',
      '.tags', '.tag-breaking', '.block-title', '.more-btn', 'time',
      '.cookie-notice'
    ].forEach(sel => document.querySelectorAll(sel).forEach(markNoTranslate));
  };
  const setGoogTransCookie = lang => {
    const exp = lang === 'en' ? '; expires=Thu, 01 Jan 1970 00:00:00 GMT' : '';
    const val = lang === 'en' ? '' : `/en/${lang}`;
    // Scope cookie to the current host on language subdomains so main theattn.com stays English
    document.cookie = `googtrans=${val}; path=/${exp}`;
    if (!subdomainLang && location.hostname !== 'localhost') {
      const parts = location.hostname.split('.');
      if (parts.length >= 2) {
        const root = '.' + parts.slice(-2).join('.');
        document.cookie = `googtrans=${val}; path=/; domain=${root}${exp}`;
      }
    }
  };
  const readSavedLang = () => {
    const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([a-z]{2}(?:-[a-z]{2})?)/i);
    if (!m) return 'en';
    const found = TRANSLATE_LANGS.find(([c]) => c.toLowerCase() === m[1].toLowerCase());
    return found ? found[0] : 'en';
  };
  const readOverrideLang = () => {
    try { return sessionStorage.getItem(OVERRIDE_KEY) || ''; } catch { return ''; }
  };
  const writeOverrideLang = v => {
    try {
      if (v) sessionStorage.setItem(OVERRIDE_KEY, v);
      else sessionStorage.removeItem(OVERRIDE_KEY);
    } catch {}
  };
  const ensureGtHolder = () => {
    let el = document.getElementById('google_translate_element');
    if (!el) {
      el = document.createElement('div');
      el.id = 'google_translate_element';
      el.className = 'notranslate gt-holder';
      el.setAttribute('translate', 'no');
      document.body.appendChild(el);
    }
    return el;
  };
  const ensureUrduFont = () => {
    if (document.getElementById('theattn-urdu-font')) return;
    const link = document.createElement('link');
    link.id = 'theattn-urdu-font';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap';
    document.head.appendChild(link);
  };
  const setLangClasses = (lang, scopeEl = null) => {
    const isRtl = RTL_LANGS.has(lang);
    const isUrdu = lang === 'ur';
    if (isUrdu) ensureUrduFont();
    if (scopeEl) {
      scopeEl.classList.toggle('is-rtl', isRtl);
      scopeEl.classList.toggle('is-urdu', isUrdu);
    }
    if (subdomainLang) {
      document.documentElement.classList.toggle('site-rtl', isRtl);
      document.documentElement.classList.toggle('site-urdu', isUrdu);
    }
  };

  let gtLoading = false;
  let gtReady = false;
  let pendingLang = null;
  let appliedTranslation = false;

  const applyComboLang = (lang, scopeEl, force = false) => {
    const combo = document.querySelector('#google_translate_element select.goog-te-combo');
    if (!combo) return false;
    // Wait until Google Translate finishes populating language <option> elements
    if (lang !== 'en' && !combo.querySelector(`option[value="${lang}"]`)) return false;
    protectChrome();
    if (force && combo.value === lang && lang !== 'en') {
      combo.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      combo.value = lang;
      combo.dispatchEvent(new Event('change', { bubbles: true }));
    }
    setLangClasses(lang, scopeEl);
    appliedTranslation = lang !== 'en';
    return true;
  };
  const waitAndApply = (lang, scopeEl, tries = 0, force = false) => {
    if (applyComboLang(lang, scopeEl, force)) return;
    if (tries < 60) setTimeout(() => waitAndApply(lang, scopeEl, tries + 1, force), 200);
  };
  const loadGoogleTranslate = (lang, scopeEl = null, force = false) => {
    ensureGtHolder();
    protectChrome();
    pendingLang = { lang, scopeEl };
    if (gtReady) {
      waitAndApply(lang, scopeEl, 0, force);
      return;
    }
    if (gtLoading) return;
    gtLoading = true;
    window.__theattnTranslateInit = () => {
      gtReady = true;
      try {
        new window.google.translate.TranslateElement({
          pageLanguage: 'en',
          includedLanguages: 'ur,hi,ar,zh-CN',
          autoDisplay: false
        }, 'google_translate_element');
      } catch {}
      if (pendingLang && pendingLang.lang !== 'en') {
        waitAndApply(pendingLang.lang, pendingLang.scopeEl);
      }
    };
    const gs = document.createElement('script');
    gs.src = 'https://translate.google.com/translate_a/element.js?cb=__theattnTranslateInit';
    gs.async = true;
    document.head.appendChild(gs);
  };
  const autoTranslateSubdomain = (force = false) => {
    if (!subdomainLang || readOverrideLang() === 'en') return;
    setGoogTransCookie(subdomainLang);
    setLangClasses(subdomainLang);
    loadGoogleTranslate(subdomainLang, null, force);
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g,
    c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ago = iso => {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m} min ago`;
    if (m < 1440) return `${Math.floor(m / 60)} hr ago`;
    return new Date(iso).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
  };
  // All of a story's topics as rounded pills (no commas)
  const pills = s => `<span class="tags">${topicsOf(s).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span>`;

  // Shared cached manifest loader for search, homepage, and related stories
  let manifestPromise = null;
  const loadManifest = () => {
    if (!manifestPromise) {
      manifestPromise = fetch('/news/manifest.json')
        .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(list => [...list].sort((a, b) => new Date(b.date) - new Date(a.date)));
    }
    return manifestPromise;
  };

  /* ----- Header ----- */
const inAlwaysMore = ALWAYS_MORE.some(t => t.toLowerCase() === activeTopic);
const inDesktopExtra = DESKTOP_EXTRA.some(t => t.toLowerCase() === activeTopic);
const inTabletExtra = TABLET_EXTRA.some(t => t.toLowerCase() === activeTopic);
const moreClasses = [
  'nav-more',
  inAlwaysMore ? 'is-active' : '',
  inDesktopExtra ? 'is-active-tablet-down' : '',
  inTabletExtra ? 'is-active-mobile' : ''
].filter(Boolean).join(' ');

const pathQs = esc(location.pathname + location.search);
const editions = [
  ['en',    'English', `https://theattn.com${pathQs}`],
  ['ur',    'اردو',    `https://urdu.theattn.com${pathQs}`],
  ['hi',    'हिन्दी',   `https://hindi.theattn.com${pathQs}`],
  ['ar',    'العربية', `https://arabic.theattn.com${pathQs}`],
  ['zh-CN', '中文',    `https://chinese.theattn.com${pathQs}`]
].filter(([code]) => code !== (subdomainLang || 'en'));
const editionLinks = editions.map(([, label, href]) => `<a href="${href}">${label}</a>`).join(' | ');

const hdr = document.getElementById('site-header');
if (hdr) hdr.innerHTML = `
  <div class="datebar"><div class="wrap">
  <span class="datebar-date">${new Date().toLocaleDateString('en-GB',
    {weekday:'long', day:'numeric', month:'long', year:'numeric'})}</span>
  <span class="datebar-editions" aria-label="Language editions">${editionLinks}</span>
</div></div>
  <header class="masthead"><div class="wrap">
    <a class="logo" href="/" aria-label="TheAttn home"><img src="/assets/logo.png" alt="TheAttn" height="34"></a>
    <nav class="topics" aria-label="Topics">${BAR_TOPICS.map(t => {
      const k = t.toLowerCase();
      const vis = TABLET_EXTRA.includes(t) ? ' tab-tablet-up' : DESKTOP_EXTRA.includes(t) ? ' tab-desktop-only' : '';
      return `<a href="/topic.html?t=${k}" class="${k === activeTopic ? 'is-active' : ''}${vis}">${t}</a>`;
    }).join('')}</nav>
    <div class="header-actions">
      <details class="${moreClasses}">
        <summary>More <i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
        <div class="nav-more-menu" role="menu">${MENU_TOPICS.map(t => {
          const k = t.toLowerCase();
          const vis = TABLET_EXTRA.includes(t) ? ' menu-mobile-only' : DESKTOP_EXTRA.includes(t) ? ' menu-tablet-down' : '';
          return `<a role="menuitem" href="/topic.html?t=${k}" class="${k === activeTopic ? 'is-active' : ''}${vis}">${t}</a>`;
        }).join('')}</div>
      </details>
      <button type="button" class="search-btn" id="open-search" aria-label="Search stories" title="Search stories (/)">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      </button>
    </div>
  </div></header>`;
hdr?.querySelector('.topics a.is-active')?.scrollIntoView({inline:'center', block:'nearest'});

  // Close "More" dropdown when clicking outside or pressing Escape
  const moreMenu = hdr?.querySelector('.nav-more');
  if (moreMenu) {
    document.addEventListener('click', e => {
      if (moreMenu.open && !moreMenu.contains(e.target)) moreMenu.open = false;
    });
  }

  /* ----- Client-side search overlay ----- */
  const searchOverlay = document.createElement('div');
  searchOverlay.className = 'search-overlay';
  searchOverlay.hidden = true;
  searchOverlay.setAttribute('role', 'dialog');
  searchOverlay.setAttribute('aria-modal', 'true');
  searchOverlay.setAttribute('aria-label', 'Search TheAttn stories');
  searchOverlay.innerHTML = `
    <div class="search-dialog">
      <div class="search-bar">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input type="search" id="search-input" placeholder="Search headlines, topics, or keywords..." autocomplete="off">
        <button type="button" class="search-close" id="close-search" aria-label="Close search"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </div>
      <div class="search-meta" id="search-meta">Type to search all published stories</div>
      <div class="search-results" id="search-results"></div>
    </div>`;
  document.body.appendChild(searchOverlay);

  const searchInput = searchOverlay.querySelector('#search-input');
  const searchMeta = searchOverlay.querySelector('#search-meta');
  const searchResults = searchOverlay.querySelector('#search-results');

  const renderSearch = async () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      searchMeta.textContent = 'Type to search all published stories';
      searchResults.innerHTML = '';
      return;
    }
    let all;
    try { all = await loadManifest(); }
    catch {
      searchMeta.textContent = 'Could not load stories right now.';
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const hits = all.filter(s => {
      const hay = `${s.title} ${s.summary} ${topicsOf(s).join(' ')}`.toLowerCase();
      return terms.every(term => hay.includes(term));
    });
    searchMeta.textContent = hits.length === 1 ? '1 matching story' : `${hits.length} matching stories`;
    if (!hits.length) {
      searchResults.innerHTML = '<p class="search-empty">No stories matched your search. Try another keyword.</p>';
      return;
    }
    searchResults.innerHTML = hits.slice(0, 20).map(s => `
      <a class="search-hit${s.image ? '' : ' no-img'}" href="${esc(s.url)}">
        <div>
          <div class="meta">${pills(s)}<time datetime="${esc(s.date)}">${ago(s.date)}</time></div>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.summary)}</p>
        </div>
        ${s.image ? `<img src="${esc(s.image)}" alt="${esc(s.title)}" loading="lazy">` : ''}
      </a>`).join('');
  };

  const openSearch = () => {
    searchOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    searchInput.focus();
    loadManifest().catch(() => {});
  };
  const closeSearch = () => {
    searchOverlay.hidden = true;
    document.body.style.overflow = '';
  };
  hdr?.querySelector('#open-search')?.addEventListener('click', openSearch);
  searchOverlay.querySelector('#close-search')?.addEventListener('click', closeSearch);
  searchOverlay.addEventListener('click', e => { if (e.target === searchOverlay) closeSearch(); });
  searchInput.addEventListener('input', renderSearch);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!searchOverlay.hidden) closeSearch();
      if (moreMenu?.open) moreMenu.open = false;
    } else if (e.key === '/' && searchOverlay.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      openSearch();
    }
  });

  /* ----- Footer ----- */
  const SOCIALS = [
    ['YouTube',   'fa-brands fa-youtube',     'https://www.youtube.com/@theattn'],
    ['X',         'fa-brands fa-x-twitter',   'https://x.com/theattn'],
    ['Facebook',  'fa-brands fa-facebook-f',  'https://www.facebook.com/theattn'],
    ['Instagram', 'fa-brands fa-instagram',   'https://www.instagram.com/the.attn'],
       ['TikTok',    'fa-brands fa-tiktok',      'https://www.tiktok.com/@the.attn'],
    ['RSS',       'fa-solid fa-rss',          '/news/feed.xml']
  ];
  const ftr = document.getElementById('site-footer');
  if (ftr) ftr.innerHTML = `
    <footer class="site-footer"><div class="wrap">
      <nav aria-label="Footer">${TOPICS.map(t => `<a href="/topic.html?t=${t.toLowerCase()}">${t}</a>`).join('')}</nav>
      <div class="social" aria-label="Follow TheAttn">${SOCIALS.map(([n, icon, h]) =>
        `<a href="${h}" target="_blank" rel="noopener" aria-label="TheAttn on ${n}" title="${n}"><i class="${icon}"></i></a>`).join('')}</div>
      <p class="footer-editions">&copy; ${new Date().getFullYear()} theattn: ${editionLinks}</p>
      <p class="footer-legal">All rights reserved. &middot; <a href="/disclaimer.html">Disclaimer</a></p>
    </div></footer>`;
  /* ----- Site-wide visit counter (footer) ----- */
  (async () => {
    const p = document.querySelector('.site-footer .footer-legal');
    if (!p || location.hostname === 'localhost') return;
    const API = 'https://views.theattn.com';
    let seen = false;
    try { seen = !!sessionStorage.getItem('site-counted'); } catch {}
    try {
      const r = await fetch(`${API}/?id=site`, { method: seen ? 'GET' : 'POST' });
      const { views } = await r.json();
      try { sessionStorage.setItem('site-counted', '1'); } catch {}
      const s = document.createElement('span');
      s.textContent = ` · ${views.toLocaleString('en-GB')} ${views === 1 ? 'visit' : 'visits'}`;
      p.append(s);
    } catch {}
  })();
  /* ----- Story page: topic line becomes clickable pills ----- */
  const storyTag = document.querySelector('article.story > .tag');
  if (storyTag) {
    const parts = storyTag.textContent.split(',').map(t => t.trim()).filter(Boolean);
    storyTag.className = 'tags';
    storyTag.innerHTML = parts.map(t =>
      `<a class="tag" href="/topic.html?t=${encodeURIComponent(t.toLowerCase())}">${esc(t)}</a>`).join('');
  }

  /* ----- Share buttons ----- */
  const bylineEl = document.querySelector('article.story .byline');
  if (bylineEl) {
    const pageUrl = location.origin + location.pathname;
    const pageTitle = document.querySelector('article.story h1')?.textContent.trim() || document.title;
    const pageDesc = (
      document.querySelector('article.story .dek')?.textContent ||
      document.querySelector('meta[property="og:description"]')?.content ||
      document.querySelector('meta[name="description"]')?.content ||
      ''
    ).trim();
    const fbQuote = pageDesc ? `${pageTitle} — ${pageDesc}` : pageTitle;
    const u = encodeURIComponent(pageUrl), t = encodeURIComponent(pageTitle), q = encodeURIComponent(fbQuote);
    const links = [
      ['X', 'fa-brands fa-x-twitter', `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
      ['Facebook', 'fa-brands fa-facebook-f', `https://www.facebook.com/sharer/sharer.php?u=${u}&quote=${q}`],
      ['WhatsApp', 'fa-brands fa-whatsapp', `https://wa.me/?text=${t}%20${u}`],
      ['LinkedIn', 'fa-brands fa-linkedin-in', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
      ['Email', 'fa-solid fa-envelope', `mailto:?subject=${t}&body=${u}`]
    ];
    const bar = document.createElement('div');
    bar.className = 'share';
    bar.setAttribute('aria-label', 'Share this story');
    bar.innerHTML = ''
      + (navigator.share ? '<button type="button" class="share-native" aria-label="Share" title="Share"><i class="fa-solid fa-share-nodes"></i></button>' : '')
      + links.map(([n, icon, h]) => `<a href="${h}" aria-label="Share on ${n}" title="${n}"${n === 'Email' ? '' : ' target="_blank" rel="noopener"'}><i class="${icon}"></i></a>`).join('')
      + '<button type="button" class="share-copy" aria-label="Copy link" title="Copy link"><i class="fa-solid fa-link"></i></button>';
    bylineEl.after(bar);

    bar.querySelector('.share-native')?.addEventListener('click', () =>
      navigator.share({ title: pageTitle, text: pageDesc, url: pageUrl }).catch(() => {}));
    const copyBtn = bar.querySelector('.share-copy');
    copyBtn.addEventListener('click', async () => {
      const icon = copyBtn.querySelector('i');
      try {
        await navigator.clipboard.writeText(pageUrl);
        icon.className = 'fa-solid fa-check';
      } catch {
        const ta = document.createElement('textarea');
        ta.value = pageUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch {}
        ta.remove();
        icon.className = copied ? 'fa-solid fa-check' : 'fa-solid fa-xmark';
      }
      setTimeout(() => { icon.className = 'fa-solid fa-link'; }, 2000);
    });

    /* ----- Story-only Google Translate (Urdu, Hindi, Arabic) ----- */
    const storyEl = bylineEl.closest('article.story');
    const isNewsStory = /^\/news\//.test(location.pathname) && !!storyEl?.querySelector('.story-body');
    if (isNewsStory) {
      protectChrome();

      const tWrap = document.createElement('label');
      tWrap.className = 'translate-wrap notranslate';
      tWrap.setAttribute('translate', 'no');
      tWrap.innerHTML = `<i class="fa-solid fa-language" aria-hidden="true"></i>
        <select id="story-translate" aria-label="Translate story">
          ${TRANSLATE_LANGS.map(([code, label]) => `<option value="${code}">${label}</option>`).join('')}
        </select>`;
      bar.appendChild(tWrap);

      const tSelect = tWrap.querySelector('#story-translate');
      ensureGtHolder();

      tSelect.addEventListener('change', () => {
        const lang = tSelect.value;
        if (lang === 'en') {
          if (subdomainLang) writeOverrideLang('en');
          setGoogTransCookie('en');
          storyEl.classList.remove('is-rtl', 'is-urdu');
          document.documentElement.classList.remove('site-rtl', 'site-urdu');
          if (appliedTranslation || readSavedLang() !== 'en') location.reload();
          return;
        }
        writeOverrideLang('');
        setGoogTransCookie(lang);
        setLangClasses(lang, storyEl);
        loadGoogleTranslate(lang, storyEl);
      });

      const initialLang = (subdomainLang && readOverrideLang() !== 'en')
        ? subdomainLang
        : readSavedLang();
      if (initialLang !== 'en') {
        tSelect.value = initialLang;
        appliedTranslation = true;
        setGoogTransCookie(initialLang);
        setLangClasses(initialLang, storyEl);
        loadGoogleTranslate(initialLang, storyEl);
      }
    }
  }
  /* ----- Story page: fill <img data-og> and photo credit from og:image ----- */
(() => {
  // Pretty names for domains where the raw name reads badly. Add more as needed.
  const NAMES = {
    wikimedia: 'Wikimedia Commons',
    wikipedia: 'Wikipedia',
    gstatic: 'Google',
    'i-scmp': 'SCMP',
    scmp: 'SCMP',
    eurekalert: 'EurekAlert',
    abc: 'ABC'
  };
  const CC_SLD = ['co','com','org','net','gov','edu','ac'];   // handles co.za, com.au, etc.

  const sld = url => {
    try {
      const p = new URL(url).hostname.replace(/^www\./, '').split('.');
      if (p.length < 2) return '';
      let i = p.length - 2;
      if (p.length >= 3 && p[p.length - 1].length === 2 && CC_SLD.includes(p[i])) i--;
      return p[i];
    } catch { return ''; }
  };
  const credit = url => {
    const s = sld(url);
    if (!s) return 'Web';
    return NAMES[s] || s.charAt(0).toUpperCase() + s.slice(1);
  };

  const src = document.querySelector('meta[property="og:image"]')?.content.trim();
  document.querySelectorAll('article.story img[data-og]').forEach(im => {
    if (src) im.src = src;
    else im.closest('figure')?.setAttribute('hidden', '');
  });
  if (src) document.querySelectorAll('article.story figcaption[data-credit]').forEach(c => {
    c.textContent = `Photo credit: ${credit(src)}`;
  });
})();
  /* ----- Story page: show og:image when the story has no figure or X embed ----- */
  (() => {
    const art = document.querySelector('article.story');
    if (!art || art.querySelector('figure, .x-embed')) return;
    const src = document.querySelector('meta[property="og:image"]')?.content.trim();
    const anchor = art.querySelector('.share') || art.querySelector('.byline');
    if (!src || !anchor) return;
    const fig = document.createElement('figure');
    const im = document.createElement('img');
    im.src = src;
    im.alt = document.querySelector('meta[property="og:title"]')?.content || '';
    im.onerror = () => { fig.hidden = true; };
    fig.appendChild(im);
    anchor.after(fig);
  })();
  // Extract the canonical 10-digit YYMMDDHHMM story ID from either:
  //   /news/YYMMDDHHMM.html, /news/YYYY/MM/YYMMDDHHMM.html, or /news/YYYY/MM/DDHHMM.html
  function storyIdFromPath(pathname) {
    let m = pathname.match(/(\d{10})(?:\.html)?\/?$/);
    if (m) return m[1];
    m = pathname.match(/\/news\/(\d{4})\/(\d{1,2})\/(\d{6})(?:\.html)?\/?$/);
    if (m) return m[1].slice(2) + m[2].padStart(2, '0') + m[3];
    return '';
  }

    /* ----- Story view counter (byline) ----- */
  (async () => {
    const id = storyIdFromPath(location.pathname);
    const byline = document.querySelector('article.story .byline');
    if (!id || !byline || location.hostname === 'localhost') return;
    const API = 'https://views.theattn.com';
    const key = 'viewed:' + id;
    let seen = false;
    try { seen = !!localStorage.getItem(key); } catch {}
    try {
      const r = await fetch(`${API}/?id=${id}`, { method: seen ? 'GET' : 'POST' });
      const { views } = await r.json();
      try { localStorage.setItem(key, '1'); } catch {}
      const s = document.createElement('span');
      s.textContent = ` · ${views.toLocaleString('en-GB')} ${views === 1 ? 'view' : 'views'}`;
      byline.append(s);
    } catch {}
  })();
  /* ----- Story page: reading time & top progress bar ----- */
  const story = document.querySelector('article.story');
  if (story) {
    const bodyEl = story.querySelector('.story-body');
    const bylineNode = story.querySelector('.byline');
    if (bodyEl && bylineNode) {
      const words = (bodyEl.textContent || '').trim().split(/\s+/).filter(Boolean).length;
      if (words >= 80) {
        const mins = Math.max(1, Math.round(words / 220));
        const rt = document.createElement('span');
        rt.textContent = ` · ${mins} min read`;
        bylineNode.append(rt);
      }
      const prog = document.createElement('div');
      prog.className = 'read-progress';
      prog.setAttribute('aria-hidden', 'true');
      document.body.appendChild(prog);
      const updateProg = () => {
        const rect = bodyEl.getBoundingClientRect();
        const total = Math.max(1, bodyEl.offsetHeight - window.innerHeight * 0.5);
        const done = Math.min(total, Math.max(0, -rect.top + window.innerHeight * 0.15));
        prog.style.width = `${(done / total) * 100}%`;
      };
      window.addEventListener('scroll', updateProg, { passive: true });
      window.addEventListener('resize', updateProg, { passive: true });
      updateProg();
    }
  }

  /* ----- More stories (end of story pages) ----- */
  if (story) (async () => {
    const here = storyIdFromPath(location.pathname);
    const pageTopics = (document.querySelector('meta[name="topic"]')?.content || '')
      .toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
    let all;
    try { all = await loadManifest(); } catch { return; }
    const others = all.filter(s => s.id !== here);
    const same = others.filter(s => topicsOf(s).some(t => pageTopics.includes(t.toLowerCase())));
    const picks = [...same, ...others.filter(s => !same.includes(s))].slice(0, 6);
    if (!picks.length) return;
    const sec = document.createElement('section');
    sec.className = 'more-stories notranslate';
    sec.setAttribute('translate', 'no');
    sec.innerHTML = `<h2 class="block-title">More stories</h2><div class="mini-grid">${picks.map(s =>
      `<article class="mini${s.image ? '' : ' no-img'}"><a href="${esc(s.url)}">${s.image ? `<img src="${esc(s.image)}" alt="${esc(s.title)}" loading="lazy">` : ''}
        <div>${pills(s)}<h3>${esc(s.title)}</h3><time datetime="${esc(s.date)}">${ago(s.date)}</time></div></a></article>`).join('')}</div>`;
    const anchor = document.querySelector('.ad-slot--end') || story;
    anchor.after(sec);
  })();

  /* ----- Story page: optional manual AdSense units ----- */
  if (story) {
    const body = story.querySelector('.story-body');
    if (body) {
      const paras = body.querySelectorAll('p');
      if (paras.length >= 4) {
        const midAd = createAdSlot('articleMid', { className: 'ad-slot--article', layout: 'in-article' });
        if (midAd) {
          paras[2].after(midAd);
          pushAd(midAd);
        }
      }
    }
    const endAd = createAdSlot('articleEnd', { className: 'ad-slot--article ad-slot--end' });
    if (endAd) {
      story.after(endAd);
      pushAd(endAd);
    }
  }

  /* ----- Front page / topic page ----- */
  const front = document.getElementById('front');
  if (!front) return;

  const BREAKING_TTL = 24 * 3600 * 1000;
  const isBreaking = s => {
    if (!s.breaking) return false;
    const ts = new Date(s.date).getTime();
    return Number.isFinite(ts) && (Date.now() - ts) < BREAKING_TTL;
  };
  const meta = s => `<div class="meta">${isBreaking(s)
    ? '<span class="tag-breaking">Breaking</span>'
    : pills(s)}<time datetime="${esc(s.date)}">${ago(s.date)}</time></div>`;
  const img = s => s.image ? `<img src="${esc(s.image)}" alt="${esc(s.title)}" loading="lazy">` : '';

  const lead = s => `<article class="lead"><a href="${esc(s.url)}">${s.image ? img(s).replace('loading="lazy"', 'fetchpriority="high"') : ''}
    ${meta(s)}<h2>${esc(s.title)}</h2><p>${esc(s.summary)}</p></a></article>`;
  const item = s => `<article class="item${s.image ? '' : ' no-img'}"><a href="${esc(s.url)}">
    <div>${meta(s)}<h3>${esc(s.title)}</h3></div>${img(s)}</a></article>`;
  const card = s => `<article class="card${s.image ? '' : ' no-img'}"><a href="${esc(s.url)}">${img(s)}
    <div class="text">${meta(s)}<h3>${esc(s.title)}</h3><p>${esc(s.summary)}</p></div></a></article>`;
  const match = (s, t) => t === 'breaking' ? isBreaking(s) : topicsOf(s).some(x => x.toLowerCase() === t);

  // Ranks recent stories by views. Checks only the newest `pool` stories (and optionally the last `days` days).
  // Caches individual story view counts and ranked results for 10 minutes per browser session,
  // and caps concurrent requests so page loads don't burst 40–60 simultaneous fetches.
  const VIEW_CACHE_KEY = 'views-cache:v1';
  const VIEW_TTL = 6e5;
  const readViewCache = () => {
    try {
      const raw = JSON.parse(sessionStorage.getItem(VIEW_CACHE_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch { return {}; }
  };
  const writeViewCache = cache => {
    try { sessionStorage.setItem(VIEW_CACHE_KEY, JSON.stringify(cache)); } catch {}
  };
  const fetchWithConcurrency = async (items, worker, max = 6) => {
    const out = new Array(items.length);
    let idx = 0;
    const run = async () => {
      while (idx < items.length) {
        const i = idx++;
        out[i] = await worker(items[i]);
      }
    };
    await Promise.all(Array.from({ length: Math.min(max, items.length) }, run));
    return out;
  };
  const mostViewed = async (all, limit = 8, pool = 40, days = 0) => {
    let cands = all.slice(0, pool);
    if (days) cands = cands.filter(s => Date.now() - new Date(s.date) < days * 864e5);
    const ck = `top:${limit}:${pool}:${days}`;
    try {
      const c = JSON.parse(sessionStorage.getItem(ck) || 'null');
      if (c && Date.now() - c.t < VIEW_TTL) return c.ids.map(id => all.find(s => s.id === id)).filter(Boolean);
    } catch {}
    const cache = readViewCache();
    const now = Date.now();
    let dirty = false;
    const withViews = await fetchWithConcurrency(cands, async s => {
      const hit = cache[s.id];
      if (hit && now - hit.t < VIEW_TTL) return { s, v: hit.v };
      try {
        const r = await fetch(`https://views.theattn.com/?id=${s.id}`);
        const v = (await r.json()).views || 0;
        cache[s.id] = { v, t: Date.now() };
        dirty = true;
        return { s, v };
      } catch { return { s, v: hit ? hit.v : 0 }; }
    }, 6);
    if (dirty) writeViewCache(cache);
    const top = withViews.sort((a, b) => b.v - a.v).slice(0, limit).map(x => x.s);
    try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), ids: top.map(s => s.id) })); } catch {}
    return top;
  };

  (async () => {
    let all;
    try {
      all = await loadManifest();
    } catch {
      front.innerHTML = '<p class="empty">Stories could not be loaded. Refresh the page to try again.</p>';
      return;
    }

    /* Topic page */
    if (activeTopic) {
      const list = activeTopic === 'popular'
        ? await mostViewed(all, 24, 60)
        : all.filter(s => match(s, activeTopic));
      const name = activeTopic.charAt(0).toUpperCase() + activeTopic.slice(1);
      document.title = `${name} | TheAttn`;
      if (!list.length) {
        front.innerHTML = `<section class="block"><h1 class="block-title">${esc(name)}</h1><p class="empty">No stories here yet. Check back soon.</p></section>`;
        return;
      }
      let n = 12;
      const draw = () => {
        front.innerHTML = `<section class="block"><h1 class="block-title">${esc(name)}</h1>
          <div class="grid">${list.slice(0, n).map(card).join('')}</div>
          ${n < list.length ? '<button class="more-btn" type="button">Show more stories</button>' : ''}</section>`;
        const block = front.querySelector('.block');
        const tAd = createAdSlot('topicTop');
        if (block && tAd) {
          block.querySelector('.block-title')?.after(tAd);
          pushAd(tAd);
        }
        front.querySelector('.more-btn')?.addEventListener('click', () => { n += 12; draw(); });
        autoTranslateSubdomain(true);
      };
      draw();
      return;
    }

    /* Home page */
    if (!all.length) {
      front.innerHTML = '<p class="empty">No stories published yet. Check back soon.</p>';
      return;
    }
    const brk = all.find(isBreaking);
    const [first, ...rest] = all;
    const shown = new Set();
    const mark = list => list.forEach(s => shown.add(s.id));
    const sideItems = rest.slice(0, 4);
    mark([first, ...sideItems]);

    let html = '';
    if (brk) html += `<div class="breaking"><a href="${esc(brk.url)}"><span class="tag-breaking">Breaking</span><span>${esc(brk.title)}</span></a></div>`;
    html += `<section class="top-grid">${lead(first)}<div class="side">${sideItems.map(item).join('')}</div></section>`;

    const latest = all.filter(s => !shown.has(s.id)).slice(0, 8);
    mark(latest);
    if (latest.length) {
      const gridCls = latest.length === 2 ? 'grid grid--2' : latest.length === 3 ? 'grid grid--3' : 'grid';
      html += `<section class="block"><h2 class="block-title">Latest</h2><div class="${gridCls}">${latest.map(card).join('')}</div></section>`;
    }

    // Most viewed: empty and hidden until view counts arrive
    html += `<section class="block" id="popular-block" hidden><h2 class="block-title"><a href="/topic.html?t=popular">Most viewed</a>
      <a class="more" href="/topic.html?t=popular">More Popular</a></h2><div class="grid"></div></section>`;

    // Topic blocks: avoid duplicating already-displayed stories and hide sparse single-card rows
    TOPICS.filter(t => t !== 'Breaking' && t !== 'Popular').forEach(t => {
      const k = t.toLowerCase();
      const fresh = all.filter(s => !shown.has(s.id) && match(s, k)).slice(0, 4);
      if (fresh.length < 2) return;
      mark(fresh);
      const gridCls = fresh.length === 2 ? 'grid grid--2' : fresh.length === 3 ? 'grid grid--3' : 'grid';
      html += `<section class="block"><h2 class="block-title"><a href="/topic.html?t=${k}">${t}</a>
        <a class="more" href="/topic.html?t=${k}">More ${t}</a></h2><div class="${gridCls}">${fresh.map(card).join('')}</div></section>`;
    });
   
    front.innerHTML = html;
    autoTranslateSubdomain(true);

    // Optional manual AdSense display units on homepage (active once slot IDs are set in ADS_CONFIG)
    const topGrid = front.querySelector('.top-grid');
    if (topGrid) {
      const homeTopAd = createAdSlot('homeTop');
      if (homeTopAd) {
        topGrid.after(homeTopAd);
        pushAd(homeTopAd);
      }
    }
    const topicBlocks = front.querySelectorAll('section.block:not(#popular-block)');
    if (topicBlocks.length >= 3) {
      const homeMidAd = createAdSlot('homeMid');
      if (homeMidAd) {
        topicBlocks[2].after(homeMidAd);
        pushAd(homeMidAd);
      }
    }

    // Fill Most viewed after initial paint so view requests don't compete with above-the-fold media
    const loadPopular = () => mostViewed(all, 4, 40, 14).then(list => {
      const blk = document.getElementById('popular-block');
      if (!blk || !list.length) return;
      blk.querySelector('.grid').innerHTML = list.map(card).join('');
      blk.hidden = false;
      autoTranslateSubdomain(true);
    });
    if ('requestIdleCallback' in window) requestIdleCallback(loadPopular, { timeout: 1500 });
    else setTimeout(loadPopular, 250);
  })();

  /* ----- First-visit cookie notice ----- */
  (() => {
    const KEY = 'theattn-cookie-notice';
    try { if (localStorage.getItem(KEY) === '1') return; } catch {}
    const box = document.createElement('div');
    box.className = 'cookie-notice notranslate';
    box.setAttribute('translate', 'no');
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Cookie notice');
    box.innerHTML = `<p>This site uses cookies for language preferences, translation, and ads. <a href="/disclaimer.html">Learn more</a></p>
      <button type="button" class="cookie-notice-btn">Got it</button>`;
    box.querySelector('.cookie-notice-btn').addEventListener('click', () => {
      try { localStorage.setItem(KEY, '1'); } catch {}
      box.remove();
    });
    document.body.appendChild(box);
  })();
})();
