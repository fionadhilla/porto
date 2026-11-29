import { createHmac, randomUUID } from 'node:crypto';

const visibleComments = 30;

function reply(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export default {
  async fetch(request) {
    const { method, headers } = request;
    if (method !== 'GET' && method !== 'POST') {
      return reply({ error: 'method' }, 405, { Allow: 'GET, POST' });
    }
    const endpoint = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
    if (!endpoint || !token) return reply({ error: 'unavailable' }, 503);

    const key = `porto:comments:${process.env.VERCEL_ENV || 'development'}`;
    async function redis(command, suffix = '') {
      const response = await fetch(endpoint.replace(/\/$/, '') + suffix, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(command),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error('Comment storage request failed');
      const data = await response.json();
      if (data.error || (Array.isArray(data) && data.some(item => item.error))) {
        throw new Error('Comment storage command failed');
      }
      return data;
    }

    const list = ['LRANGE', key, 0, visibleComments - 1];
    try {
      if (method === 'GET') {
        const { result } = await redis(list);
        return reply({ comments: result.map(item => JSON.parse(item)) });
      }

      const origin = headers.get('origin');
      if (origin && origin !== new URL(request.url).origin) return reply({ error: 'invalid' }, 403);
      if (headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
        return reply({ error: 'invalid' }, 415);
      }
      const raw = await request.text();
      if (raw.length > 4096) return reply({ error: 'invalid' }, 413);
      let input;
      try {
        input = JSON.parse(raw);
      } catch {
        return reply({ error: 'invalid' }, 400);
      }
      const name = typeof input?.name === 'string' ? input.name.trim() : '';
      const message = typeof input?.message === 'string' ? input.message.trim() : '';
      if (name.length > 50 || !message || message.length > 400) return reply({ error: 'invalid' }, 400);

      const ip = headers.get('x-vercel-forwarded-for');
      if (ip) {
        const hash = createHmac('sha256', token).update(ip).digest('hex');
        const { result } = await redis(['SET', `${key}:limit:${hash}`, '1', 'EX', 15, 'NX']);
        if (result !== 'OK') return reply({ error: 'rate' }, 429, { 'Retry-After': '15' });
      }

      const comment = { id: randomUUID(), name, message, createdAt: new Date().toISOString() };
      const [, { result }] = await redis([['LPUSH', key, JSON.stringify(comment)], list], '/multi-exec');
      return reply({ comments: result.map(item => JSON.parse(item)) }, 201);
    } catch {
      return reply({ error: 'unavailable' }, 503);
    }
  },
};
