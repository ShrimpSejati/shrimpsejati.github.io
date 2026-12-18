import { h, rp } from '../dom.js';
import { tambahKeKeranjang, toggleWishlist, adaDiWishlist } from '../state.js';
import { tampilkanToast } from './Toast.js';
import { Modal } from './Modal.js';

export function Sampul(b, kelas = '') {
  return h('img', { class: kelas, src: b.gambar, alt: `Sampul buku ${b.judul}`, loading: 'lazy', referrerpolicy: 'no-referrer',
    onerror: e => { e.target.onerror = null; e.target.src = 'media/sampul-kosong.svg'; } });
}
export const Harga = b => h('p', { class: 'harga' }, h('strong', {}, rp(b.harga)), b.diskon ? h('s', {}, rp(b.hargaAsli)) : null);

export function tambahDenganToast(b) {
  tambahKeKeranjang(b);
  tampilkanToast(`"${b.judul}" ditambahkan ke keranjang`);
}

export function TombolWishlist(b) {
  return h('button', { class: 'wl', type: 'button', 'aria-pressed': String(adaDiWishlist(b.slug)), 'aria-label': `Wishlist: ${b.judul}`,
    onclick: e => {
      const aktif = toggleWishlist(b.slug);
      e.currentTarget.setAttribute('aria-pressed', String(aktif));
      tampilkanToast(aktif ? 'Ditambahkan ke wishlist' : 'Dihapus dari wishlist');
    } }, '♥');
}

// Lihat cepat: modal berisi ringkasan buku
function lihatCepat(b) {
  Modal({ judul: b.judul, isi: h('div', { class: 'cepat' }, Sampul(b), h('div', {}, h('p', {}, b.penulis), Harga(b), h('p', {}, b.deskripsi),
    h('p', { class: 'hint' }, `Terjual ${b.terjualLabel} · ${b.stok ? 'Stok tersedia' : 'Stok habis'}`))),
    tombol: [{ teks: 'Lihat detail', kelas: 'alt', onClick: () => { location.hash = `#/buku/${b.slug}`; } },
             ...(b.stok ? [{ teks: 'Tambah ke Keranjang', onClick: () => tambahDenganToast(b) }] : [])] });
}

// Kartu buku reusable: dipakai di beranda, katalog, best seller, promo, wishlist, dan detail (buku serupa)
export function BookCard(b, { rank } = {}) {
  return h('article', { class: 'kartu' },
    h('div', { class: 'cover' },
      h('a', { href: `#/buku/${b.slug}`, tabindex: '-1', 'aria-hidden': 'true' }, Sampul(b)),
      h('div', { class: 'lencana-baris' },
        rank ? h('span', { class: 'lencana rank' }, `#${rank}`) : null,
        b.diskon ? h('span', { class: 'lencana disk' }, `-${b.diskon}%`) : null),
      TombolWishlist(b)),
    h('h3', {}, h('a', { href: `#/buku/${b.slug}` }, b.judul)),
    h('p', { class: 'penulis' }, b.penulis),
    Harga(b),
    h('div', { class: 'aksi' },
      h('button', { class: 'btn', type: 'button', disabled: !b.stok, onclick: () => tambahDenganToast(b) }, b.stok ? 'Tambah ke Keranjang' : 'Stok habis'),
      h('button', { class: 'btn alt kecil', type: 'button', onclick: () => lihatCepat(b), 'aria-label': `Lihat cepat ${b.judul}` }, 'Lihat')));
}

export function BookGrid(list, { ranked = false } = {}) {
  return h('div', { class: 'grid' }, list.map((b, i) => BookCard(b, { rank: ranked ? i + 1 : 0 })));
}
