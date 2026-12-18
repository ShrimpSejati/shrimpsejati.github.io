import { h } from '../dom.js';
import { subscribe, getState, jumlahKeranjang } from '../state.js';

const MENU = [['#/', 'Beranda'], ['#/katalog', 'Katalog'], ['#/best-seller', 'Best Seller'], ['#/promo', 'Promo'], ['#/tentang', 'Tentang Kami']];

export function Navbar() {
  const badgeKeranjang = h('span', { class: 'badge' });
  const badgeWishlist = h('span', { class: 'badge' });
  const tautan = MENU.map(([href, teks]) => h('a', { href }, teks));
  const daftar = h('ul', { id: 'menu-utama' }, tautan.map(a => h('li', {}, a)));
  const hamburger = h('button', { class: 'hamburger', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'menu-utama', 'aria-label': 'Buka menu',
    onclick: () => {
      const buka = daftar.classList.toggle('buka');
      hamburger.setAttribute('aria-expanded', String(buka));
    } }, '☰');
  const input = h('input', { id: 'cari-nav', type: 'search', placeholder: 'Cari buku favoritmu...' });
  const formCari = h('form', { class: 'cari', role: 'search', onsubmit: e => {
    e.preventDefault();
    location.hash = `#/katalog?q=${encodeURIComponent(input.value.trim())}`;
    input.value = '';
  } }, h('label', { for: 'cari-nav', class: 'sr' }, 'Cari buku'), input, h('button', { type: 'submit', 'aria-label': 'Cari' }, '🔍'));
  const linkWishlist = h('a', { class: 'ikon', href: '#/wishlist' }, '♥', badgeWishlist);
  const linkKeranjang = h('a', { class: 'ikon', href: '#/keranjang' }, '🛒', badgeKeranjang);
  const linkAkun = h('a', { class: 'ikon', href: '#/pesanan', 'aria-label': 'Pesanan saya' }, '👤');

  // One-way binding: tampilan lencana mengikuti state
  function perbarui(s = getState()) {
    const k = jumlahKeranjang(s), w = s.wishlist.length;
    badgeKeranjang.textContent = k; badgeKeranjang.hidden = !k;
    badgeWishlist.textContent = w; badgeWishlist.hidden = !w;
    linkKeranjang.setAttribute('aria-label', `Keranjang, ${k} item`);
    linkWishlist.setAttribute('aria-label', `Wishlist, ${w} buku`);
  }
  function tandaiAktif() {
    const path = location.hash.replace(/^#/, '').split('?')[0] || '/';
    tautan.forEach(a => {
      const href = a.getAttribute('href').slice(1);
      const aktif = href === '/' ? path === '/' : path.startsWith(href);
      aktif ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    daftar.classList.remove('buka');
    hamburger.setAttribute('aria-expanded', 'false');
  }
  subscribe(perbarui);
  window.addEventListener('hashchange', tandaiAktif);
  perbarui(); tandaiAktif();

  return h('header', { class: 'top' }, h('div', { class: 'wrap bar' },
    h('a', { class: 'logo', href: '#/' }, h('img', { src: 'media/logo-booknest.svg', alt: '', width: 28, height: 28 }), 'BookNest'),
    h('nav', { 'aria-label': 'Navigasi utama' }, daftar), formCari, linkWishlist, linkKeranjang, linkAkun, hamburger));
}
