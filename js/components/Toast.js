import { h } from '../dom.js';

let el, timer;
// Notifikasi singkat di bawah layar; dipakai oleh kartu buku, keranjang, wishlist, dan checkout
export function tampilkanToast(pesan) {
  if (!el) { el = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(el); }
  el.textContent = pesan;
  el.classList.add('aktif');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('aktif'), 2200);
}
