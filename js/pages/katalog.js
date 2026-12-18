import { h } from '../dom.js';
import { getBuku, getKategori, saring, URUTAN } from '../data.js';
import { getState, setFilter } from '../state.js';
import { BookGrid } from '../components/BookCard.js';
import { EmptyState } from '../components/EmptyState.js';

export async function KatalogPage(ctx) {
  const [buku, kategori] = await Promise.all([getBuku(), getKategori()]);
  if (ctx.params.kategori) setFilter({ kategori: ctx.params.kategori });     // #/katalog/Novel
  if (ctx.query.q !== undefined) setFilter({ q: ctx.query.q });              // #/katalog?q=atomic
  const f = () => getState().filter;

  // Two-way binding: input -> state (oninput), state -> input (ctx.bind di bawah)
  const input = h('input', { id: 'q', type: 'search', value: f().q, placeholder: 'Judul, penulis, atau kategori', oninput: e => setFilter({ q: e.target.value }) });
  const pilihKategori = h('select', { id: 'kategori', onchange: e => setFilter({ kategori: e.target.value }) },
    h('option', { value: '' }, 'Semua kategori'), kategori.map(k => h('option', { value: k.nama }, k.nama)));
  const pilihUrut = h('select', { id: 'urut', onchange: e => setFilter({ urut: e.target.value }) },
    Object.entries(URUTAN).map(([v, t]) => h('option', { value: v }, t)));
  const reset = h('button', { class: 'btn alt kecil', type: 'button', onclick: () => setFilter({ q: '', kategori: '', urut: 'populer' }) }, 'Atur ulang');
  const hasil = h('div', { 'aria-live': 'polite' });

  function sinkron() {
    const { q, kategori: kat, urut } = f();
    if (input.value !== q) input.value = q;
    pilihKategori.value = kat; pilihUrut.value = urut;
    const list = saring(buku, f());
    hasil.replaceChildren(h('p', { class: 'hint' }, `${list.length} buku ditemukan`),
      list.length ? BookGrid(list) : EmptyState('Tidak ada buku yang cocok dengan pencarianmu.', { href: '#/katalog', teks: 'Lihat semua buku' }));
  }
  sinkron();
  ctx.bind(s => s.filter, sinkron);

  return h('div', { class: 'halaman' }, h('h1', {}, 'Katalog Buku'),
    h('form', { class: 'filter', role: 'search', onsubmit: e => e.preventDefault() },
      h('div', { class: 'field' }, h('label', { for: 'q' }, 'Cari buku'), input),
      h('div', { class: 'field' }, h('label', { for: 'kategori' }, 'Kategori'), pilihKategori),
      h('div', { class: 'field' }, h('label', { for: 'urut' }, 'Urutkan'), pilihUrut), reset),
    hasil);
}
