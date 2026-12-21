import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/build-manifest.mjs',
  '/month_folders.py',
  '/wrangler.jsonc',
  '/metadata.json',
  '/.env',
  '/.env.example'
]);

app.disable('x-powered-by');

app.use((req, res, next) => {
  const reqPath = req.path;
  if (BLOCKED_FILES.has(reqPath) || reqPath.startsWith('/theattn/')) {
    return res.status(404).send('Not found');
  }
  next();
});

app.use(express.static(__dirname, {
  dotfiles: 'ignore',
  index: 'index.html',
  extensions: ['html']
}));

app.use((req, res) => {
  if (req.path === '/' || !path.extname(req.path)) {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  return res.status(404).send('Not found');
});

app.listen(PORT, HOST, () => {
  console.log(`TheAttn server running at http://${HOST}:${PORT}`);
});
