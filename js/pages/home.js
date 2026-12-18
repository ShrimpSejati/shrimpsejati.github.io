import { h } from '../dom.js';
import { getBuku, getKategori, getPromo, saring, rekomendasi } from '../data.js';
import { getState } from '../state.js';
import { BookCard, BookGrid } from '../components/BookCard.js';
import { SectionTitle } from '../components/SectionTitle.js';

export async function HomePage(ctx) {
  const [buku, kategori, promo] = await Promise.all([getBuku(), getKategori(), getPromo()]);
  const maksDiskon = Math.max(...buku.map(b => b.diskon));

  // Rekomendasi mengikuti wishlist (one-way binding)
  const rekom = h('section', { 'aria-labelledby': 'judul-rekom' });
  const isiRekom = () => rekom.replaceChildren(
    h('div', { class: 'judul' }, h('h2', { id: 'judul-rekom' }, getState().wishlist.length ? 'Rekomendasi dari Wishlist-mu' : 'Rekomendasi Untukmu')),
    BookGrid(rekomendasi(buku, getState().wishlist)));
  isiRekom();
  ctx.bind(s => s.wishlist, isiRekom);

  return h('div', { class: 'halaman' },
    h('section', { class: 'hero', 'aria-labelledby': 'judul-hero' },
      h('div', {}, h('h1', { id: 'judul-hero' }, 'Temukan Dunia Baru ', h('em', {}, 'Lewat Buku')),
        h('p', {}, 'Baca lebih banyak, bermimpi lebih jauh, dan temukan versi terbaik dari dirimu.'),
        h('a', { class: 'btn emas', href: '#/katalog' }, 'Belanja Sekarang ›')),
      h('img', { src: 'media/hero-rak-buku.svg', alt: 'Ilustrasi deretan buku di rak', width: 400, height: 260 })),
    h('nav', { class: 'chips', 'aria-label': 'Kategori buku' }, kategori.map(k =>
      h('a', { href: `#/katalog/${encodeURIComponent(k.nama)}` }, h('span', { 'aria-hidden': 'true' }, k.ikon), k.nama))),
    h('section', { 'aria-labelledby': 'judul-pilihan' },
      SectionTitle('Buku Pilihan Untukmu', { href: '#/best-seller', teks: 'Lihat Semua ›' }),
      h('div', { class: 'grid' }, saring(buku).slice(0, 4).map(b => BookCard(b)),
        h('aside', { class: 'promo-kartu', 'aria-label': 'Promo hari ini' }, h('small', {}, 'Spesial Hari Ini'),
          h('strong', {}, 'Diskon hingga ', h('b', {}, `${maksDiskon}%`)), h('p', {}, promo[0].deskripsi),
          h('a', { class: 'btn emas', href: '#/promo' }, 'Lihat Promo')))),
    rekom,
    h('ul', { class: 'fitur' },
      h('li', {}, '🚚', h('b', {}, 'Pengiriman Cepat'), h('span', {}, 'Ke seluruh Indonesia')),
      h('li', {}, '🛡️', h('b', {}, 'Transaksi Aman'), h('span', {}, '100% terpercaya')),
      h('li', {}, '💬', h('b', {}, 'Layanan Pelanggan'), h('span', {}, 'Siap membantu 24/7'))));
}
