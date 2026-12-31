// Captures Rift Desktop's real interface (../rift/desktop/dist, built with `npm run build` there)
// with made-up data:  node capture.mjs [outDir] [view …]
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const HERE = dirname(fileURLToPath(import.meta.url));
const DESKTOP = process.env.RIFT_DESKTOP ?? join(HERE, '../../../rift/desktop');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const version = JSON.parse(readFileSync(join(DESKTOP, 'package.json'), 'utf8')).version;
const out = process.argv[2] ?? join(HERE, 'out');
const views = process.argv.length > 3 ? process.argv.slice(3) : ['dashboard', 'actions', 'setup'];

const frame = (view) => `<!doctype html><style>
  body{margin:0;width:1200px;height:738px;overflow:hidden;background:radial-gradient(500px 300px at 18% 0,#ab9cf2,transparent),radial-gradient(500px 420px at 100% 100%,#bf76cc,transparent),linear-gradient(120deg,#6b66b8,#4d4590)}
  .w{position:absolute;left:60px;top:54px;width:1080px;height:618px;border-radius:12px;overflow:hidden;box-shadow:0 0 0 1px #0008,0 24px 60px #000a,0 0 0 1.5px #fff3 inset}
  iframe{border:0;width:100%;height:100%;display:block}
  i{position:absolute;top:19px;width:12px;height:12px;border-radius:50%}
</style><div class=w><iframe src="/app/index.html?view=${view}"></iframe><i style="left:19px;background:#ff5f57"></i><i style="left:39px;background:#febc2e"></i><i style="left:59px;background:#28c840"></i></div>`;

const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const send = (body, ext) => (res.writeHead(200, { 'content-type': `${types[ext]}; charset=utf-8` }), res.end(body));
  if (url.pathname === '/') return send(frame(url.searchParams.get('view')), 'html');
  if (url.pathname === '/app/mock.js') return send(readFileSync(join(HERE, 'mock.js')), 'js');
  const name = basename(url.pathname);
  if (!['index.html', 'app.js', 'style.css'].includes(name)) return res.writeHead(404).end();
  let body = readFileSync(join(DESKTOP, 'dist/renderer', name), 'utf8');
  if (name === 'index.html') body = body.replace('<script src="app.js">', `<script src="mock.js" data-version="${version}"></script><script src="app.js">`);
  send(body, name.split('.').pop());
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));

await Promise.all(views.map(async (view) => {
  const profile = mkdtempSync(join(tmpdir(), 'rift-shot-'));
  try {
    await promisify(execFile)(CHROME, ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--window-size=1200,738', '--force-device-scale-factor=1.5', '--virtual-time-budget=4000', `--screenshot=${join(out, `desktop-${view}.png`)}`, `http://127.0.0.1:${server.address().port}/?view=${view}`], { timeout: 40_000 });
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}));
server.close();
