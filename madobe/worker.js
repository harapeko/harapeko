// GitHub プロフィールの絵 /cat.svg を返す。1つの絵の中に、雨の窓辺の黒猫と、眠る猫たちの両方が入っている
// 開くたびに、窓の景色 (14枚) と、寝床を抜けて黒猫に会いに来る猫 (5匹のだれか、またはみんな寝ている) をランダムに選ぶ
// 大晦日 (日本時間の 12/31) は、5匹全員が窓台に来る。ふだんも100回に1回くらい起きる
// README は同じ URL を2か所に置く。ブラウザは1回だけ読み込んで両方に使うので、寝床と窓台の猫は必ずそろう
import images from './list.js';
import scenes, { everyone } from './scenes.js';

const pick = list => list[Math.floor(Math.random() * list.length)];

const omisoka = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(5, 10) === '12-31';

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/cat.svg') return new Response('Not Found', { status: 404 });
    const { bed, visitor } = omisoka() || Math.random() < .01 ? everyone : pick(scenes), image = await env.ASSETS.fetch(new URL(`/${pick(images)}`, request.url));
    if (!image.ok) return new Response('Not Found', { status: 404 });
    const svg = (await image.text()).replace('<!--visitor-->', () => visitor).replace('<!--bed-->', () => bed);
    // GitHub の画像の中継 (camo) と閲覧者のブラウザに、同じ絵を覚えさせない
    return new Response(svg, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'max-age=0, no-cache, no-store, must-revalidate' } });
  },
};
