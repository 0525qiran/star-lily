/* 星轨下的风雨兰 · Supabase（卡2 专用项目）
   无登录；所有读写走 anon key + RLS。作者用 me/her 区分。
   注意：这是公开 anon key，不要再把 service_role key 放进网页。 */
window.CLOUD2 = (function () {
  'use strict';

  const URL = 'https://gqsxvcwkyybkxmrlrsag.supabase.co';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdxc3h2Y3dreXlia3htcmxyc2FnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MTA3ODEsImV4cCI6MjExMzA4Njc4MX0.6n7O62ldqH0gDJVtdKLjSqVXKwsT9IZU6Nn2vGhlY8M';

  function headers(extra) {
    return Object.assign({
      apikey: KEY,
      Authorization: 'Bearer ' + KEY,
      'Content-Type': 'application/json'
    }, extra || {});
  }

  async function req(method, path, body, extra) {
    const opt = { method, headers: headers(extra) };
    if (body !== undefined) opt.body = JSON.stringify(body);
    const r = await fetch(URL + '/rest/v1/' + path, opt);
    if (r.status === 204) return null;
    const txt = await r.text();
    if (!r.ok) throw new Error('Cloud ' + r.status + ': ' + txt.slice(0, 200));
    return txt ? JSON.parse(txt) : null;
  }

  function escPath(path) {
    return String(path).split('/').map(encodeURIComponent).join('/');
  }

  return {
    url: URL,
    key: KEY,

    async list(table, limit) {
      const n = limit || 300;
      return await req('GET', table + '?select=*&order=created_at.desc&limit=' + n);
    },

    async add(table, obj) {
      const body = Object.assign({}, obj);
      delete body.id;
      const rows = await req('POST', table, body, { Prefer: 'return=representation' });
      return Array.isArray(rows) && rows.length ? rows[0] : rows;
    },

    async del(table, id) {
      return await req('DELETE', table + '?id=eq.' + encodeURIComponent(id));
    },

    async patch(table, id, obj) {
      const body = Object.assign({}, obj);
      delete body.id;
      return await req('PATCH', table + '?id=eq.' + encodeURIComponent(id), body, { Prefer: 'return=representation' });
    },

    async delPhoto(path) {
      const r = await fetch(URL + '/storage/v1/object/starlily/' + escPath(path), {
        method: 'DELETE',
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }
      });
      if (!r.ok && r.status !== 404) {
        throw new Error('Delete photo ' + r.status + ': ' + (await r.text()).slice(0, 200));
      }
    },

    async uploadPhoto(file, dir) {
      const name = (file.name || 'photo').toLowerCase();
      const ext = (name.match(/\.([a-z0-9]+)$/) || [])[1] || 'jpg';
      const stamp = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      const path = (dir || 'bag') + '/' + stamp + '.' + ext;
      const r = await fetch(URL + '/storage/v1/object/starlily/' + escPath(path), {
        method: 'POST',
        headers: {
          apikey: KEY,
          Authorization: 'Bearer ' + KEY,
          'Content-Type': file.type || 'application/octet-stream',
          'x-upsert': 'true'
        },
        body: file
      });
      if (!r.ok) throw new Error('Upload ' + r.status + ': ' + (await r.text()).slice(0, 200));
      return path;
    },

    publicPhoto(path) {
      return URL + '/storage/v1/object/public/starlily/' + escPath(path);
    }
  };
})();
