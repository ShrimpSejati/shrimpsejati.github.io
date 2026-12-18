// State aplikasi (object) yang dipersist ke Local Storage. Perubahan memberi tahu semua pelanggan (one-way binding).
export const KUNCI = 'booknest_state_v1';
export const ONGKIR = 15000;

const awal = () => ({ keranjang: [], wishlist: [], pesanan: [], profil: {}, filter: { kategori: '', urut: 'populer', q: '' } });
const pendengar = new Set();

function muat() {
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI)) ?? {};
    return { ...awal(), ...s, filter: { ...awal().filter, ...s.filter, q: '' } };   // kata pencarian tidak diingat
  } catch { return awal(); }
}
let state = muat();

const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(state)); } catch { /* penyimpanan penuh/diblokir */ } };
export const getState = () => state;
export const muatUlang = () => { state = muat(); pendengar.forEach(fn => fn(state)); };
export function subscribe(fn) { pendengar.add(fn); return () => pendengar.delete(fn); }
export function setState(perubahan) {
  state = { ...state, ...perubahan };   // properti yang tidak berubah tetap memakai referensi lama
  simpan();
  pendengar.forEach(fn => fn(state));
}

// ---------- Turunan ----------
export const jumlahKeranjang = (s = state) => s.keranjang.reduce((n, i) => n + i.qty, 0);
export const subtotal = (s = state) => s.keranjang.reduce((n, i) => n + i.harga * i.qty, 0);
export const adaDiWishlist = slug => state.wishlist.includes(slug);

// ---------- Aksi ----------
export function tambahKeKeranjang(b) {
  const ada = state.keranjang.some(i => i.slug === b.slug);
  setState({ keranjang: ada
    ? state.keranjang.map(i => i.slug === b.slug ? { ...i, qty: i.qty + 1 } : i)
    : [...state.keranjang, { slug: b.slug, judul: b.judul, penulis: b.penulis, gambar: b.gambar, harga: b.harga, qty: 1 }] });
}
export const ubahJumlah = (slug, delta) =>
  setState({ keranjang: state.keranjang.map(i => i.slug === slug ? { ...i, qty: Math.max(1, i.qty + delta) } : i) });
export const hapusDariKeranjang = slug => setState({ keranjang: state.keranjang.filter(i => i.slug !== slug) });
export function toggleWishlist(slug) {
  const aktif = !adaDiWishlist(slug);
  setState({ wishlist: aktif ? [...state.wishlist, slug] : state.wishlist.filter(s => s !== slug) });
  return aktif;
}
export const setFilter = patch => setState({ filter: { ...state.filter, ...patch } });
export function buatPesanan(profil, bayar, tanggalKirim) {
  const pesanan = { id: 'BK' + Date.now(), tanggal: new Date().toLocaleString('id-ID'), tanggalKirim, items: state.keranjang,
    total: subtotal() + ONGKIR, bayar, status: 'Diproses' };
  setState({ pesanan: [pesanan, ...state.pesanan], keranjang: [], profil });
  return pesanan;
}
export const batalkanPesanan = id =>
  setState({ pesanan: state.pesanan.map(p => p.id === id ? { ...p, status: 'Dibatalkan' } : p) });
