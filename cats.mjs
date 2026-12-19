// node cats.mjs  … worker.js が使う madobe/scenes.js を作る。寝床の絵と、そこを抜けて黒猫に会いに行く猫の組 (みんな寝ている + 5匹ぶん)
// 猫は完全室内飼い。歩くのは窓の内側の窓台だけで、窓の外には出さない
import fs from 'node:fs'; import path from 'node:path'; import * as C from './pixelcats.js';
const root = import.meta.dirname;
const CATS = ['mike', 'kuro', 'cream', 'hachiware', 'chatora']; // nemuri/goodnight.svg に並んでいる順

// ---- 寝床。元の絵から1匹ぶんを抜き、足あとを置く
const bed = fs.readFileSync(path.join(root, 'nemuri/goodnight.svg'), 'utf8'); 
const floor = bed.indexOf('/>', bed.indexOf('<path fill="#cfc3ea"')) + 2, blocks = bed.slice(floor).match(/(?:<path[^>]*\/>)+<g class="z"[^>]*>.*?<\/g>/g);
if (blocks?.length !== CATS.length || bed.slice(0, floor) + blocks.join('') + '</svg>' !== bed.trim()) throw new Error('goodnight.svg の並びが変わっています');
const draw = (rows, colors, x, y) => `<g transform="translate(${x} ${y})">${C.colorPaths(rows, colors).map(p => `<path fill="${p.color}" d="${p.d}"/>`).join('')}</g>`;
// 上の絵と1枚にまとめるので、使われていない動き (雨と名前がぶつかる) は外し、上の絵の下に置く
const place = svg => svg.trim().replace(/\.b\{.*?(?=\.z\{)/s, '').replace('<svg xmlns="http://www.w3.org/2000/svg" width="848" height="96"', '<svg y="359" width="846" height="96"');
const without = i => { const x = 8 + i * 32, prints = [[2, 14], [11, 11]].map(([a, b]) => draw(C.PAWPRINT, { D: '#cfc3ea' }, x + a, b)).join(''); return bed.slice(0, floor) + blocks.map((b, k) => k === i ? prints : b).join('') + '</svg>'; };

// ---- 窓台を歩く猫。1ドット = 3 (絵は 846×338)。窓枠と雨より手前に描く。部屋の暗さになじむ色にする
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), dim = h => '#' + hex(h).map((v, i) => Math.round(v * .68 + hex('#1c2a40')[i] * .32).toString(16).padStart(2, '0')).join('');
const tint = p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, dim(v)]));
// 並んで外を眺める後ろ姿
const BACK = C.grid(`
.KK........KK.
KOOK......KOOK
KOOOKKKKKKOOOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
KOOOOOOOOOOOOK
.KOOOOOOOOOOK.
..KKKKKKKKKK..`), BACK_BODY = C.BODY.map((r, i) => i === 4 ? '.KOOOOOOOOOOK.' : r.replaceAll('M', 'O'));
const DOT = 3, SEC = 48, FROM = -78, SIT = 440, NEAR = SIT + 16 * DOT - 24 * DOT, feet = x => 336 - .071 * x, snap = y => Math.round(y / DOT) * DOT; // feet=窓台の石の面の高さ
const top = x => snap(feet(x + 12 * DOT) - 13 * DOT), SIT_Y = snap(feet(SIT + 8 * DOT) - 16 * DOT);
// 0-3% 部屋の左の外 / 3-36% 窓台を歩く / 36-60% 黒猫のとなりに座る / 60-93% 歩いて戻る
const move = (name, prop, a, b) => { const n = Math.max(1, Math.round(Math.abs(b - a) / DOT)); return `@keyframes ${name}{0%,3%{transform:${prop}(${a}px);animation-timing-function:steps(${n})}36%,60%{transform:${prop}(${b}px);animation-timing-function:steps(${n})}93%,100%{transform:${prop}(${a}px)}}`; };
const CSS = `.wx{animation:wx ${SEC}s infinite}.wy{animation:wy ${SEC}s infinite}${move('wx', 'translateX', FROM, NEAR)}${move('wy', 'translateY', top(FROM), top(NEAR))}.wv{animation:wv ${SEC}s steps(1) infinite}@keyframes wv{0%{opacity:1}36%{opacity:0}60%{opacity:1}93%{opacity:0}}.fl{animation:fl ${SEC}s steps(1) infinite}@keyframes fl{0%{transform:none}48%{transform:translateX(24px) scaleX(-1)}}.sv{opacity:0;animation:sv ${SEC}s steps(1) infinite}@keyframes sv{0%{opacity:0}36%{opacity:1}60%{opacity:0}}.hv{opacity:0;animation:hv ${SEC}s steps(1) infinite}@keyframes hv{0%{opacity:0}43%{opacity:1}53%{opacity:0}}.l1{animation:l1 .6s steps(1) infinite}.l2{opacity:0;animation:l2 .6s steps(1) infinite}.t1{animation:l1 1.6s steps(1) infinite}.t2{opacity:0;animation:l2 1.6s steps(1) infinite}.bk{opacity:0;animation:bk 5s steps(1) infinite}@keyframes l1{0%{opacity:1}50%{opacity:0}}@keyframes l2{0%{opacity:0}50%{opacity:1}}@keyframes bk{0%{opacity:0}94%{opacity:1}}@media(prefers-reduced-motion:reduce){.vis *{animation:none}.wx{display:none}.sv{opacity:1}}`;
const shadow = (x, y, w) => `<path fill="#04070d" opacity=".5" d="M${x} ${y}h${w}v1h-${w}z"/>`;
const walker = cat => { const c = tint(C.coatColors(cat)), part = (rows, x, y) => draw(rows, c, x, y), face = (f, x, y) => part(C.withMarkings(f, cat), x, y), g = (cls, s) => `<g class="${cls}">${s}</g>`;
  const walk = shadow(2, 13, 16) + part(C.WALK, 0, 0) + g('l1', part(C.LEGS_A, 0, 10)) + g('l2', part(C.LEGS_B, 0, 10)) + face(C.FACE, 10, -4) + g('bk', face(C.BLINK, 10, -4));
  const sit = shadow(1, 16, 14) + g('t1', part(C.TAIL_UP, 12, 9)) + g('t2', part(C.TAIL_DOWN, 12, 9)) + part(BACK_BODY, 0, 10) + part(cat === 'hachiware' ? BACK : C.withMarkings(BACK, cat), 0, 0) + g('hv', draw(C.HEART, tint(C.ITEM_COLORS), 6, -5));
  return `<g class="vis" shape-rendering="crispEdges"><style>${CSS}</style><g class="wx"><g class="wy"><g class="wv"><g transform="scale(${DOT})">${g('fl', walk)}</g></g></g></g><g class="sv"><g transform="translate(${SIT} ${SIT_Y}) scale(${DOT})">${sit}</g></g></g>`; };
const scenes = [{ bed: place(bed), visitor: '' }, ...CATS.map((cat, i) => ({ bed: place(without(i)), visitor: walker(cat) }))];
fs.writeFileSync(path.join(root, 'madobe/scenes.js'), `// cats.mjs が作る。みんな寝ている, ${CATS.join(', ')}\nexport default ${JSON.stringify(scenes)};\n`);
console.log(CATS.map(c => `${c} ${(walker(c).length / 1000).toFixed(1)}KB`).join(' / '));
