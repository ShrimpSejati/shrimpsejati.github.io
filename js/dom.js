// Pembantu pembuat elemen DOM: h('div', { class: 'x', onclick: fn }, 'teks', elemenAnak)
export function h(tag, attrs = {}, ...anak) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k in el && !k.includes('-')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...anak.flat(Infinity).filter(a => a != null && a !== false));
  return el;
}
export const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
