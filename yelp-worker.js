// Yelp 중계 서버 (Cloudflare Worker)
// Yelp API 키를 브라우저에 노출하지 않고, 앱이 Yelp 검색을 쓸 수 있게 해 줍니다.
//
// 설정 방법
// 1. https://www.yelp.com/developers 에서 앱을 만들고 API 키를 받습니다.
// 2. Cloudflare 대시보드 > Workers > Create > 이 파일 내용을 붙여 넣고 Deploy.
// 3. Worker의 Settings > Variables 에서
//      YELP_API_KEY   = 받은 Yelp API 키 (Secret으로 저장)
//      ALLOWED_ORIGIN = 앱을 올린 주소, 예: https://myname.github.io  (비워 두면 모든 사이트 허용)
// 4. Worker 주소(https://….workers.dev)를 앱의 설정 > Yelp > 중계 서버 주소에 넣습니다.

const PASS = ['latitude', 'longitude', 'radius', 'categories', 'sort_by', 'limit', 'term', 'open_now', 'locale'];

export default {
  async fetch(req, env) {
    const origin = env.ALLOWED_ORIGIN || '*';
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    const url = new URL(req.url);
    if (req.method !== 'GET' || url.pathname !== '/search') {
      return new Response('Not found', { status: 404, headers: cors });
    }
    if (env.ALLOWED_ORIGIN) {
      const from = req.headers.get('Origin');
      if (from && from !== env.ALLOWED_ORIGIN) return new Response('Forbidden', { status: 403, headers: cors });
    }

    const q = new URLSearchParams();
    for (const k of PASS) {
      const v = url.searchParams.get(k);
      if (v !== null && v.length < 400) q.set(k, v);
    }
    if (!q.has('latitude') || !q.has('longitude')) {
      return new Response('latitude and longitude are required', { status: 400, headers: cors });
    }

    const r = await fetch('https://api.yelp.com/v3/businesses/search?' + q, {
      headers: { Authorization: 'Bearer ' + env.YELP_API_KEY, Accept: 'application/json' },
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    return new Response(r.body, {
      status: r.status,
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
    });
  },
};
