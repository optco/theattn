theattn 📰

News That Matters – A lightweight, static news portal built for speed and clarity.

https://img.shields.io/badge/Website-theattn.com-blue
https://img.shields.io/badge/License-MIT-green

📖 Overview

theattn is a static website generator and content hub for theattn.com. The project focuses on delivering curated news articles and topic‑specific pages (e.g., Halal food, finance, and special reports) with minimal overhead. It leverages plain HTML, CSS, and JavaScript, making it easy to host on any static hosting provider, with first‑class support for Cloudflare Pages/Workers.

✨ Features

· Static Site Architecture – No server‑side runtime required; deploy anywhere.
· Topic‑Based Pages – Dedicated sections for niche content (e.g., halal.html, chromia.html, faisal.html).
· Automated Build Pipeline – Uses build-manifest.mjs to generate a manifest of pages for quick navigation.
· Cloudflare‑Ready – Includes wrangler.jsonc for seamless deployment on Cloudflare Workers.
· Responsive Design – Styled with modern CSS (home.css, style.css) for desktop and mobile.
· Ad‑Supported – Integrated ads.txt for Google AdSense monetization.
· Extensible – Modular folder structure (agent/, news/, src/) allows easy addition of new content or automation scripts.

🛠️ Tech Stack

Layer Technology
Frontend HTML5, CSS3, vanilla JavaScript
Build Node.js (build-manifest.mjs)
Hosting Cloudflare Pages / Workers
Monetization Google AdSense (ads.txt)
Version Control Git & GitHub

🚀 Getting Started

Prerequisites

· A modern web browser
· Node.js (v18 or later) – only required for the build script
· (Optional) Wrangler CLI – for Cloudflare deployment

Local Development

1. Clone the repository
   ```bash
   git clone https://github.com/optco/theattn.git
   cd theattn
   ```
2. Serve the site locally
   Since the project is fully static, you can use any simple HTTP server:
   ```bash
   # Using Python
   python3 -m http.server 8080
   # or using Node.js (http-server)
   npx http-server
   ```
   Then open http://localhost:8080 in your browser.
3. (Optional) Rebuild the manifest
   If you modify the page structure, regenerate the navigation manifest:
   ```bash
   node build-manifest.mjs
   ```

Deployment

Cloudflare Pages (Recommended)

1. Push your changes to the main branch.
2. In the Cloudflare dashboard, create a new Pages project and connect the repository.
3. Set the Build command to node build-manifest.mjs (or leave blank if not needed).
4. Set the Build output directory to / (root).
5. Deploy – Cloudflare will handle the rest.

Other Static Hosts

Upload the entire repository (excluding .git and node_modules) to any static host (Netlify, Vercel, GitHub Pages, etc.). No server configuration is required.

📂 Project Structure

```
theattn/
├── .github/workflows/       # CI/CD workflows (GitHub Actions)
├── agent/                   # Automation or bot-related files
├── assets/                  # Images, fonts, static assets
├── build/                   # Build artifacts or intermediate files
├── fav/                     # Favicon assets
├── halal/                   # Halal-related content
├── news/                    # News feed / manifest
├── src/                     # Source CSS/JS (legacy)
├── theattn/                 # Core site files
├── build-manifest.mjs       # Generates navigation manifest
├── CNAME                    # Custom domain configuration
├── index.html               # Homepage
├── halal.html               # Halal food section
├── chromia.html             # Special report page
├── faisal.html              # Contributor or feature page
├── invoice.html             # Invoice template (possibly for ads)
├── ads.txt                  # AdSense verification
├── wrangler.jsonc           # Cloudflare Workers config
└── README.md                # This file
```

🤝 Contributing

Contributions are welcome! If you have a suggestion for a new topic page or an improvement to the build process:

1. Fork the repository.
2. Create a feature branch (git checkout -b feature/amazing-idea).
3. Commit your changes (git commit -m 'Add amazing idea').
4. Push to the branch (git push origin feature/amazing-idea).
5. Open a Pull Request.

Please ensure your code follows the existing style and that the site remains fully static.

📄 License

This project is licensed under the MIT License – see the LICENSE file for details. (If no license file exists, consider adding one.)

📬 Contact

· Website: https://theattn.com
· Repository: https://github.com/optco/theattn

---

theattn – News That Matters.
