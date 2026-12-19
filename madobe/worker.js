// GitHub プロフィールの2枚の絵を返す
//   /cat.svg     窓辺の黒猫。開くたびに images/ から1枚を選ぶ
//   /nemuri.svg  眠る猫たち
// 毎時10分間だけ、眠る猫の1匹が寝床を抜けて、窓台の黒猫に会いに行く。順番をシャッフルしながら5匹が交代で来る。
// 2枚は別々に読み込まれるので、時刻だけで決めて必ず合わせる
import images from './list.js';
import walkers from './visitor.js';

const HOUR = 3600000, MINUTES = 10, CATS = walkers.length;

const hash = n => { let h = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return (h ^ (h >>> 15)) >>> 0; };
/** round 巡目に来る順番。全員が1回ずつ */
const shuffle = round => { const a = [...walkers.keys()]; for (let i = CATS - 1; i > 0; i--) { const j = hash(round * CATS + i) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** 今、寝床を抜けている猫の番号。みんな寝ていれば -1 */
export const visitor = now => {
  const hour = Math.floor(now / HOUR), minute = (now % HOUR) / 60000, start = hash(hour) % (61 - MINUTES);
  if (minute < start || minute >= start + MINUTES) return -1;
  const round = Math.floor(hour / CATS), turn = shuffle(round);
  // 前の巡の最後と同じ猫で始まるときは、2番目と入れ替えて続かないようにする (最後の猫は変わらない)
  if (turn[0] === shuffle(round - 1).at(-1)) [turn[0], turn[1]] = [turn[1], turn[0]];
  return turn[hour % CATS];
};

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url), who = visitor(env.now ?? Date.now());
    const read = async name => { const r = await env.ASSETS.fetch(new URL(`/${name}`, request.url)); if (!r.ok) throw new Error(`絵がない: ${name}`); return r.text(); };
    let svg;
    if (pathname === '/cat.svg') { svg = await read(images[Math.floor(Math.random() * images.length)]); if (who >= 0) svg = svg.replace('<!--visitor-->', () => walkers[who]); }
    else if (pathname === '/nemuri.svg') svg = await read(who < 0 ? 'nemuri.svg' : `nemuri-${who}.svg`);
    else return new Response('Not Found', { status: 404 });
    // GitHub の画像の中継 (camo) と閲覧者のブラウザに、同じ絵を覚えさせない
    return new Response(svg, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'max-age=0, no-cache, no-store, must-revalidate' } });
  },
};
