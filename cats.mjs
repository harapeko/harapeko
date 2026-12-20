// node cats.mjs  … worker.js が使う madobe/scenes.js を作る。寝床の絵と、そこを抜けて黒猫に会いに行く猫の組 (みんな寝ている + 5匹ぶん + 全員そろって行く大晦日)
// 猫は完全室内飼い。歩くのは窓の内側の窓台だけで、窓の外には出さない
import fs from 'node:fs'; import path from 'node:path'; import * as C from './pixelcats.js';
const root = import.meta.dirname;
const CATS = ['mike', 'kuro', 'cream', 'hachiware', 'chatora']; // nemuri/goodnight.svg に並んでいる順

// ---- 寝床。元の絵から1匹ぶんを抜き、足あとを置く
const bed = fs.readFileSync(path.join(root, 'nemuri/goodnight.svg'), 'utf8'); 
const floor = bed.indexOf('/>', bed.indexOf('<path fill="#cfc3ea"')) + 2, blocks = bed.slice(floor).match(/(?:<path[^>]*\/>)+<g class="z"[^>]*>.*?<\/g>/g);
if (blocks?.length !== CATS.length || bed.slice(0, floor) + blocks.join('') + '</svg>' !== bed.trim()) throw new Error('goodnight.svg の並びが変わっています');
const draw = (rows, colors, x, y) => `<g transform="translate(${x} ${y})">${C.colorPaths(rows, colors).map(p => `<path fill="${p.color}" d="${p.d}"/>`).join('')}</g>`;
// ダーク表示では、寝床も窓の部屋と同じ夜の色にする。形は同じで、色だけ置きかえる。猫の毛は少しだけ暗くして、色の違いは残す
const mix = (h, to, r) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - r) + parseInt(to.slice(i, i + 2), 16) * r).toString(16).padStart(2, '0')).join('');
const NIGHT = { '#ece6f8': '#34435f', '#cfc3ea': '#26324a', '#b7a3dc': '#93a3cf', '#4a3a33': '#1c1a22', '#26232c': '#14131a', '#2e2b35': '#14131a', '#f7cf5e': '#f3d77f', '#dba93a': '#c9a24a' };
const night = `<style>@media(prefers-color-scheme:dark){${[...new Set(bed.match(/#[0-9a-f]{6}/g))].map(c => `.low [fill="${c}"]{fill:${NIGHT[c] ?? mix(c, '#2a3550', .2)}}`).join('')}}</style>`;
// 上の絵と1枚にまとめるので、使われていない動き (雨と名前がぶつかる) は外す
const place = svg => svg.trim().replace(/\.b\{.*?(?=\.z\{)/s, '').replace('<svg xmlns="http://www.w3.org/2000/svg" width="848" height="96"', '<svg width="846" height="96"').replace('</style>', '</style>' + night);
const prints = i => [[2, 14], [11, 11]].map(([a, b]) => draw(C.PAWPRINT, { D: '#cfc3ea' }, 8 + i * 32 + a, b)).join(''), without = gone => bed.slice(0, floor) + blocks.map((b, k) => gone(k) ? prints(k) : b).join('') + '</svg>';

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
const DOT = 3, FROM = -78, SIT = 440, NEAR = SIT + 16 * DOT - 24 * DOT, feet = x => 336 - .071 * x, snap = y => Math.round(y / DOT) * DOT; // feet=窓台の石の面の高さ
const top = x => snap(feet(x + 12 * DOT) - 13 * DOT), SIT_Y = snap(feet(SIT + 8 * DOT) - 16 * DOT);
// SEC=1周の秒数。IN% まで部屋の左の外 / SIT_AT% まで窓台を歩く / LEAVE% まで座る / OUT% まで歩いて戻る
const move = (name, prop, a, b, IN, SIT_AT, LEAVE, OUT) => { const n = Math.max(1, Math.round(Math.abs(b - a) / DOT)); return `@keyframes ${name}{0%,${IN}%{transform:${prop}(${a}px);animation-timing-function:steps(${n})}${SIT_AT}%,${LEAVE}%{transform:${prop}(${b}px);animation-timing-function:steps(${n})}${OUT}%,100%{transform:${prop}(${a}px)}}`; };
const CSS = (SEC, IN, SIT_AT, LEAVE, OUT, HEART) => `.wx{animation:wx ${SEC}s infinite}.wy{animation:wy ${SEC}s infinite}${move('wx', 'translateX', FROM, NEAR, IN, SIT_AT, LEAVE, OUT)}${move('wy', 'translateY', top(FROM), top(NEAR), IN, SIT_AT, LEAVE, OUT)}.wv{animation:wv ${SEC}s steps(1) infinite}@keyframes wv{0%{opacity:1}${SIT_AT}%{opacity:0}${LEAVE}%{opacity:1}${OUT}%{opacity:0}}.fl{animation:fl ${SEC}s steps(1) infinite}@keyframes fl{0%{transform:none}48%{transform:translateX(24px) scaleX(-1)}}.sv{opacity:0;animation:sv ${SEC}s steps(1) infinite}@keyframes sv{0%{opacity:0}${SIT_AT}%{opacity:1}${LEAVE}%{opacity:0}}.hv{opacity:0;animation:hv ${SEC}s steps(1) infinite}@keyframes hv{0%{opacity:0}${HEART[0]}%{opacity:1}${HEART[1]}%{opacity:0}}.l1{animation:l1 .6s steps(1) infinite}.l2{opacity:0;animation:l2 .6s steps(1) infinite}.t1{animation:l1 1.6s steps(1) infinite}.t2{opacity:0;animation:l2 1.6s steps(1) infinite}.bk{opacity:0;animation:bk 5s steps(1) infinite}@keyframes l1{0%{opacity:1}50%{opacity:0}}@keyframes l2{0%{opacity:0}50%{opacity:1}}@keyframes bk{0%{opacity:0}94%{opacity:1}}@media(prefers-reduced-motion:reduce){.vis *{animation:none}.wx{display:none}.sv{opacity:1}}`;
const shadow = (x, y, w) => `<path fill="#04070d" opacity=".5" d="M${x} ${y}h${w}v1h-${w}z"/>`;
const part = (cat, rows, x, y) => draw(rows, tint(C.coatColors(cat)), x, y), face = (cat, f, x, y) => part(cat, C.withMarkings(f, cat), x, y), g = (cls, s) => `<g class="${cls}">${s}</g>`;
const walk = cat => `<g transform="scale(${DOT})">${g('fl', shadow(2, 13, 16) + part(cat, C.WALK, 0, 0) + g('l1', part(cat, C.LEGS_A, 0, 10)) + g('l2', part(cat, C.LEGS_B, 0, 10)) + face(cat, C.FACE, 10, -4) + g('bk', face(cat, C.BLINK, 10, -4)))}</g>`;
const sit = (cat, x = SIT, y = SIT_Y) => `<g transform="translate(${x} ${y}) scale(${DOT})">${shadow(1, 16, 14) + g('t1', part(cat, C.TAIL_UP, 12, 9)) + g('t2', part(cat, C.TAIL_DOWN, 12, 9)) + part(cat, BACK_BODY, 0, 10) + part(cat, cat === 'hachiware' ? BACK : C.withMarkings(BACK, cat), 0, 0) + g('hv', draw(C.HEART, tint(C.ITEM_COLORS), 6, -5))}</g>`;
const visit = (css, walks, sits) => `<g class="vis" shape-rendering="crispEdges"><style>${css}</style><g class="wx"><g class="wy"><g class="wv">${walks}</g></g></g><g class="sv">${sits}</g></g>`;
// 0-3% 部屋の左の外 / 3-36% 窓台を歩く / 36-60% 黒猫のとなりに座る / 60-93% 歩いて戻る
const walker = cat => visit(CSS(48, 3, 36, 60, 93, [43, 53]), walk(cat), sit(cat));

// ---- 大晦日。5匹が1列で来て、黒猫のとなりにならんで座る。歩く速さはふだんと同じで、座っている時間を長くする
const GAP = 72, slot = i => SIT - GAP * i, LATE = [0, .17, .34, .09, .26]; // LATE=足並みとしっぽをずらす割合
const late = LATE.map((r, i) => i ? `.k${i} .l1,.k${i} .l2{animation-delay:-${(r * 1.2).toFixed(2)}s}.k${i} .t1,.k${i} .t2{animation-delay:-${(r * 3.7).toFixed(2)}s}.k${i} .bk{animation-delay:-${(r * 11).toFixed(1)}s}.k${i} .hv{animation-delay:${(i * .7).toFixed(1)}s}` : '').join('');
const everyone = cats => visit(CSS(80, 2, 22, 78, 98, [27, 37]) + late,
  cats.map((c, i) => `<g class="k${i}" transform="translate(${-GAP * i} ${snap(.071 * GAP * i)})">${walk(c)}</g>`).join(''),
  cats.map((c, i) => `<g class="k${i}">${sit(c, slot(i), snap(feet(slot(i) + 8 * DOT) - 16 * DOT))}</g>`).join(''));
const scenes = [{ bed: place(bed), visitor: '' }, ...CATS.map((cat, i) => ({ bed: place(without(k => k === i)), visitor: walker(cat) }))];
const all = { bed: place(without(() => true)), visitor: everyone([...CATS].reverse()) }; // 寝床の右の子から順に出てくる
fs.writeFileSync(path.join(root, 'madobe/scenes.js'), `// cats.mjs が作る。みんな寝ている, ${CATS.join(', ')}\nexport default ${JSON.stringify(scenes)};\n// 全員そろって窓台へ\nexport const everyone = ${JSON.stringify(all)};\n`);
const size = s => `${((s.bed.length + s.visitor.length) / 1000).toFixed(1)}KB`; console.log(`みんな寝ている ${size(scenes[0])} / ${CATS.map((c, i) => `${c} ${size(scenes[i + 1])}`).join(' / ')} / 全員 ${size(all)}`);
