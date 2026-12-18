import { h } from '../dom.js';
import { getBuku } from '../data.js';
import { getState } from '../state.js';
import { BookGrid } from '../components/BookCard.js';
import { EmptyState } from '../components/EmptyState.js';

export async function WishlistPage(ctx) {
  const buku = await getBuku();
  const isi = h('div', {});
  const render = () => {
    const list = buku.filter(b => getState().wishlist.includes(b.slug));
    isi.replaceChildren(list.length ? BookGrid(list) : EmptyState('Wishlist masih kosong. Tekan ikon ♥ pada buku yang kamu suka.', { href: '#/katalog', teks: 'Jelajahi katalog' }));
  };
  render();
  ctx.bind(s => s.wishlist, render);
  return h('div', { class: 'halaman' }, h('h1', {}, 'Wishlist'), isi);
}
