// GitHub プロフィールの絵 /cat.svg を返す。上は雨の窓辺の黒猫、下は眠る猫たち
// 開くたびに、窓の景色 (14枚) と、寝床を抜けて黒猫に会いに来る猫 (5匹のだれか、またはみんな寝ている) をランダムに選ぶ
// 寝床からいなくなった猫と窓台に来た猫が必ず同じになるよう、上下を1枚の絵にして返す
import images from './list.js';
import scenes from './scenes.js';

const pick = list => list[Math.floor(Math.random() * list.length)];

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/cat.svg') return new Response('Not Found', { status: 404 });
    const { bed, visitor } = pick(scenes), image = await env.ASSETS.fetch(new URL(`/${pick(images)}`, request.url));
    if (!image.ok) return new Response('Not Found', { status: 404 });
    const svg = (await image.text()).replace('<!--visitor-->', () => visitor).replace('<!--bed-->', () => bed);
    // GitHub の画像の中継 (camo) と閲覧者のブラウザに、同じ絵を覚えさせない
    return new Response(svg, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'max-age=0, no-cache, no-store, must-revalidate' } });
  },
};
