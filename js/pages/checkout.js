import { h, rp } from '../dom.js';
import { getState, subtotal, buatPesanan, ONGKIR } from '../state.js';
import { aturan, rentangTanggal } from '../validasi.js';
import { EmptyState } from '../components/EmptyState.js';
import { Modal } from '../components/Modal.js';

const BAYAR = ['Transfer Bank', 'E-Wallet (GoPay, OVO, DANA)', 'Kartu Kredit / Debit', 'COD (Bayar di Tempat)'];
const KOLOM = [['nama', 'Nama lengkap', 'text', 'name'], ['email', 'Email', 'email', 'email'], ['hp', 'Nomor HP', 'tel', 'tel'],
  ['alamat', 'Alamat lengkap', 'textarea', 'street-address'], ['provinsi', 'Provinsi', 'text', 'address-level1'], ['kota', 'Kota/Kabupaten', 'text', 'address-level2']];

export async function CheckoutPage() {
  const { keranjang, profil } = getState();
  if (!keranjang.length) return EmptyState('Keranjang masih kosong, belum ada yang bisa di-checkout.', { href: '#/katalog', teks: 'Cari buku' });
  const { min, max } = rentangTanggal();
  const pesanGalat = h('div', { id: 'galat', role: 'alert' });

  const kontrol = KOLOM.map(([nama, label, tipe, ac]) => {
    const props = { id: nama, name: nama, autocomplete: ac, 'aria-describedby': `err-${nama}`, value: profil[nama] ?? '' };
    const el = tipe === 'textarea' ? h('textarea', { ...props, rows: 2 }) : h('input', { ...props, type: tipe });
    return h('div', { class: 'field' }, h('label', { for: nama }, label), el, h('p', { class: 'error', id: `err-${nama}` }));
  });
  const tanggal = h('input', { id: 'tanggal', name: 'tanggal', type: 'date', min, max, 'aria-describedby': 'err-tanggal' });
  const bayar = h('fieldset', { class: 'field' }, h('legend', {}, 'Metode pembayaran'),
    BAYAR.map((m, i) => h('label', { class: 'opt' }, h('input', { type: 'radio', name: 'bayar', value: m, checked: i === 0 }), m)));
  const form = h('form', { class: 'kotak', novalidate: true }, h('h2', {}, 'Informasi Pengiriman'), kontrol,
    h('div', { class: 'field' }, h('label', { for: 'tanggal' }, `Tanggal pengiriman (${min} s.d. ${max})`), tanggal, h('p', { class: 'error', id: 'err-tanggal' })),
    bayar, pesanGalat, h('button', { class: 'btn penuh', type: 'submit' }, `Bayar Sekarang · ${rp(subtotal() + ONGKIR)}`));

  const periksa = nama => {
    const el = form.elements[nama];
    const msg = aturan[nama](el.value);
    form.querySelector(`#err-${nama}`).textContent = msg;
    el.classList.toggle('invalid', !!msg);
    el.setAttribute('aria-invalid', String(!!msg));
    return msg;
  };
  [...KOLOM.map(k => k[0]), 'tanggal'].forEach(n => form.elements[n].addEventListener('blur', () => periksa(n)));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const salah = [...KOLOM.map(k => k[0]), 'tanggal'].filter(periksa);
    if (salah.length) {
      pesanGalat.className = 'msg bad';
      pesanGalat.textContent = `Pesanan belum dikirim: ${salah.length} kolom perlu diperbaiki.`;
      form.elements[salah[0]].focus();
      return;
    }
    const v = Object.fromEntries(new FormData(form));
    const p = buatPesanan({ nama: v.nama.trim(), email: v.email.trim(), hp: v.hp.trim(), alamat: v.alamat.trim(), provinsi: v.provinsi.trim(), kota: v.kota.trim() }, v.bayar, v.tanggal);
    Modal({ judul: 'Pesanan berhasil', isi: h('p', {}, `Pesanan ${p.id} dibuat (simulasi). Total ${rp(p.total)}, dikirim ${v.tanggal}.`),
      tombol: [{ teks: 'Lihat Pesanan Saya', onClick: () => { location.hash = '#/pesanan'; } }] });
  });

  return h('div', { class: 'halaman' }, h('h1', {}, 'Checkout'), form);
}
