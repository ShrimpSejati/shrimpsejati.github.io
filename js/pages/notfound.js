import { h } from '../dom.js';
import { EmptyState } from '../components/EmptyState.js';

export async function NotFoundPage(ctx) {
  return h('div', { class: 'halaman' }, h('h1', {}, '404 - Halaman tidak ditemukan'),
    EmptyState(`Alamat "#${ctx.path}" tidak dikenali.`, { href: '#/', teks: 'Kembali ke beranda' }));
}
