const auth = () => { const t = localStorage.getItem('cf_token'); return t ? { Authorization: `Bearer ${t}` } : {}; };
export async function api(path, opts = {}) {
  const form = opts.body instanceof FormData;
  const res = await fetch(`/api${path}`, { ...opts, headers: { ...(!form && { 'Content-Type': 'application/json' }), ...auth() }, body: opts.body && (form ? opts.body : JSON.stringify(opts.body)) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/auth/login') { localStorage.removeItem('cf_token'); window.dispatchEvent(new Event('cf-logout')); }
  if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { errors: data.errors }); return data;
}
export async function download(url, name) {
  const res = await fetch(`/api${url}`, { headers: auth() }); if (!res.ok) throw new Error('Download failed');
  save(await res.blob(), name);
}
export function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); }
