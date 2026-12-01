# Website Resmi Musholla Al Berkah

Website resmi **Musholla Al Berkah** (Wilayah Tanah Grogot, Kabupaten Paser, Kalimantan Timur — WITA) sebagai pusat informasi ibadah, jadwal kegiatan, berita & pengumuman, galeri dokumentasi, informasi donasi, serta dilengkapi Dashboard Admin untuk pengelolaan konten.

## Fitur Utama
- **Halaman Publik**: Beranda (Hero Banner + Jadwal Salat Berikutnya WITA), Profil & Sejarah Musholla, Visi & Misi, Struktur Pengurus, Jadwal Salat 5 Waktu & Agenda Kegiatan, Berita & Pengumuman (+ Halaman Detail Berita), Galeri Foto dengan Lightbox, Informasi Donasi & Pembangunan, serta Footer.
- **Dashboard Admin**: Login dengan username & password (`scrypt` + token bertanda tangan), statistik ringkas, tambah/edit/hapus berita & pengumuman, upload/hapus foto galeri, ubah banner & seluruh gambar website, ubah judul halaman, kelola jadwal salat & kegiatan, serta export kode sumber `.zip` untuk GitHub.

## Menjalankan Secara Lokal
```bash
npm install
cp .env.example .env
npm run dev
```
Buka browser ke `http://localhost:3000`.

## Build Produksi
```bash
npm run build
NODE_ENV=production npm start
```

## Upload ke GitHub
1. Ekstrak file `.zip` hasil unduhan dari Dashboard Admin.
2. Inisialisasi repository Git:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Website Musholla Al Berkah"
   git branch -M main
   git remote add origin https://github.com/USERNAME/musholla-al-berkah.git
   git push -u origin main
   ```
3. Jangan pernah mengunggah file `.env` atau `data/admin-auth.json` ke repository publik. Atur `ADMIN_USERNAME`, `ADMIN_PASSWORD`, dan `SESSION_SECRET` melalui Environment Variables / Secrets di layanan hosting Anda.
