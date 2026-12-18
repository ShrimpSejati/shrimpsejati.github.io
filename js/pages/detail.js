import { h } from '../dom.js';
import { getBuku, serupa } from '../data.js';
import { adaDiWishlist, toggleWishlist } from '../state.js';
import { BookGrid, Sampul, Harga, tambahDenganToast } from '../components/BookCard.js';
import { SectionTitle } from '../components/SectionTitle.js';
import { EmptyState } from '../components/EmptyState.js';
import { tampilkanToast } from '../components/Toast.js';

export async function DetailPage(ctx) {
  const buku = await getBuku();
  const b = buku.find(x => x.slug === ctx.params.slug);
  if (!b) return EmptyState('Buku tidak ditemukan.', { href: '#/katalog', teks: 'Ke katalog' });

  const labelWl = () => (adaDiWishlist(b.slug) ? '♥ Ada di Wishlist' : '♡ Simpan ke Wishlist');
  const wl = h('button', { class: 'btn alt', type: 'button', 'aria-pressed': String(adaDiWishlist(b.slug)), onclick: () => {
    const aktif = toggleWishlist(b.slug);
    wl.textContent = labelWl(); wl.setAttribute('aria-pressed', String(aktif));
    tampilkanToast(aktif ? 'Ditambahkan ke wishlist' : 'Dihapus dari wishlist');
  } }, labelWl());

  return h('div', { class: 'halaman' },
    h('a', { class: 'hint', href: '#/katalog' }, '‹ Kembali ke katalog'),
    h('article', { class: 'detail' },
      h('div', { class: 'cover besar' }, Sampul(b)),
      h('div', {}, h('h1', {}, b.judul), h('p', {}, `oleh ${b.penulis}`), Harga(b),
        h('p', {}, b.deskripsi),
        h('dl', {}, h('dt', {}, 'Kategori'), h('dd', {}, h('a', { href: `#/katalog/${encodeURIComponent(b.kategori)}` }, b.kategori)),
          h('dt', {}, 'ISBN'), h('dd', {}, b.isbn), h('dt', {}, 'Terjual'), h('dd', {}, b.terjualLabel),
          h('dt', {}, 'Stok'), h('dd', {}, b.stok ? 'Tersedia' : 'Habis')),
        h('p', { class: 'aksi-baris' },
          h('button', { class: 'btn', type: 'button', disabled: !b.stok, onclick: () => tambahDenganToast(b) }, b.stok ? 'Tambah ke Keranjang' : 'Stok habis'), wl,
          h('a', { class: 'btn alt', href: b.urlGramedia, target: '_blank', rel: 'noopener' }, 'Lihat di Gramedia')))),
    SectionTitle('Buku Serupa'), BookGrid(serupa(buku, b)));
}
