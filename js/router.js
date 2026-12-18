// Router hash sederhana untuk SPA: #/path/:param?kunci=nilai
import { getState, subscribe } from './state.js';

export function parseHash(hash = location.hash) {
  const [path, qs = ''] = (hash.replace(/^#/, '') || '/').split('?');
  return { path: path || '/', query: Object.fromEntries(new URLSearchParams(qs)) };
}

// Cocokkan path dengan daftar rute; kembalikan { route, params } atau null
export function cocokkan(routes, path) {
  for (const route of routes) {
    const nama = [];
    const re = new RegExp('^' + route.path.replace(/:(\w+)/g, (_, n) => { nama.push(n); return '([^/]+)'; }) + '/?$');
    const m = path.match(re);
    if (m) return { route, params: Object.fromEntries(nama.map((n, i) => [n, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

export function initRouter({ outlet, routes, notFound }) {
  let token = 0, bersihkan = [];

  async function render() {
    const id = ++token;
    bersihkan.forEach(fn => fn());                    // lepas langganan state milik halaman sebelumnya
    const milik = bersihkan = [];
    const { path, query } = parseHash();
    const hit = cocokkan(routes, path);
    const ctx = {
      params: hit?.params ?? {}, query, path,
      // Pasang pendengar state: fn dipanggil hanya saat potongan state yang dipilih berubah
      bind(selector, fn) {
        let prev = selector(getState());
        milik.push(subscribe(s => { const next = selector(s); if (next !== prev) { prev = next; fn(s); } }));
      }
    };
    outlet.setAttribute('aria-busy', 'true');
    let el;
    try {
      el = await (hit ? hit.route.page(ctx) : notFound(ctx));
    } catch (err) {
      console.error(err);
      el = document.createElement('p');
      el.className = 'kosong';
      el.textContent = 'Terjadi kesalahan saat memuat halaman. Muat ulang atau coba lagi nanti.';
    }
    if (id !== token) { milik.forEach(fn => fn()); return; }   // ada navigasi yang lebih baru
    outlet.replaceChildren(el);
    outlet.removeAttribute('aria-busy');
    document.title = `${hit?.route.judul ?? 'Halaman tidak ditemukan'} - BookNest`;
    window.scrollTo(0, 0);
    outlet.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', render);
  return render();
}
