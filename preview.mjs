// README を、公開せずに本物の github.com/<user> のページへ差し込んで見る。
//   node preview.mjs <README.md>              Chrome で開く。編集したら再読み込みで反映
//   … --omisoka                               12/31 のつもりで見る (5匹全員が窓台に来る)
//   … --dark / --light                        ダーク / ライト表示で見る。付けなければ、この Mac の設定のまま
//   node preview.mjs <README.md> --shot <dir> PC / スマホ / ライト / 動きを減らす設定 の画像を保存
// 差し込みは手元のブラウザの中だけ。GitHub に送るのは、README の本文を Markdown 変換 API に渡す分のみ。
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
import madobe from './madobe/worker.js';

const args = process.argv.slice(2), shotAt = args.indexOf('--shot');
const shotDir = shotAt < 0 ? null : path.resolve(args.splice(shotAt, 2)[1] ?? 'shots');
const flag = f => { const i = args.indexOf(f); return i >= 0 && !!args.splice(i, 1); };
const omisoka = flag('--omisoka'), scheme = flag('--dark') ? 'dark' : flag('--light') ? 'light' : null;
// --omisoka のときだけ、Worker が日付を見る間、時計を大晦日の正午にする
const ask = (...a) => { const now = Date.now; if (omisoka) Date.now = () => Date.UTC(2026, 11, 31, 3); try { return madobe.fetch(...a); } finally { Date.now = now; } };
const readme = path.resolve(args[0] ?? 'README.md'), root = path.dirname(readme);
if (!fs.existsSync(readme)) { console.error(`見つかりません: ${readme}`); process.exit(1); }
// アプリのボタンなど PATH の短い環境でも、Homebrew の gh を見つける
const env = { ...process.env, PATH: [process.env.PATH, '/opt/homebrew/bin', '/usr/local/bin'].filter(Boolean).join(':') };
const gh = (a, input) => { try { return execFileSync('gh', a, { input, env, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { if (e.code !== 'ENOENT') throw e; console.error('GitHub CLI (gh) が見つかりません'); process.exit(1); } };
const user = gh(['api', 'user', '--jq', '.login']).trim();
const raw = `/${user}/${user}/raw/main/`, page0 = `https://github.com/${user}`;
const mime = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif' };

let cacheKey, cacheHtml;
const render = () => { const text = fs.readFileSync(readme, 'utf8'); if (text !== cacheKey) { cacheHtml = gh(['api', '/markdown', '--input', '-'], JSON.stringify({ text, mode: 'gfm', context: `${user}/${user}` })); cacheKey = text; } return cacheHtml; };

function inject({ html, user, raw }) {
  const t = document.createElement('template'); t.innerHTML = html;
  const abs = u => /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(u) ? u : raw + u.replace(/^\.\//, '');
  for (const el of t.content.querySelectorAll('[src]')) el.setAttribute('src', abs(el.getAttribute('src')));
  for (const el of t.content.querySelectorAll('[srcset]')) el.setAttribute('srcset', el.getAttribute('srcset').split(/,\s+/).map(s => { const [u, ...d] = s.trim().split(/\s+/); return [abs(u), ...d].join(' '); }).join(', '));
  for (const el of t.content.querySelectorAll('a[href]')) { const h = el.getAttribute('href'); if (abs(h) !== h) el.setAttribute('href', `/${user}/${user}/blob/main/` + h.replace(/^\.\//, '')); }
  let article = document.querySelector('.profile-readme article');
  if (!article) {
    const pin = document.querySelector('.js-pinned-items-reorder-container'), host = pin?.closest('.mt-4, .tmp-mt-4') ?? pin; if (!host) return false;
    const box = document.createElement('div'); box.className = 'Box mt-4 tmp-mt-4 profile-readme';
    box.innerHTML = `<div class="Box-body p-4 tmp-p-4"><div class="text-mono text-small mb-3 tmp-mb-3"><a class="no-underline Link--primary" href="/${user}/${user}">${user}</a><span class="color-fg-muted" style="padding:0 2px">/</span>README<span class="color-fg-muted">.md</span></div><article class="markdown-body entry-content container-lg f5" itemprop="text"></article></div>`;
    host.before(box); host.style.marginTop = '24px'; article = box.querySelector('article');
  }
  article.replaceChildren(t.content); return true;
}

async function open(browser, opt) {
  const ctx = await browser.newContext(opt), page = await ctx.newPage(), loaded = new Map();
  await page.route(u => u.pathname.startsWith(raw), r => {
    const rel = decodeURIComponent(new URL(r.request().url()).pathname.slice(raw.length)), f = path.resolve(root, rel);
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { console.log(`  画像なし: ${rel}`); return r.fulfill({ status: 404 }); }
    loaded.set(rel, fs.statSync(f).size); return r.fulfill({ path: f, contentType: mime[path.extname(f).toLowerCase()] ?? 'application/octet-stream' });
  });
  // 絵は、公開前でも本物の Worker のコードを手元で動かして返す (GitHub は外の画像を camo 経由の URL に書き換える)
  const ASSETS = { fetch: async u => { const f = path.join(import.meta.dirname, 'madobe/images', new URL(u).pathname); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response(null, { status: 404 }); } };
  const origin = u => u.hostname === 'camo.githubusercontent.com' ? Buffer.from(u.pathname.split('/').at(-1), 'hex').toString() : u.href, HOST = 'https://madobe.harapeko.dev/';
  await page.route(u => origin(u).startsWith(HOST), async r => { const u = origin(new URL(r.request().url())), res = await ask(new Request(u), { ASSETS }), body = Buffer.from(await res.arrayBuffer()); if (!res.ok) console.log(`  画像なし: ${u}`); loaded.set(u, body.length); return r.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body }); });
  // README が出るのは Overview だけ。Repositories や Stars のタブでは何もしない
  const overview = () => { const u = new URL(page.url()); return u.pathname.replace(/\/$/, '').toLowerCase() === `/${user}`.toLowerCase() && ['overview', null].includes(u.searchParams.get('tab')); };
  const put = async () => { if (!overview()) return; const ok = await page.evaluate(inject, { html: render(), user, raw }); if (!ok) console.log('差し込み先が見つかりません (GitHub のページ構造が変わった可能性)'); };
  page.on('domcontentloaded', () => put().catch(e => page.isClosed() || console.log(e.message)));
  // タブの行き来はページを読み直さないので、Overview に戻ったときに README がなければ入れ直す
  page.on('framenavigated', f => f === page.mainFrame() && setTimeout(async () => { try { if (overview() && !await page.locator('.profile-readme article').count() && await page.locator('.js-pinned-items-reorder-container').count()) await put(); } catch {} }, 1200));
  await page.goto(page0, { waitUntil: 'domcontentloaded' }); await page.locator('.profile-readme article').waitFor({ timeout: 15000 }); await page.waitForTimeout(shotDir ? 4000 : 1500);
  return { ctx, page, loaded };
}
const kb = n => n < 1e6 ? `${(n / 1e3).toFixed(1)} KB` : `${(n / 1e6).toFixed(2)} MB`;
const weight = m => { const a = [...m].sort((x, y) => y[1] - x[1]); console.log(`画像の合計: ${kb(a.reduce((s, x) => s + x[1], 0))} (${a.length}個)`); for (const [f, n] of a) console.log(`  ${kb(n).padStart(9)}  ${f}`); };

const browser = await chromium.launch({ channel: 'chrome', headless: !!shotDir });
if (shotDir) {
  fs.mkdirSync(shotDir, { recursive: true });
  for (const [name, w, colorScheme, reducedMotion] of [['pc-dark', 1280, 'dark'], ['pc-light', 1280, 'light'], ['phone', 390, 'dark'], ['reduced-motion', 1280, 'dark', 'reduce']]) {
    // 擬似設定は <img> の中の SVG まで届かないので、Chrome 本体に「動きを減らす」を渡して開く
    const still = reducedMotion && await chromium.launch({ channel: 'chrome', headless: true, args: ['--force-prefers-reduced-motion'] });
    const { ctx, page, loaded } = await open(still || browser, { viewport: { width: w, height: 1400 }, deviceScaleFactor: w < 500 ? 2 : 1, colorScheme, reducedMotion: reducedMotion ?? 'no-preference' });
    const m = await page.evaluate(() => { const a = document.querySelector('.profile-readme'); return { h: Math.round(a.getBoundingClientRect().height), bad: [...a.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth).length, wide: a.scrollWidth > a.clientWidth + 1 }; });
    await page.screenshot({ path: path.join(shotDir, `${name}.png`) }); console.log(`${name}: 高さ ${m.h}px / 画像切れ ${m.bad} / はみ出し ${m.wide ? 'あり' : 'なし'}`); if (name === 'pc-dark') weight(loaded); await ctx.close(); if (still) await still.close();
  }
  await browser.close();
} else {
  const { page, loaded } = await open(browser, { viewport: null, colorScheme: scheme }); weight(loaded); console.log('再読み込みで編集が反映されます。ウィンドウを閉じると終了します。');
  await new Promise(r => page.on('close', r)); await browser.close();
}
