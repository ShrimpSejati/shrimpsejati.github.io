import { h } from '../dom.js';
import { getBuku, saring } from '../data.js';
import { BookGrid } from '../components/BookCard.js';

export async function BestSellerPage() {
  const buku = await getBuku();
  return h('div', { class: 'halaman' }, h('h1', {}, 'Best Seller'),
    h('p', { class: 'hint' }, 'Buku-buku terlaris yang paling banyak dibeli pembaca.'),
    BookGrid(saring(buku, { urut: 'populer' }).slice(0, 10), { ranked: true }));
}
