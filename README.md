# Lampung Tourism Hub

Platform informasi dan layanan pariwisata terintegrasi untuk Provinsi Lampung, dibangun sesuai dokumen [PRD_Lampung_Tourism_Hub_v1.0.md](./PRD_Lampung_Tourism_Hub_v1.0.md) dan spesifikasi desain pada `PROMT DSAIN.txt`.

## Fitur Utama (MVP)

- **Beranda (`/`)**: Hero pencarian cepat, sorotan wisata bahari/alam/budaya, 9 kategori wisata, daftar destinasi pilihan terbitan, peta interaktif OpenStreetMap, dan CTA portal pengelola.
- **Direktori Destinasi (`/direktori`)**: Pencarian kata kunci (aman terhadap karakter khusus), filter kategori dan kabupaten/kota, pengurutan A–Z / pembaruan terbaru, mode tampilan Grid/Daftar, pagination, dan empty state.
- **Detail Destinasi (`/destinasi/[slug]`)**: Galeri foto interaktif dengan placeholder fallback, fasilitas, akses perjalanan, peta lokasi + tautan navigasi eksternal Google Maps, informasi kunjungan (menampilkan `"Belum tersedia"` tanpa mengarang data), serta kartu transparansi sumber & tanggal verifikasi.
- **Peta Wisata Interaktif (`/peta`)**: Peta OpenStreetMap (Leaflet) yang hanya menampilkan destinasi terbitan berkoordinat valid, filter kategori/wilayah, panel pratinjau penanda, dan tampilan daftar alternatif jika peta gagal dimuat.
- **Autentikasi & RBAC (`/login`)**: Login, daftar wisatawan, lupa kata sandi, dan atur ulang kata sandi berbasis cookie sesi bertanda tangan HMAC-SHA256 dan hashing password `scrypt`.
- **Portal Pengelola (`/pengelola`)**: Dashboard KPI, daftar destinasi yang ditugaskan (`manager_destinations`), formulir pengajuan pembaruan/data baru dengan unggah foto (`/api/v1/upload`), simpan draft, dan riwayat status pengajuan beserta catatan penolakan.
- **Dashboard Administrator (`/admin`)**: KPI platform, grafik distribusi per wilayah dan kategori, manajemen destinasi (termasuk optimistic lock `updated_at`), manajemen kategori & wilayah, antrean moderasi (Before vs After, Setujui/Tolak/Minta Klarifikasi), manajemen pengguna/peran/penugasan, serta Audit Log.

## Menjalankan Secara Lokal

Prasyarat: **Node.js v22+** (menggunakan `node:sqlite` bawaan tanpa kompilasi tambahan).

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

Untuk build produksi:

```bash
npm run build
npm run start
```

Untuk pengujian API dan aturan bisnis:

```bash
npm run test:api
```

## Akun Demo Bawaan

| Peran | Email | Kata Sandi |
| :--- | :--- | :--- |
| Administrator | `sari.admin@lampunghub.id` | `AdminLampung2026!` |
| Pengelola Destinasi | `raka.pengelola@lampunghub.id` | `Pengelola2026!` |
| Wisatawan | `budi.pengunjung@lampunghub.id` | `Wisatawan2026!` |

## Konfigurasi Environment

- `SESSION_SECRET`: Rahasia penandatangan cookie sesi (wajib diganti di lingkungan produksi).

## Backup & Pemulihan Database (SQLite)

Data tersimpan di `data/lampung_hub.db` dan media unggahan di `public/uploads/`.

- **Backup**: Salin file `data/lampung_hub.db` saat aplikasi berhenti atau gunakan perintah SQLite online backup:
  ```bash
  node -e "import('node:sqlite').then(async ({DatabaseSync}) => { const db = new DatabaseSync('data/lampung_hub.db'); await db.backup('data/backup-' + Date.now() + '.db'); })"
  ```
- **Restore**: Hentikan layanan, ganti `data/lampung_hub.db` dengan berkas cadangan, lalu jalankan ulang aplikasi.
- Skema referensi PostgreSQL + PostGIS juga tersedia di `sql/schema_postgres.sql` untuk deployment skala besar bersama `Dockerfile` dan `docker-compose.yml`.
