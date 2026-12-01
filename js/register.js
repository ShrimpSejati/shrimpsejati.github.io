'use strict';
const form = document.getElementById('formDaftar');
const feedback = document.getElementById('feedback');
const tbody = document.querySelector('#tabelDaftar tbody');
const totalCell = document.getElementById('totalBuku');
const MAKS_BUKU = 200;

// Aturan validasi tiap kolom: mengembalikan pesan error atau '' jika valid
const rules = {
  nama: v => v.trim().length < 3 ? 'Nama lengkap minimal 3 karakter.' : /[^\p{L}\s.'-]/u.test(v) ? 'Nama hanya boleh berisi huruf.' : '',
  nim: v => !/^\d{9}$/.test(v.trim()) ? 'NIM harus 9 digit angka.' : '',
  email: v => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? 'Format email tidak valid, contoh: nama@kampus.ac.id.' : '',
  telepon: v => !/^(\+62|62|0)8\d{8,11}$/.test(v.replace(/[\s-]/g, '')) ? 'Nomor HP tidak valid, contoh: 081234567890.' : '',
  jenis: v => !v ? 'Pilih jenis buku yang akan disumbangkan.' : '',
  jumlah: v => {
    if (v.trim() === '') return 'Jumlah buku wajib diisi.';
    const n = Number(v);
    if (!Number.isInteger(n)) return 'Jumlah buku harus berupa bilangan bulat.';
    if (n <= 0) return 'Jumlah buku harus bilangan positif (minimal 1).';
    if (n > MAKS_BUKU) return `Jumlah buku maksimal ${MAKS_BUKU} per pendaftaran.`;
    return '';
  },
  kondisi: v => !v ? 'Pilih kondisi buku.' : '',
  tanggal: v => {
    if (!v) return 'Pilih tanggal penyerahan.';
    const today = new Date().toISOString().slice(0, 10);
    return v < today ? 'Tanggal tidak boleh sudah lewat.' : '';
  },
  setuju: v => !v ? 'Centang pernyataan kesediaan sebelum mengirim.' : ''
};

const getValue = name => {
  const el = form.elements[name];
  if (name === 'setuju') return el.checked;
  if (name === 'kondisi') return form.querySelector('input[name="kondisi"]:checked')?.value ?? '';
  return el.value;
};
const fieldEls = name => { const el = form.elements[name]; return el instanceof RadioNodeList ? [...el] : [el]; };

function check(name) {
  const msg = rules[name](getValue(name));
  document.getElementById(`err-${name}`).textContent = msg;
  fieldEls(name).forEach(e => { e.classList.toggle('invalid', !!msg); e.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
  return msg;
}

// Validasi saat pengguna selesai mengisi kolom
Object.keys(rules).forEach(name => {
  fieldEls(name).forEach(el => {
    el.addEventListener('change', () => check(name));
    if (el.tagName === 'INPUT' && el.type !== 'radio' && el.type !== 'checkbox') el.addEventListener('blur', () => check(name));
  });
});

// Simulasi pengiriman ke server (async)
async function kirim(data) {
  await delay(700);
  const list = Store.all();
  list.push({ id: crypto.randomUUID(), ...data, dibuat: new Date().toISOString() });
  Store.save(list);
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  feedback.className = ''; feedback.textContent = '';
  const errors = Object.keys(rules).filter(n => check(n));
  if (errors.length) {
    feedback.className = 'msg bad';
    feedback.textContent = `Pendaftaran belum terkirim: ada ${errors.length} kolom yang perlu diperbaiki.`;
    fieldEls(errors[0])[0].focus();
    return;
  }
  const { nama, nim, email, telepon, jenis, jumlah, tanggal, catatan } = form.elements;
  const data = {
    nama: nama.value.trim(), nim: nim.value.trim(), email: email.value.trim(), telepon: telepon.value.trim(),
    jenis: jenis.value, jumlah: Number(jumlah.value), kondisi: getValue('kondisi'),
    tanggal: tanggal.value, catatan: catatan.value.trim()
  };
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Mengirim...';
  try {
    await kirim(data);
    feedback.className = 'msg ok';
    feedback.textContent = `Terima kasih, ${data.nama}! ${data.jumlah} buku "${data.jenis}" tercatat untuk diserahkan pada ${fmtDate(data.tanggal)}.`;
    form.reset();
    renderTable(tbody, totalCell);
  } catch {
    feedback.className = 'msg bad';
    feedback.textContent = 'Terjadi kesalahan saat menyimpan data. Coba lagi.';
  } finally {
    btn.disabled = false; btn.textContent = 'Kirim pendaftaran';
  }
});

form.addEventListener('reset', () => {
  document.querySelectorAll('.error').forEach(p => p.textContent = '');
  form.querySelectorAll('.invalid').forEach(e => e.classList.remove('invalid'));
});

tbody.addEventListener('click', e => {
  const id = e.target.dataset.id;
  if (id && confirm('Hapus pendaftaran ini?')) { Store.remove(id); renderTable(tbody, totalCell); }
});

form.elements.tanggal.min = new Date().toISOString().slice(0, 10);
renderTable(tbody, totalCell);

// Unduh riwayat donasi sebagai CSV
const csvBtn = document.getElementById('unduhCsv');
const csvStatus = document.getElementById('csvStatus');
csvBtn.addEventListener('click', () => {
  const list = Store.all();
  if (!list.length) { csvStatus.textContent = 'Belum ada data untuk diunduh.'; return; }
  csvStatus.textContent = `${downloadCsv(list)} diunduh (${list.length} baris data).`;
});

// Unduh riwayat donasi sebagai file Excel (.xlsx)
document.getElementById('unduhXlsx').addEventListener('click', () => {
  const list = Store.all();
  if (!list.length) { csvStatus.textContent = 'Belum ada data untuk diunduh.'; return; }
  csvStatus.textContent = `${downloadXlsx(list)} diunduh (${list.length} baris data).`;
});
