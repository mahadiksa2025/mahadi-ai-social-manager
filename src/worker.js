const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'GET' && url.pathname === '/api/health') {
        return json({ ok: true, app: 'MAHADI AI SOCIAL MANAGER', publishing: 'disabled_until_integrated' });
      }

      if (request.method === 'GET' && url.pathname === '/api/content') {
        const { results } = await env.DB.prepare(
          'SELECT id, platform, title, caption, script, hashtags, status, created_at, updated_at FROM content_items ORDER BY id DESC LIMIT 100'
        ).all();
        return json(results);
      }

      if (request.method === 'POST' && url.pathname === '/api/content') {
        let body;
        try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
        const platform = String(body.platform || '').toLowerCase();
        const title = String(body.title || '').trim();
        if (!['tiktok', 'youtube', 'instagram'].includes(platform)) return json({ error: 'Choose TikTok, YouTube, or Instagram.' }, 400);
        if (!title) return json({ error: 'A title is required.' }, 400);
        const caption = String(body.caption || '').slice(0, 5000);
        const script = String(body.script || '').slice(0, 20000);
        const hashtags = String(body.hashtags || '').slice(0, 2000);
        const result = await env.DB.prepare(
          "INSERT INTO content_items (platform, title, caption, script, hashtags, status) VALUES (?, ?, ?, ?, ?, 'pending_approval')"
        ).bind(platform, title, caption, script, hashtags).run();
        return json({ ok: true, id: result.meta.last_row_id, status: 'pending_approval' }, 201);
      }

      const actionMatch = url.pathname.match(/^\/api\/content\/(\d+)\/(approve|reject)$/);
      if (request.method === 'POST' && actionMatch) {
        const id = Number(actionMatch[1]);
        const action = actionMatch[2];
        const status = action === 'approve' ? 'approved' : 'rejected';
        const result = await env.DB.prepare(
          "UPDATE content_items SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending_approval'"
        ).bind(status, id).run();
        if (!result.meta.changes) return json({ error: 'Item not found or not awaiting approval.' }, 404);
        return json({ ok: true, id, status, note: 'No social platform publishing is performed by this starter.' });
      }

      return json({ error: 'Not found' }, 404);
    }
    return env.ASSETS.fetch(request);
  }
};
