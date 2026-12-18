import { h } from '../dom.js';
// Judul bagian dengan tautan opsional; dipakai di hampir semua halaman
export function SectionTitle(judul, tautan) {
  return h('div', { class: 'judul' }, h('h2', {}, judul), tautan ? h('a', { href: tautan.href }, tautan.teks) : null);
}
