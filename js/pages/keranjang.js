import { h, rp } from '../dom.js';
import { getState, subtotal, ubahJumlah, hapusDariKeranjang, ONGKIR } from '../state.js';
import { EmptyState } from '../components/EmptyState.js';
import { Modal } from '../components/Modal.js';
import { tampilkanToast } from '../components/Toast.js';
import { Sampul } from '../components/BookCard.js';

export async function KeranjangPage(ctx) {
  const isi = h('div', {});

  function konfirmasiHapus(item) {
    Modal({ judul: 'Hapus dari keranjang?', isi: h('p', {}, `"${item.judul}" akan dihapus dari keranjang.`),
      tombol: [{ teks: 'Batal', kelas: 'alt' }, { teks: 'Hapus', onClick: () => { hapusDariKeranjang(item.slug); tampilkanToast('Buku dihapus dari keranjang'); } }] });
  }

  function render() {
    const fokus = document.activeElement?.dataset?.fokus;      // pertahankan fokus keyboard setelah render ulang
    const { keranjang } = getState();
    if (!keranjang.length) {
      isi.replaceChildren(EmptyState('Keranjang masih kosong.', { href: '#/katalog', teks: 'Cari buku' }));
      return;
    }
    const sub = subtotal();
    const tombolQty = (item, d, teks, label) => h('button', { type: 'button', 'data-fokus': `${d}-${item.slug}`, 'aria-label': `${label} ${item.judul}`, onclick: () => ubahJumlah(item.slug, d) }, teks);
    isi.replaceChildren(h('div', { class: 'dua balik' },
      h('div', { class: 'tabel' }, h('table', {}, h('caption', { class: 'sr' }, 'Isi keranjang belanja'),
        h('thead', {}, h('tr', {}, ['Produk', 'Harga', 'Jumlah', 'Subtotal', ''].map(t => h('th', { scope: 'col' }, t)))),
        h('tbody', {}, keranjang.map(i => h('tr', {},
          h('td', { class: 'prod' }, Sampul(i), h('span', {}, h('b', {}, i.judul), h('br'), i.penulis)),
          h('td', {}, rp(i.harga)),
          h('td', { class: 'qty' }, tombolQty(i, -1, '−', 'Kurangi'), h('span', { 'aria-label': `Jumlah ${i.qty}` }, String(i.qty)), tombolQty(i, 1, '+', 'Tambah')),
          h('td', {}, rp(i.harga * i.qty)),
          h('td', {}, h('button', { class: 'x', type: 'button', 'data-fokus': `hapus-${i.slug}`, 'aria-label': `Hapus ${i.judul}`, onclick: () => konfirmasiHapus(i) }, '🗑'))))))),
      h('aside', { class: 'ringkas' }, h('h2', {}, 'Ringkasan Belanja'),
        h('p', {}, h('span', {}, 'Subtotal'), h('span', {}, rp(sub))), h('p', {}, h('span', {}, 'Ongkir'), h('span', {}, rp(ONGKIR))),
        h('p', { class: 'tot' }, h('span', {}, 'Total'), h('span', {}, rp(sub + ONGKIR))),
        h('a', { class: 'btn penuh', href: '#/checkout' }, 'Checkout →'))));
    if (fokus) isi.querySelector(`[data-fokus="${fokus}"]`)?.focus();
  }
  render();
  ctx.bind(s => s.keranjang, render);          // one-way binding: keranjang -> tampilan
  return h('div', { class: 'halaman' }, h('h1', {}, 'Keranjang Belanja'), isi);
}
