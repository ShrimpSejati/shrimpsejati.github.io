import { h, rp } from '../dom.js';
import { getState, batalkanPesanan } from '../state.js';
import { EmptyState } from '../components/EmptyState.js';
import { Modal } from '../components/Modal.js';

const TAB = ['Semua', 'Diproses', 'Dibatalkan'];

export async function PesananPage(ctx) {
  let tab = 'Semua';
  const isi = h('div', {});
  const tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': 'Filter status pesanan' }, TAB.map(t =>
    h('button', { type: 'button', 'aria-pressed': String(t === tab), onclick: () => { tab = t; render(); } }, t)));

  function batal(p) {
    Modal({ judul: 'Batalkan pesanan?', isi: h('p', {}, `Pesanan ${p.id} akan dibatalkan.`),
      tombol: [{ teks: 'Kembali', kelas: 'alt' }, { teks: 'Batalkan pesanan', onClick: () => batalkanPesanan(p.id) }] });
  }
  function render() {
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(TAB[i] === tab)));
    const { pesanan } = getState();
    const list = pesanan.filter(p => tab === 'Semua' || p.status === tab);
    isi.replaceChildren(...(list.length ? list.map(p => h('article', { class: 'pesanan' },
      h('div', {}, h('b', {}, `#${p.id}`), h('span', { class: 'hint' }, p.tanggal)), h('span', { class: `status ${p.status}` }, p.status),
      h('p', {}, p.items.map(i => `${i.judul} ×${i.qty}`).join(', ')),
      h('p', {}, h('b', {}, rp(p.total)), ` · ${p.bayar} · kirim ${p.tanggalKirim}`),
      p.status === 'Diproses' ? h('button', { class: 'btn alt kecil', type: 'button', onclick: () => batal(p) }, 'Batalkan') : null))
      : [EmptyState('Belum ada pesanan.', { href: '#/katalog', teks: 'Mulai belanja' })]));
  }
  render();
  ctx.bind(s => s.pesanan, render);
  const nama = getState().profil.nama;
  return h('div', { class: 'halaman' }, h('h1', {}, 'Pesanan Saya'), h('p', { class: 'hint' }, nama ? `Halo, ${nama}.` : 'Data pengiriman akan terisi setelah checkout pertama.'), tabs, isi);
}
