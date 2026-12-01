'use strict';

const KEY_REGS = 'donorbuku_pendaftaran';   // localStorage: data bertahan walau browser ditutup
const KEY_SESSION = 'donorbuku_sesi';       // sessionStorage: sesi login hilang saat tab ditutup

const Store = {
  all() {
    try { return JSON.parse(localStorage.getItem(KEY_REGS)) || []; }
    catch { return []; }                    // data rusak/belum ada -> daftar kosong
  },
  save(list) { localStorage.setItem(KEY_REGS, JSON.stringify(list)); },
  remove(id) { this.save(this.all().filter(r => r.id !== id)); }
};

const Session = {
  get() {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY_SESSION));
      if (!s || !s.token || Date.now() > s.expires) { this.clear(); return null; }
      return s;
    } catch { return null; }
  },
  set(s) { sessionStorage.setItem(KEY_SESSION, JSON.stringify(s)); },
  clear() { sessionStorage.removeItem(KEY_SESSION); }
};


const CSV_KOLOM = [
  ['No', (r, i) => i + 1],
  ['Nama', r => r.nama],
  ['NIM', r => r.nim],
  ['Email', r => r.email],
  ['Nomor HP', r => r.telepon],
  ['Jenis Buku', r => r.jenis],
  ['Jumlah Buku', r => r.jumlah],
  ['Kondisi', r => r.kondisi],
  ['Tanggal Penyerahan', r => r.tanggal],
  ['Catatan', r => r.catatan],
  ['Waktu Daftar', r => r.dibuat]
];

function csvCell(nilai) {
  let s = String(nilai ?? '');
  // Cegah formula injection di Excel: teks berawalan = + - @ diberi tanda petik (nomor HP tetap utuh)
  if (/^[=+\-@\t\r]/.test(s) && !/^\+?\d[\d\s-]*$/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}


function toCsv(list) {
  const baris = list.map((r, i) => CSV_KOLOM.map(([, ambil]) => csvCell(ambil(r, i))).join(','));
  return '\uFEFF' + [CSV_KOLOM.map(([judul]) => csvCell(judul)).join(','), ...baris].join('\r\n');
}

function downloadCsv(list = Store.all()) {
  const nama = `donasi-buku-${new Date().toLocaleDateString('sv-SE')}.csv`;   // format YYYY-MM-DD
  const url = URL.createObjectURL(new Blob([toCsv(list)], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nama });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  return nama;
}

const delay = ms => new Promise(res => setTimeout(res, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = iso => new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });


function renderTable(tbody, tfootCell, { deletable = true } = {}) {
  const list = Store.all();
  // tombol unduh (CSV/Excel) nonaktif jika belum ada data
  document.querySelectorAll('[data-butuh-data]').forEach(b => { b.disabled = !list.length; });
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="${deletable ? 6 : 5}" class="empty">Belum ada pendaftaran. Isi formulir untuk menjadi donatur pertama.</td></tr>`;
    tfootCell.textContent = 'Total buku: 0';
    return list;
  }
  tbody.innerHTML = list.map(({ id, nama, jenis, jumlah, tanggal }, i) => `
    <tr><td>${i + 1}</td><td>${esc(nama)}</td><td>${esc(jenis)}</td><td>${jumlah}</td><td>${fmtDate(tanggal)}</td>
    ${deletable ? `<td><button class="del" data-id="${id}" aria-label="Hapus pendaftaran ${esc(nama)}">Hapus</button></td>` : ''}</tr>`).join('');
  tfootCell.textContent = `Total buku: ${list.reduce((n, r) => n + r.jumlah, 0)} dari ${list.length} donatur`;
  return list;
}

document.addEventListener('DOMContentLoaded', () => {
  const link = document.getElementById('authLink');
  if (link) {
    const logged = Session.get();
    link.textContent = logged ? 'Halaman Peserta' : 'Masuk';
    link.href = logged ? 'peserta.html' : 'login.html';
  }
});
