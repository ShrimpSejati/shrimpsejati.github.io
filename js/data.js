// Pengambilan data dummy JSON dengan fetch + async/await, plus fungsi murni untuk menyaring data.
const cache = {};
async function ambil(nama) {
  if (!cache[nama]) {
    const res = await fetch(`data/${nama}.json`);
    if (!res.ok) throw new Error(`Gagal memuat data/${nama}.json (${res.status})`);
    cache[nama] = await res.json();
  }
  return cache[nama];
}
export const getBuku = () => ambil('buku');
export const getKategori = () => ambil('kategori');
export const getPromo = () => ambil('promo');

export const URUTAN = { populer: 'Terpopuler', murah: 'Termurah', mahal: 'Termahal', diskon: 'Diskon terbesar' };
const pembanding = {
  populer: (a, b) => b.terjual - a.terjual, murah: (a, b) => a.harga - b.harga,
  mahal: (a, b) => b.harga - a.harga, diskon: (a, b) => b.diskon - a.diskon
};
export function saring(buku, { q = '', kategori = '', urut = 'populer' } = {}) {
  const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
  return buku
    .filter(b => !kategori || b.kategori === kategori)
    .filter(b => kata.every(k => `${b.judul} ${b.penulis} ${b.kategori}`.toLowerCase().includes(k)))
    .sort(pembanding[urut] ?? pembanding.populer);
}
// Rekomendasi: buku dari kategori yang ada di wishlist; jika wishlist kosong, buku terlaris
export function rekomendasi(buku, wishlist, n = 4) {
  const favorit = new Set(buku.filter(b => wishlist.includes(b.slug)).map(b => b.kategori));
  const kandidat = buku.filter(b => !wishlist.includes(b.slug) && (!favorit.size || favorit.has(b.kategori)));
  return [...kandidat].sort(pembanding.populer).slice(0, n);
}
export const serupa = (buku, b, n = 4) => saring(buku.filter(x => x.slug !== b.slug && x.kategori === b.kategori)).slice(0, n);
