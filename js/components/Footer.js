import { h } from '../dom.js';
export function Footer() {
  return h('footer', {}, h('div', { class: 'wrap' },
    h('p', {}, 'BookNest adalah proyek belajar Front-end Web Development (TI253307). Pesanan hanya simulasi dan tersimpan di browser Anda.'),
    h('p', {}, 'Data buku berasal dari katalog ',
      h('a', { href: 'https://www.gramedia.com/categories/buku', target: '_blank', rel: 'noopener' }, 'Gramedia.com'),
      ' (cuplikan API resmi). Sampul, harga, dan judul milik Gramedia dan penerbit.')));
}
// Footer: hak cipta, disclaimer, dsb.