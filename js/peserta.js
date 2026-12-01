'use strict';
// Daftar jenis harus sama dengan opsi <select> di index.html (dijaga oleh tes)
const JENIS_BUKU = ['Buku pelajaran dan kuliah', 'Buku anak', 'Novel dan fiksi', 'Sains dan teknologi', 'Agama dan filsafat', 'Komik dan majalah'];

// Hitung total buku dan jumlah donatur per jenis; semua jenis ikut tampil (0 jika belum ada)
function hitungStatistik(list) {
  const peta = new Map(JENIS_BUKU.map(j => [j, { jenis: j, buku: 0, donatur: 0 }]));
  for (const r of list) {
    if (!peta.has(r.jenis)) peta.set(r.jenis, { jenis: r.jenis, buku: 0, donatur: 0 });
    const s = peta.get(r.jenis);
    s.buku += Number(r.jumlah) || 0;
    s.donatur += 1;
  }
  const hasil = [...peta.values()].sort((a, b) => b.buku - a.buku || JENIS_BUKU.indexOf(a.jenis) - JENIS_BUKU.indexOf(b.jenis));
  const maks = Math.max(0, ...hasil.map(h => h.buku));
  return hasil.map(h => ({ ...h, persen: maks ? Math.round(h.buku / maks * 100) : 0 }));   // lebar batang relatif terhadap yang terbanyak
}

function renderGrafik(list, olEl, kosongEl) {
  kosongEl.hidden = list.length > 0;
  olEl.hidden = !list.length;
  olEl.innerHTML = hitungStatistik(list).map(({ jenis, buku, donatur, persen }) => `
    <li class="bar-row${buku ? '' : ' nol'}">
      <span class="bar-label">${esc(jenis)}</span>
      <span class="bar-track" aria-hidden="true"><span class="bar-fill" style="--w:${persen}%"></span></span>
      <span class="bar-value"><strong>${buku}</strong> buku <small>${donatur} donatur</small></span>
    </li>`).join('');
}

const session = Session.get();
const guard = document.getElementById('noSession');
const content = document.getElementById('content');

if (!session) {
  // Sesi tidak tersedia atau kedaluwarsa
  guard.hidden = false;
} else {
  content.hidden = false;
  document.getElementById('salam').textContent = `Halo, ${session.nama}`;
  document.getElementById('tokenInfo').textContent =
    `Token dummy: ${session.token.slice(0, 14)}... (berlaku sampai ${new Date(session.expires).toLocaleTimeString('id-ID')})`;

  const list = renderTable(document.querySelector('#tabelPeserta tbody'), document.getElementById('totalBuku'), { deletable: false });
  const perJenis = list.reduce((acc, r) => ({ ...acc, [r.jenis]: (acc[r.jenis] ?? 0) + r.jumlah }), {});
  renderGrafik(list, document.getElementById('grafikJenis'), document.getElementById('grafikKosong'));
  document.getElementById('statDonatur').textContent = list.length;
  document.getElementById('statBuku').textContent = list.reduce((n, r) => n + r.jumlah, 0);
  document.getElementById('rincian').innerHTML = Object.entries(perJenis)
    .map(([j, n]) => `<li>${esc(j)}: <strong>${n}</strong> buku</li>`).join('') || '<li>Belum ada data.</li>';

  document.getElementById('logout').addEventListener('click', () => {
    Session.clear();
    location.replace('login.html');
  });
}
