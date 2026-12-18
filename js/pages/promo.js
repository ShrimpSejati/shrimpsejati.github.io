import { h } from '../dom.js';
import { getBuku, getPromo, saring } from '../data.js';
import { BookGrid } from '../components/BookCard.js';
import { SectionTitle } from '../components/SectionTitle.js';
import { EmptyState } from '../components/EmptyState.js';

export async function PromoPage() {
  const [buku, promo] = await Promise.all([getBuku(), getPromo()]);
  let aktif = promo[0];
  const daftar = h('div', { 'aria-live': 'polite' });
  const kartuPromo = promo.map(p => h('button', { class: 'promo-pilih', type: 'button', 'aria-pressed': String(p === aktif), onclick: () => { aktif = p; pilih(); } },
    h('b', {}, p.judul), h('span', {}, p.periode), h('small', {}, p.deskripsi)));

  function pilih() {
    kartuPromo.forEach((k, i) => k.setAttribute('aria-pressed', String(promo[i] === aktif)));
    const list = saring(buku, { urut: 'diskon' }).filter(b => b.diskon >= aktif.diskonMin);
    daftar.replaceChildren(SectionTitle(`${aktif.judul}: diskon ${aktif.diskonMin}% atau lebih`),
      list.length ? BookGrid(list) : EmptyState('Belum ada buku untuk promo ini.'));
  }
  pilih();
  return h('div', { class: 'halaman' }, h('h1', {}, 'Promo Spesial'), h('div', { class: 'promo-daftar' }, kartuPromo), daftar);
}
