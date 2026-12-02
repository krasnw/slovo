// Посредник для Cloudflare Workers. Ключ не хранит: он приходит с каждым запросом и уходит только в DeepL.
// Адрес сайта (без пути), которому разрешено обращаться к посреднику. '*' — пускать всех.
const ALLOWED_ORIGIN = 'https://krasnw.github.io';

export default {
  async fetch(req) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: cors });
    const auth = req.headers.get('Authorization') || '';
    if (!auth.startsWith('DeepL-Auth-Key ')) return new Response('No key', { status: 401, headers: cors });
    // Бесплатные ключи DeepL заканчиваются на «:fx» и работают на отдельном адресе.
    const host = auth.trim().endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
    try {
      const r = await fetch(`https://${host}/v2/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: auth },
        body: await req.text(),
      });
      return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': 'application/json' } });
    } catch {
      return new Response('DeepL is unreachable', { status: 502, headers: cors });
    }
  },
};
