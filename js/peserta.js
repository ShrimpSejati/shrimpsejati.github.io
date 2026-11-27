'use strict';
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
  document.getElementById('statDonatur').textContent = list.length;
  document.getElementById('statBuku').textContent = list.reduce((n, r) => n + r.jumlah, 0);
  document.getElementById('rincian').innerHTML = Object.entries(perJenis)
    .map(([j, n]) => `<li>${esc(j)}: <strong>${n}</strong> buku</li>`).join('') || '<li>Belum ada data.</li>';

  document.getElementById('logout').addEventListener('click', () => {
    Session.clear();
    location.replace('login.html');
  });
}
