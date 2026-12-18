// Titik masuk SPA: memasang Navbar/Footer lalu menjalankan router.
import { initRouter } from './router.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';
import { HomePage } from './pages/home.js';
import { KatalogPage } from './pages/katalog.js';
import { BestSellerPage } from './pages/bestseller.js';
import { PromoPage } from './pages/promo.js';
import { DetailPage } from './pages/detail.js';
import { WishlistPage } from './pages/wishlist.js';
import { KeranjangPage } from './pages/keranjang.js';
import { CheckoutPage } from './pages/checkout.js';
import { PesananPage } from './pages/pesanan.js';
import { TentangPage } from './pages/tentang.js';
import { NotFoundPage } from './pages/notfound.js';

export const routes = [
  { path: '/', judul: 'Beranda', page: HomePage },
  { path: '/katalog', judul: 'Katalog', page: KatalogPage },
  { path: '/katalog/:kategori', judul: 'Katalog', page: KatalogPage },
  { path: '/best-seller', judul: 'Best Seller', page: BestSellerPage },
  { path: '/promo', judul: 'Promo', page: PromoPage },
  { path: '/buku/:slug', judul: 'Detail Buku', page: DetailPage },
  { path: '/wishlist', judul: 'Wishlist', page: WishlistPage },
  { path: '/keranjang', judul: 'Keranjang', page: KeranjangPage },
  { path: '/checkout', judul: 'Checkout', page: CheckoutPage },
  { path: '/pesanan', judul: 'Pesanan Saya', page: PesananPage },
  { path: '/tentang', judul: 'Tentang Kami', page: TentangPage }
];

document.getElementById('header-slot').replaceChildren(Navbar());
document.getElementById('footer-slot').replaceChildren(Footer());
initRouter({ outlet: document.getElementById('app'), routes, notFound: NotFoundPage });
