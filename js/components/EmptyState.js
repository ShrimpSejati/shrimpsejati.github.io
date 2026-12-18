import { h } from '../dom.js';
// Tampilan kosong (tidak ada hasil / keranjang kosong / dll.)
export function EmptyState(pesan, tautan) {
  return h('div', { class: 'kosong' }, h('p', {}, pesan), tautan ? h('a', { class: 'btn', href: tautan.href }, tautan.teks) : null);
}
