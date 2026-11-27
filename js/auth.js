'use strict';
// Kredensial DEMO (bukan rahasia): tersedia untuk semua orang di README
const DEMO_USER = { username: 'peserta', password: 'buku123', nama: 'Peserta Demo' };

// Simulasi pemanggilan API login dengan async/await
async function login(username, password) {
  await delay(900);
  if (username !== DEMO_USER.username || password !== DEMO_USER.password) {
    throw new Error('Username atau kata sandi salah.');
  }
  return {
    token: `dummy-${crypto.randomUUID()}`,   // token palsu, hanya untuk belajar
    nama: DEMO_USER.nama,
    expires: Date.now() + 30 * 60 * 1000     // kedaluwarsa 30 menit
  };
}

const form = document.getElementById('formLogin');
const feedback = document.getElementById('feedback');

if (Session.get()) location.replace('peserta.html');

form.addEventListener('submit', async e => {
  e.preventDefault();
  const { username, password } = form.elements;
  feedback.className = 'msg bad';
  if (!username.value.trim() || !password.value) {
    feedback.textContent = 'Username dan kata sandi wajib diisi.';
    return;
  }
  const btn = form.querySelector('button');
  btn.disabled = true; btn.textContent = 'Memeriksa...';
  try {
    Session.set(await login(username.value.trim(), password.value));
    feedback.className = 'msg ok';
    feedback.textContent = 'Login berhasil. Mengalihkan...';
    setTimeout(() => location.assign('peserta.html'), 500);
  } catch (err) {
    feedback.textContent = err.message;
    btn.disabled = false; btn.textContent = 'Masuk';
  }
});
