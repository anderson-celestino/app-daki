import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
  ['catalog.js', 'text/javascript; charset=utf-8'],
  ['style.css', 'text/css; charset=utf-8'],
  ['sw.js', 'text/javascript; charset=utf-8'],
  ['manifest.webmanifest', 'application/manifest+json'],
  ['icon-192.png', 'image/png'],
  ['icon-512.png', 'image/png'],
]);

const port = Number(process.env.PORT || 4173);
createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  const photo = /^images\/[a-z]+\.webp$/.test(file);
  const type = photo ? 'image/webp' : types.get(file);
  if (!type) {
    response.writeHead(404).end('Página não encontrada');
    return;
  }
  try {
    const body = await readFile(new URL(`./dist/${file}`, import.meta.url));
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(body);
  } catch (error) {
    if (photo && error.code === 'ENOENT') {
      response.writeHead(404).end('Imagem não encontrada');
      return;
    }
    console.error(error.message);
    response.writeHead(500).end('Arquivo indisponível');
  }
}).listen(port, '127.0.0.1', () => console.log(`Dakí em http://127.0.0.1:${port}`));
