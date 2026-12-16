// Serveur statique minimal pour tester l'application : node tools/serve.mjs [port] [hôte]
// Par défaut, il n'écoute que sur cette machine (127.0.0.1). Pour tester depuis un téléphone du réseau local :
// node tools/serve.mjs 8080 0.0.0.0
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.argv[2] ?? 8080);
const HOST = process.argv[3] ?? '127.0.0.1';
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

createServer(async (req, res) => {
  try {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    const file = join(ROOT, path || 'index.html');
    // Refuse ce qui sort du dossier et les fichiers ou dossiers cachés (.git, .vscode…).
    if (!file.startsWith(ROOT) || path.split(/[/\\]/).some((part) => part.startsWith('.'))) return res.writeHead(403).end();
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }).end(body);
  } catch (err) {
    res.writeHead(err instanceof URIError ? 400 : 404).end(err instanceof URIError ? 'Requête invalide' : 'Introuvable');
  }
}).listen(PORT, HOST, () => console.log(`GameScoring : http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`));
