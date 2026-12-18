import { h } from '../dom.js';
import { getBuku, getKategori } from '../data.js';

export async function TentangPage() {
  const [buku, kategori] = await Promise.all([getBuku(), getKategori()]);
  return h('div', { class: 'halaman' }, h('h1', {}, 'Tentang Kami'),
    h('section', { class: 'kotak' },
      h('p', {}, 'BookNest hadir untuk para pecinta buku di seluruh Indonesia. Kami percaya buku adalah jendela dunia dan teman terbaik di setiap langkah.'),
      h('p', {}, 'Situs ini adalah proyek akhir mata kuliah Front-end Web Development (TI253307): SPA dengan HTML, CSS, dan JavaScript native, dikelola di GitHub dan dipublikasikan lewat GitHub Pages.')),
    h('ul', { class: 'fitur' },
      h('li', {}, '📚', h('b', {}, `${buku.length} buku`), h('span', {}, 'Data dummy JSON')),
      h('li', {}, '🗂️', h('b', {}, `${kategori.length} kategori`), h('span', {}, 'Dapat disaring di katalog')),
      h('li', {}, '💾', h('b', {}, 'Local Storage'), h('span', {}, 'Keranjang, wishlist, dan pesanan'))));
}
