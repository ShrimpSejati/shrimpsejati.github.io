# Rak Bersama - Portal Donor Buku Kampus

## Identitas
- **Nama:** : I Kadek Gede Hari Anggara
- **NIM:** : 240040050
- **Kelas:** : CA254
- **Variasi tugas:** Kegiatan donor buku

## Deskripsi
Situs statis untuk informasi dan pendaftaran kegiatan donor buku kampus. Peserta memilih jenis buku yang disumbangkan dan mengisi jumlah buku (bilangan bulat positif). Dibuat dengan HTML, CSS, dan JavaScript native tanpa backend.

## Fitur
- Informasi kegiatan: tentang acara, jenis buku, jadwal, dan lokasi (HTML semantik, navigasi, ilustrasi SVG)
- Form pendaftaran dengan input teks, email, tel, select jenis buku, number jumlah buku, radio, date, textarea, checkbox
- Validasi sisi klien: kolom wajib, format email/HP/NIM, **jumlah buku harus bilangan bulat positif (1-200)**, tanggal tidak boleh lampau
- Data pendaftaran tampil di tabel (localStorage), dapat dihapus
- Login simulasi (async/await), token dummy di sessionStorage, logout, penanganan sesi kosong/kedaluwarsa
- Halaman peserta berisi ringkasan dan rincian buku per jenis
- Responsif dengan Flexbox dan Grid

## data username demo
- Username: `peserta`
- Kata sandi: `buku123`

## Penjelasan konsep web
- **Client dan server:** browser (client) meminta halaman, server mengirimkan HTML/CSS/JS sebagai respons. Di proyek ini server hanyalah GitHub Pages yang menyajikan file statis.
- **HTTP/HTTPS:** protokol permintaan-respons antara client dan server. HTTPS menambahkan enkripsi TLS sehingga data tidak mudah disadap; GitHub Pages memakai HTTPS.
- **DNS:** sistem yang menerjemahkan nama domain (mis. `username.github.io`) menjadi alamat IP server.
- **Hosting:** layanan yang menyimpan file situs agar dapat diakses publik, di sini GitHub Pages.
- **CORS:** aturan browser yang membatasi halaman mengakses sumber dari origin lain kecuali server mengizinkan lewat header tertentu. Proyek ini tidak memanggil API lain sehingga tidak terkena CORS, kecuali font Google yang memang mengizinkan.
- **localStorage vs sessionStorage:** data pendaftaran memakai localStorage agar tetap ada setelah browser ditutup; sesi login memakai sessionStorage agar hilang saat tab ditutup.
- **async/await:** `login()` dan pengiriman form memakai `await delay(...)` untuk mensimulasikan permintaan jaringan.


## Struktur
```
index.html  login.html  peserta.html
css/style.css
js/common.js  register.js  auth.js  peserta.js
```
