// Scans /news recursively for story files named:
//   - news/YYMMDDHHMM.html
//   - news/YYYY/MM/YYMMDDHHMM.html
//   - news/YYYY/MM/DDHHMM.html   (1- or 2-digit month supported; ID reconstructed as YYMMDDHHMM)
// Writes news/manifest.json and news/feed.xml.
// Filenames are treated as South Africa time (SAST, +02:00). Change TZ if that ever changes.
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'news';
const TZ = '+02:00';
const SITE = 'https://theattn.com';

const decode = s => s
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const get = (html, re) => decode((html.match(re) || [])[1]?.trim() || '');

function walkHtml(root, current = root) {
  const out = [];
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const full = path.join(current, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'img') continue;
      out.push(...walkHtml(root, full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(path.relative(root, full).replaceAll('\\', '/'));
    }
  }
  return out;
}

function storyIdFromRelPath(rel) {
  let m = rel.match(/(?:^|\/)(\d{10})\.html$/);
  if (m) return m[1];
  m = rel.match(/^(\d{4})\/(\d{1,2})\/(\d{6})\.html$/);
  if (m) return m[1].slice(2) + m[2].padStart(2, '0') + m[3];
  return null;
}

const stories = walkHtml(DIR)
  .map(rel => ({ rel, id: storyIdFromRelPath(rel) }))
  .filter(x => x.id !== null)
  .sort((a, b) => b.id.localeCompare(a.id))
  .map(({ rel, id }) => {
    const h = fs.readFileSync(`${DIR}/${rel}`, 'utf8');
    return {
      id,
      url: `/news/${rel}`,
      title: get(h, /<title>(.*?)(?:\s*\|[^|]*)?<\/title>/s),
      summary: get(h, /<meta name="description" content="(.*?)"/s),
      image: get(h, /<meta property="og:image" content="(.*?)"/s),
      topics: get(h, /<meta name="topic" content="(.*?)"/s).split(',').map(s => s.trim()).filter(Boolean),
      breaking: get(h, /<meta name="breaking" content="(.*?)"/s) === 'true',
      date: `20${id.slice(0,2)}-${id.slice(2,4)}-${id.slice(4,6)}T${id.slice(6,8)}:${id.slice(8,10)}:00${TZ}`
    };
  });

fs.writeFileSync(`${DIR}/manifest.json`, JSON.stringify(stories, null, 2));
console.log(`manifest.json written with ${stories.length} stories`);

// ---- RSS feed ----
const x = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;')
  .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const mime = u => /\.png/i.test(u) ? 'image/png'
  : /\.webp/i.test(u) ? 'image/webp'
  : /\.svg/i.test(u) ? 'image/svg+xml' : 'image/jpeg';

const items = stories.slice(0, 30).map(s => `
    <item>
      <title>${x(s.title)}</title>
      <link>${SITE}${s.url}</link>
      <guid isPermaLink="true">${SITE}${s.url}</guid>
      <pubDate>${new Date(s.date).toUTCString()}</pubDate>
      <description>${x(s.summary)}</description>
      ${s.topics.map(t => `<category>${x(t)}</category>`).join('')}
      ${s.image ? `<enclosure url="${x(s.image)}" type="${mime(s.image)}" length="0"/>` : ''}
    </item>`).join('');

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TheAttn</title>
    <link>${SITE}/</link>
    <description>Science, space and technology news from TheAttn.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}/news/feed.xml" rel="self" type="application/rss+xml"/>${items}
  </channel>
</rss>`;

fs.writeFileSync(`${DIR}/feed.xml`, feed);
console.log('feed.xml written');

// ---- Sitemap ----
const sitemapUrls = [
  { loc: `${SITE}/`, lastmod: stories[0]?.date.slice(0, 10) || '' },
  { loc: `${SITE}/topic.html`, lastmod: stories[0]?.date.slice(0, 10) || '' },
  { loc: `${SITE}/disclaimer.html`, lastmod: '' },
  ...stories.map(s => ({ loc: `${SITE}${s.url}`, lastmod: s.date.slice(0, 10) }))
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url><loc>${x(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
fs.writeFileSync('sitemap.xml', sitemap);
console.log(`sitemap.xml written with ${sitemapUrls.length} URLs`);
