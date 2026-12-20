# TheAttn

[![Website](https://img.shields.io/badge/Website-theattn.com-blue)](https://theattn.com)
[![GitHub Pages](https://img.shields.io/badge/Hosted-GitHub%20Pages-blue)](https://optco.github.io/theattn/)
[![News](https://img.shields.io/badge/Content-News%20Portal-red)](https://theattn.com)

**TheAttn** is a lightweight, responsive news portal covering world affairs, science, technology, travel, history, entertainment, sports, automobiles, and lifestyle.

## Live Site

- Website: https://theattn.com
- GitHub Pages: https://optco.github.io/theattn/
- RSS feed: https://theattn.com/news/feed.xml

## Features

- Responsive news homepage and topic pages
- Timestamp-based static story URLs
- Breaking-news and topic filtering
- Automatically generated news manifest
- RSS feed
- Social sharing controls
- Related-story recommendations
- Page and story visit counters
- Google AdSense and Particle News integrations
- No framework or build dependency required

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Node.js build script
- GitHub Pages
- Cloudflare Workers configuration
- Google Fonts and Font Awesome

## Project Structure

```text
theattn/
├── assets/
│   ├── logo.png
│   ├── site.css
│   └── site.js
├── news/
│   ├── img/
│   ├── feed.xml
│   ├── manifest.json
│   └── YYMMDDHHMM.html
├── fav/
├── build/
├── index.html
├── topic.html
├── build-manifest.mjs
├── wrangler.jsonc
├── CNAME
├── ads.txt
└── README.md
```

## Local Development

Clone the repository:

```bash
git clone https://github.com/optco/theattn.git
cd theattn
```

Serve it through any static HTTP server:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` in your browser.

## Adding a Story

Create a file in `news/` using this naming format:

```text
YYMMDDHHMM.html
```

For example:

```text
2612061714.html
```

The identifier represents:

```text
Year Month Day Hour Minute
```

Each story should include the expected title and metadata:

```html
<title>Story title</title>

<meta name="description" content="Story summary">

<meta property="og:image" content="https://example.com/image.jpg">

<meta name="topic" content="World, Technology">

<meta name="breaking" content="false">
```

Then rebuild the manifest:

```bash
node build-manifest.mjs
```

This creates `news/manifest.json` from all files matching `^\d{10}\.html$`.

## Deployment

### GitHub Pages

The repository includes a `CNAME` file and is configured for the `theattn.com` custom domain. Push updates to the repository's default branch to publish through GitHub Pages.

### Cloudflare

`wrangler.jsonc` defines the static assets directory and Cloudflare Worker configuration:

```bash
npx wrangler deploy
```

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Add or update static content.
4. Rebuild `news/manifest.json` when publishing stories.
5. Open a pull request.

# Disclaimer, Attribution & Takedown Policy

**Last Updated:** December 2026

## 1. Independent Curation & Editorial Independence
theattn.com is an independent news aggregation and briefing platform. We curate publicly reported facts and current events, restructure them into concise summaries for readability, and direct readers to the original reporting. All views, commentary, and editorial framing belong solely to theattn.com unless explicitly quoted and attributed.

## 2. Copyright & Fair Dealing Notice
We respect the intellectual property rights of journalists, publishers, and content creators.
* **Original Summaries:** We do not reproduce full articles. All summaries are written independently based on underlying facts and publicly available information.
* **Attribution:** We make every effort to credit the original publication and author (where available) and provide a direct hyperlink to the source article.
* **Third-Party Media:** Images, trademarks, and brand logos appearing on theattn.com are either original, sourced from public-domain/licensed libraries, or provided via official press kits.

## 3. Accuracy & No Liability
News develops rapidly. While we strive to summarize reported facts accurately, theattn.com makes no guarantees regarding the completeness, timeliness, or absolute accuracy of third-party reports referenced on this site. Readers should verify critical information directly with the linked primary sources. Nothing on this site constitutes legal, financial, or professional advice.

## 4. Corrections & Takedown Requests
If you are a copyright holder, publisher, or journalist and believe that any content, quote, image, or attribution on theattn.com infringes your rights or requires correction, please contact us directly before taking formal action. We review and respond to good-faith requests promptly.

* **Email:** info @itesteye. com
* **Please include:** The exact URL on theattn.com, a description of the content in question, and proof of ownership or the requested correction/removal.

## License

No license file is currently included in this repository.