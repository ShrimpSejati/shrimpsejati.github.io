// Aturan validasi form: fungsi murni, mengembalikan pesan kesalahan atau '' jika valid.
const fmt = d => d.toLocaleDateString('sv-SE');          // YYYY-MM-DD (zona waktu lokal)
export function rentangTanggal(hariIni = new Date()) {
  const maks = new Date(hariIni); maks.setDate(maks.getDate() + 14);
  return { min: fmt(hariIni), max: fmt(maks) };
}
export const aturan = {
  nama: v => v.trim().length < 3 ? 'Nama lengkap minimal 3 karakter.' : '',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Format email tidak valid, contoh: nama@email.com.',
  hp: v => /^(\+62|62|0)8\d{8,11}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Nomor HP tidak valid, contoh: 081234567890.',
  alamat: v => v.trim().length < 10 ? 'Alamat minimal 10 karakter (jalan, nomor, kelurahan).' : '',
  provinsi: v => v.trim() ? '' : 'Provinsi wajib diisi.',
  kota: v => v.trim() ? '' : 'Kota/kabupaten wajib diisi.',
  tanggal: (v, hariIni = new Date()) => {
    if (!v) return 'Tanggal pengiriman wajib dipilih.';
    const { min, max } = rentangTanggal(hariIni);
    return v < min || v > max ? 'Pilih tanggal dari hari ini sampai 14 hari ke depan.' : '';
  }
};
