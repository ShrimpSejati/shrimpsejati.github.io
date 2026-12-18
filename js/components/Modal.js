import { h } from '../dom.js';

// Dialog modal reusable: Modal({ judul, isi, tombol: [{ teks, kelas, onClick }] }) -> { tutup }
export function Modal({ judul, isi, tombol = [] }) {
  const sebelumnya = document.activeElement;
  const idJudul = 'judul-modal-' + Math.random().toString(36).slice(2, 7);
  const tutup = () => {
    latar.remove();
    document.removeEventListener('keydown', onKey);
    sebelumnya?.focus?.();
  };
  const onKey = e => { if (e.key === 'Escape') tutup(); };
  const kotak = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': idJudul },
    h('div', { class: 'modal-kepala' }, h('h2', { id: idJudul }, judul),
      h('button', { class: 'tutup', type: 'button', 'aria-label': 'Tutup', onclick: tutup }, '×')),
    h('div', { class: 'modal-isi' }, isi),
    tombol.length ? h('div', { class: 'modal-aksi' }, tombol.map(t =>
      h('button', { class: `btn ${t.kelas ?? ''}`, type: 'button', onclick: () => { t.onClick?.(); tutup(); } }, t.teks))) : null);
  const latar = h('div', { class: 'modal-latar', onclick: e => { if (e.target === latar) tutup(); } }, kotak);
  document.body.append(latar);
  document.addEventListener('keydown', onKey);
  kotak.querySelector('button.btn, .tutup').focus();
  return { tutup };
}
