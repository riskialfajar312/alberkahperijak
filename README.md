# Website Resmi Musholla Al Berkah

Website resmi **Musholla Al Berkah** (Wilayah Tanah Grogot, Kabupaten Paser, Kalimantan Timur — WITA) sebagai pusat informasi ibadah, jadwal kegiatan, berita & pengumuman, galeri dokumentasi, informasi donasi, serta dilengkapi Dashboard Admin untuk pengelolaan konten.

## Fitur Utama
- **Halaman Publik**: Beranda (Hero Banner + Jadwal Salat Berikutnya WITA), Profil & Sejarah Musholla, Visi & Misi, Struktur Pengurus, Jadwal Salat 5 Waktu & Agenda Kegiatan, Berita & Pengumuman (+ Halaman Detail Berita), Galeri Foto dengan Lightbox, Informasi Donasi & Pembangunan, serta Footer.
- **Dashboard Admin**: Login dengan username & password (`scrypt` + token bertanda tangan), statistik ringkas, tambah/edit/hapus berita & pengumuman, upload/hapus foto galeri, ubah banner & seluruh gambar website, ubah judul halaman, kelola jadwal salat & kegiatan, serta export kode sumber `.zip` untuk GitHub.

---

## Cara Publish ke Vercel (Direkomendasikan)

Proyek ini sudah dikonfigurasi penuh untuk **Vercel** melalui `vercel.json` dan Serverless Function `api/index.ts`.

### Langkah 1: Upload ke GitHub
1. Unduh arsip `.zip` dari tombol **Download File Website (.zip)** di Dashboard Admin, lalu ekstrak.
2. Push ke repository GitHub Anda:
   ```bash
   git init
   git add .
   git commit -m "Website Musholla Al Berkah siap deploy Vercel"
   git branch -M main
   git remote add origin https://github.com/USERNAME/musholla-al-berkah.git
   git push -u origin main
   ```

### Langkah 2: Deploy di Vercel
1. Buka [vercel.com](https://vercel.com), masuk dengan akun GitHub Anda, lalu klik **Add New → Project**.
2. Pilih repository `musholla-al-berkah` dan klik **Import**.
3. Pengaturan Build sudah otomatis terbaca dari `vercel.json` (`Build Command: npm run build`, `Output Directory: dist`).
4. Buka bagian **Environment Variables** dan isi:
   - `ADMIN_USERNAME` = `admin` (atau username pilihan Anda)
   - `ADMIN_PASSWORD` = password admin yang kuat
   - `SESSION_SECRET` = teks acak minimal 32 karakter
5. *(Opsional untuk penyimpanan permanen edit Dashboard Admin di Vercel)*:
   Tambahkan **Upstash Redis** gratis dari tab **Storage / Marketplace** di Vercel, lalu pastikan variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN` (atau `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`) terhubung ke project Anda. Tanpa Redis, website tetap berjalan normal dan menampilkan seluruh konten awal dari `data/site-data.json`.
6. Klik **Deploy**.

---

## Menjalankan Secara Lokal
```bash
npm install
cp .env.example .env
npm run dev
```
Buka browser ke `http://localhost:3000`.
