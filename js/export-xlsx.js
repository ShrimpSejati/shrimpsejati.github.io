'use strict';
// Ekspor ke file Excel (.xlsx) tanpa library: .xlsx adalah ZIP berisi XML.
// Hasilnya sudah berformat: judul, header berwarna, border, lebar kolom, tanggal asli,
// filter, baris header beku, dan baris total otomatis (rumus SUM).

const XLSX_KOLOM = [
  { judul: 'No',                 lebar: 6,  tipe: 'n', gaya: 5, nilai: (r, i) => i + 1 },
  { judul: 'Nama',               lebar: 24, tipe: 's', gaya: 4, nilai: r => r.nama },
  { judul: 'NIM',                lebar: 14, tipe: 's', gaya: 5, nilai: r => r.nim },       // teks agar angka 0 di depan tidak hilang
  { judul: 'Email',              lebar: 28, tipe: 's', gaya: 4, nilai: r => r.email },
  { judul: 'Nomor HP',           lebar: 16, tipe: 's', gaya: 5, nilai: r => r.telepon },
  { judul: 'Jenis Buku',         lebar: 26, tipe: 's', gaya: 4, nilai: r => r.jenis },
  { judul: 'Jumlah Buku',        lebar: 14, tipe: 'n', gaya: 5, nilai: r => r.jumlah },
  { judul: 'Kondisi',            lebar: 14, tipe: 's', gaya: 5, nilai: r => r.kondisi },
  { judul: 'Tanggal Penyerahan', lebar: 20, tipe: 'n', gaya: 6, nilai: r => serialTanggal(r.tanggal) },
  { judul: 'Catatan',            lebar: 36, tipe: 's', gaya: 4, nilai: r => r.catatan },
  { judul: 'Waktu Daftar',       lebar: 18, tipe: 'n', gaya: 7, nilai: r => serialWaktu(r.dibuat) }
];
const KOLOM_JUMLAH = 6;                                   // indeks kolom "Jumlah Buku" (G)
const HEADER_ROW = 3;

const xmlEsc = s => String(s ?? '')
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const huruf = i => String.fromCharCode(65 + i);          // 0 -> A (cukup untuk <= 26 kolom)

// Excel menyimpan tanggal sebagai jumlah hari sejak 30 Des 1899
const EPOCH_EXCEL = Date.UTC(1899, 11, 30);
function serialTanggal(iso) {
  const [y, m, d] = String(iso ?? '').split('-').map(Number);
  return y && m && d ? (Date.UTC(y, m - 1, d) - EPOCH_EXCEL) / 864e5 : null;
}
function serialWaktu(iso) {
  const t = new Date(iso);
  return isNaN(t) ? null : (t.getTime() - t.getTimezoneOffset() * 6e4 - EPOCH_EXCEL) / 864e5;
}

function sel(ref, tipe, gaya, nilai) {
  if (nilai === null || nilai === undefined || nilai === '') return `<c r="${ref}" s="${gaya}"/>`;
  if (tipe === 's') return `<c r="${ref}" s="${gaya}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(nilai)}</t></is></c>`;
  return `<c r="${ref}" s="${gaya}"><v>${nilai}</v></c>`;
}

const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="d mmmm yyyy"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy hh:mm"/></numFmts>
<fonts count="5">
<font><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
<font><b/><sz val="16"/><color rgb="FF174E43"/><name val="Calibri"/></font>
<font><i/><sz val="10"/><color rgb="FF6E7D76"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FF174E43"/><name val="Calibri"/></font>
</fonts>
<fills count="4">
<fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF174E43"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE8F0E9"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FFCBD9CE"/></left><right style="thin"><color rgb="FFCBD9CE"/></right><top style="thin"><color rgb="FFCBD9CE"/></top><bottom style="thin"><color rgb="FFCBD9CE"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="10">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>
<xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

// Susun isi file .xlsx sebagai pasangan { nama-berkas: teks-XML }
function buildXlsxFiles(list) {
  const n = list.length, nk = XLSX_KOLOM.length, akhir = huruf(nk - 1);
  const total = list.reduce((s, r) => s + (Number(r.jumlah) || 0), 0);
  const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const rows = [];

  rows.push(`<row r="1" ht="30" customHeight="1">${sel('A1', 's', 1, 'Daftar Donatur Donor Buku')}</row>`);
  rows.push(`<row r="2">${sel('A2', 's', 2, `Diekspor ${tgl}  |  ${n} donatur  |  ${total} buku`)}</row>`);
  rows.push(`<row r="${HEADER_ROW}" ht="28" customHeight="1">${XLSX_KOLOM.map((k, c) => sel(`${huruf(c)}${HEADER_ROW}`, 's', 3, k.judul)).join('')}</row>`);
  list.forEach((r, i) => {
    const no = HEADER_ROW + 1 + i;
    rows.push(`<row r="${no}">${XLSX_KOLOM.map((k, c) => sel(`${huruf(c)}${no}`, k.tipe, k.gaya, k.nilai(r, i))).join('')}</row>`);
  });

  const merges = [`A1:${akhir}1`, `A2:${akhir}2`];
  if (n) {
    const t = HEADER_ROW + n + 1, kolJ = huruf(KOLOM_JUMLAH);
    const sel8 = c => sel(`${huruf(c)}${t}`, 's', 8, null);
    const cells = XLSX_KOLOM.map((_, c) =>
      c === 0 ? sel(`A${t}`, 's', 8, 'Total buku')
      : c === KOLOM_JUMLAH ? `<c r="${kolJ}${t}" s="9"><f>SUM(${kolJ}${HEADER_ROW + 1}:${kolJ}${t - 1})</f><v>${total}</v></c>`
      : sel8(c));
    rows.push(`<row r="${t}" ht="24" customHeight="1">${cells.join('')}</row>`);
    merges.push(`A${t}:${huruf(KOLOM_JUMLAH - 1)}${t}`);
  }

  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="${HEADER_ROW}" topLeftCell="A${HEADER_ROW + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${HEADER_ROW + 1}" sqref="A${HEADER_ROW + 1}"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="18"/>
<cols>${XLSX_KOLOM.map((k, c) => `<col min="${c + 1}" max="${c + 1}" width="${k.lebar}" customWidth="1"/>`).join('')}</cols>
<sheetData>${rows.join('')}</sheetData>
${n ? `<autoFilter ref="A${HEADER_ROW}:${akhir}${HEADER_ROW + n}"/>` : ''}
<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  return {
    '[Content_Types].xml': X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    '_rels/.rels': X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Donasi Buku" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    'xl/styles.xml': STYLES_XML,
    'xl/worksheets/sheet1.xml': sheet
  };
}

// ---------- Pembuat ZIP sederhana (tanpa kompresi) ----------
const CRC_TABEL = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
const crc32 = bytes => { let c = 0xFFFFFFFF; for (const b of bytes) c = CRC_TABEL[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

function zipStore(berkas, mime) {
  const enc = new TextEncoder(), isi = [], pusat = [];
  const now = new Date();
  const waktu = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const tanggal = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  let offset = 0;
  for (const [nama, teks] of Object.entries(berkas)) {
    const nm = enc.encode(nama), data = enc.encode(teks), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
    lh.setUint16(10, waktu, true); lh.setUint16(12, tanggal, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nm.length, true);
    isi.push(new Uint8Array(lh.buffer), nm, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(12, waktu, true); ch.setUint16(14, tanggal, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nm.length, true);
    ch.setUint32(42, offset, true);
    pusat.push(new Uint8Array(ch.buffer), nm);
    offset += 30 + nm.length + data.length;
  }
  const ukuranPusat = pusat.reduce((s, p) => s + p.length, 0), jumlah = Object.keys(berkas).length;
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, jumlah, true); end.setUint16(10, jumlah, true);
  end.setUint32(12, ukuranPusat, true); end.setUint32(16, offset, true);
  return new Blob([...isi, ...pusat, new Uint8Array(end.buffer)], { type: mime });
}

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function downloadXlsx(list = Store.all()) {
  const nama = `donasi-buku-${new Date().toLocaleDateString('sv-SE')}.xlsx`;   // YYYY-MM-DD
  const url = URL.createObjectURL(zipStore(buildXlsxFiles(list), MIME_XLSX));
  const a = Object.assign(document.createElement('a'), { href: url, download: nama });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  return nama;
}
