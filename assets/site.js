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
  // Load Space Grotesk once, on every page that uses this script
  if (!document.querySelector('link[data-fonts]')) {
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
    wrap.className = `ad-slot${opts.className ? ' ' + opts.className : ''}`;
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
  // Nav + home sections, in this order. Add or remove topics here.
  const TOPICS = ['Popular','World','Science','Health','Technology','Space','Travel','History','Entertainment','Sports','Automobile','Lifestyle'];
  const params = new URLSearchParams(location.search);
  const activeTopic = (params.get('t') || '').toLowerCase();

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

  /* ----- Header ----- */
const hdr = document.getElementById('site-header');
if (hdr) hdr.innerHTML = `
  <div class="datebar"><div class="wrap">
  <span class="datebar-date">${new Date().toLocaleDateString('en-GB',
    {weekday:'long', day:'numeric', month:'long', year:'numeric'})}</span>
</div></div>
  <header class="masthead"><div class="wrap">
    <a class="logo" href="/" aria-label="TheAttn home"><img src="/assets/logo.png" alt="TheAttn" height="34"></a>
    <nav class="topics" aria-label="Topics">${TOPICS.map(t => {
      const k = t.toLowerCase();
      return `<a href="/topic.html?t=${k}" class="${k === 'breaking' ? 'is-breaking ' : ''}${k === activeTopic ? 'is-active' : ''}">${t}</a>`;
    }).join('')}</nav>
  </div></header>`;
hdr?.querySelector('.topics a.is-active')?.scrollIntoView({inline:'center', block:'nearest'});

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
      <p>&copy; ${new Date().getFullYear()} theattn: All rights reserved. &middot; <a href="/disclaimer.html">Disclaimer</a></p>
    </div></footer>`;
  /* ----- Site-wide visit counter (footer) ----- */
  (async () => {
    const p = document.querySelector('.site-footer p');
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
        prompt('Copy this link:', pageUrl);
      }
      setTimeout(() => { icon.className = 'fa-solid fa-link'; }, 2000);
    });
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
  /* ----- More stories (end of story pages) ----- */
  const story = document.querySelector('article.story');
  if (story) (async () => {
    const here = storyIdFromPath(location.pathname);
    const pageTopics = (document.querySelector('meta[name="topic"]')?.content || '')
      .toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
    let all;
    try { all = await (await fetch('/news/manifest.json')).json(); } catch { return; }
    all.sort((a, b) => new Date(b.date) - new Date(a.date));
    const others = all.filter(s => s.id !== here);
    const same = others.filter(s => topicsOf(s).some(t => pageTopics.includes(t.toLowerCase())));
    const picks = [...same, ...others.filter(s => !same.includes(s))].slice(0, 6);
    if (!picks.length) return;
    const sec = document.createElement('section');
    sec.className = 'more-stories';
    sec.innerHTML = `<h2 class="block-title">More stories</h2><div class="mini-grid">${picks.map(s =>
      `<article class="mini${s.image ? '' : ' no-img'}"><a href="${esc(s.url)}">${s.image ? `<img src="${esc(s.image)}" alt="" loading="lazy">` : ''}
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

  const meta = s => `<div class="meta">${s.breaking
    ? '<span class="tag-breaking">Breaking</span>'
    : pills(s)}<time datetime="${esc(s.date)}">${ago(s.date)}</time></div>`;
  const img = s => s.image ? `<img src="${esc(s.image)}" alt="" loading="lazy">` : '';

  const lead = s => `<article class="lead"><a href="${esc(s.url)}">${s.image ? img(s).replace('loading="lazy"', 'fetchpriority="high"') : ''}
    ${meta(s)}<h2>${esc(s.title)}</h2><p>${esc(s.summary)}</p></a></article>`;
  const item = s => `<article class="item${s.image ? '' : ' no-img'}"><a href="${esc(s.url)}">
    <div>${meta(s)}<h3>${esc(s.title)}</h3></div>${img(s)}</a></article>`;
  const card = s => `<article class="card${s.image ? '' : ' no-img'}"><a href="${esc(s.url)}">${img(s)}
    <div class="text">${meta(s)}<h3>${esc(s.title)}</h3><p>${esc(s.summary)}</p></div></a></article>`;
  const match = (s, t) => t === 'breaking' ? s.breaking : topicsOf(s).some(x => x.toLowerCase() === t);

  // Ranks recent stories by views. Checks only the newest `pool` stories (and optionally the last `days` days).
  // Results are cached for 10 minutes per browser session.
  const mostViewed = async (all, limit = 8, pool = 40, days = 0) => {
    let cands = all.slice(0, pool);
    if (days) cands = cands.filter(s => Date.now() - new Date(s.date) < days * 864e5);
    const ck = `top:${limit}:${pool}:${days}`;
    try {
      const c = JSON.parse(sessionStorage.getItem(ck) || 'null');
      if (c && Date.now() - c.t < 6e5) return c.ids.map(id => all.find(s => s.id === id)).filter(Boolean);
    } catch {}
    const withViews = await Promise.all(cands.map(async s => {
      try {
        const r = await fetch(`https://views.theattn.com/?id=${s.id}`);
        return { s, v: (await r.json()).views || 0 };
      } catch { return { s, v: 0 }; }
    }));
    const top = withViews.sort((a, b) => b.v - a.v).slice(0, limit).map(x => x.s);
    try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), ids: top.map(s => s.id) })); } catch {}
    return top;
  };

  (async () => {
    let all;
    try {
      all = await (await fetch('/news/manifest.json')).json();
    } catch {
      front.innerHTML = '<p class="empty">Stories could not be loaded. Refresh the page to try again.</p>';
      return;
    }
    all.sort((a, b) => new Date(b.date) - new Date(a.date));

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
      };
      draw();
      return;
    }

    /* Home page */
    if (!all.length) {
      front.innerHTML = '<p class="empty">No stories published yet. Check back soon.</p>';
      return;
    }
    const brk = all.find(s => s.breaking);
    const [first, ...rest] = all;
    let html = '';
    if (brk) html += `<div class="breaking"><a href="${esc(brk.url)}"><span class="tag-breaking">Breaking</span><span>${esc(brk.title)}</span></a></div>`;
    html += `<section class="top-grid">${lead(first)}<div class="side">${rest.slice(0, 4).map(item).join('')}</div></section>`;
    const latest = rest.slice(4, 12);
    if (latest.length) html += `<section class="block"><h2 class="block-title">Latest</h2><div class="grid">${latest.map(card).join('')}</div></section>`;
    // Most viewed: empty and hidden until view counts arrive
    html += `<section class="block" id="popular-block" hidden><h2 class="block-title"><a href="/topic.html?t=popular">Most viewed</a>
      <a class="more" href="/topic.html?t=popular">More Popular</a></h2><div class="grid"></div></section>`;
    TOPICS.filter(t => t !== 'Breaking' && t !== 'Popular').forEach(t => {
      const k = t.toLowerCase();
      const list = all.filter(s => match(s, k)).slice(0, 4);
      if (list.length) html += `<section class="block"><h2 class="block-title"><a href="/topic.html?t=${k}">${t}</a>
        <a class="more" href="/topic.html?t=${k}">More ${t}</a></h2><div class="grid">${list.map(card).join('')}</div></section>`;
    });
   
    front.innerHTML = html;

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

    // Fill Most viewed (last 14 days; change 14 to 7, 30, or 0 for all-time)
    mostViewed(all, 4, 40, 14).then(list => {
      const blk = document.getElementById('popular-block');
      if (!blk || !list.length) return;
      blk.querySelector('.grid').innerHTML = list.map(card).join('');
      blk.hidden = false;
    });

    /* Particle News widget in the top-right column */
   const side = front.querySelector('.top-grid .side');
    if (side) {
      const slot = document.createElement('div');
      slot.className = 'particle-slot';
      const feed = document.createElement('particle-news-feed');
      const a = document.createElement('a');
      a.href = 'https://particle.news/feed/07xjw';
      a.textContent = 'Learn all about Front Page Highlights at Particle News';
      feed.append(a);
      slot.append(feed);
      side.append(slot);               // attach first, then load the script
      const s = document.createElement('script');
      s.src = 'https://particle.news/feed/embed/07xjw/v1/count=1/widget.js';
      feed.prepend(s);                 // script sits before the link, as in the original embed
    }
  })();
})();
