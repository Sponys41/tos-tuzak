import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), TUR = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
export const sunucu = http.createServer(async (i, y) => {
  const yol = decodeURIComponent(new URL(i.url, 'http://x').pathname), tam = path.join(KOK, yol.startsWith('/uzanti/') ? yol : path.join('demo', yol === '/' ? 'index.html' : yol));
  try { if (!tam.startsWith(KOK + path.sep)) throw 0; const b = await readFile(tam); y.writeHead(200, { 'content-type': TUR[path.extname(tam)] ?? 'text/plain; charset=utf-8' }); y.end(b); } catch { y.writeHead(404); y.end('Bulunamadı'); }
});
if (process.argv[1] === fileURLToPath(import.meta.url)) sunucu.listen(4180, '127.0.0.1', () => console.log('Demo: http://localhost:4180'));
