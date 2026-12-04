# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## LAMPUNG TOURISM HUB

### Platform Informasi dan Layanan Pariwisata Terintegrasi Provinsi Lampung

  -----------------------------------------------------------------------
  Informasi                           Keterangan
  ----------------------------------- -----------------------------------
  Nama Produk                         Lampung Tourism Hub

  Jenis Dokumen                       Product Requirements Document (PRD)

  Versi                               1.0

  Status                              Draft untuk validasi

  Tanggal                             24 November 2026

  Platform                            Web application responsif; aplikasi
                                      mobile sebagai pengembangan
                                      lanjutan

  Wilayah                             Provinsi Lampung, Indonesia

  Pengguna Utama                      Wisatawan, pengelola destinasi,
                                      administrator

  Bahasa Utama                        Bahasa Indonesia
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 1. Ringkasan Eksekutif

Lampung Tourism Hub adalah platform digital terintegrasi yang membantu
wisatawan menemukan, memahami, dan merencanakan kunjungan ke berbagai
destinasi wisata di Provinsi Lampung. Platform ini mengumpulkan
informasi destinasi ke dalam satu tempat, seperti deskripsi, kategori,
lokasi, foto, fasilitas, jam operasional, kisaran harga tiket, akses,
serta informasi kontak pengelola.

Produk juga menyediakan portal pengelola destinasi dan dashboard
administrator agar informasi wisata dapat diperbarui secara terstruktur
dan diverifikasi. Pada tahap awal, fokus produk adalah membangun
direktori wisata yang akurat, mudah digunakan, dapat dicari dan
ditampilkan melalui peta. Fitur transaksi tiket, marketplace, dan
rekomendasi berbasis AI tidak menjadi bagian MVP.

**Visi produk:** menjadi pintu masuk digital yang tepercaya untuk
menemukan dan merencanakan wisata di Provinsi Lampung.

**Keputusan ruang lingkup:** produk dirancang untuk skala Provinsi
Lampung, bukan hanya satu kabupaten. MVP dapat diluncurkan secara
bertahap dengan data destinasi terkurasi dari beberapa kabupaten/kota.
Cakupan dan jumlah destinasi awal harus ditetapkan setelah inventarisasi
serta verifikasi data.

# 2. Latar Belakang dan Problem Statement

## 2.1 Latar Belakang

Provinsi Lampung memiliki beragam potensi wisata, antara lain wisata
pantai dan pulau, alam dan pegunungan, taman nasional, air terjun,
wisata budaya, sejarah, kuliner, serta desa wisata. Informasi mengenai
destinasi tersebut dapat ditemukan melalui berbagai kanal, misalnya
media sosial, situs pengelola, artikel, peta digital, dan informasi dari
masyarakat.

Kondisi informasi yang tersebar dapat membuat wisatawan perlu
berpindah-pindah kanal untuk membandingkan destinasi dan menyiapkan
perjalanan. Di sisi lain, pengelola destinasi membutuhkan sarana yang
mudah untuk menyampaikan informasi resmi dan memperbarui data wisata.

Lampung Tourism Hub dikembangkan sebagai pusat informasi wisata yang
terstruktur dan dapat dikelola. Produk ini tidak mengklaim bahwa seluruh
informasi wisata saat ini tidak tersedia; masalah yang hendak diuji
adalah belum konsistennya pengalaman pencarian dan pembaruan informasi
lintas destinasi dalam satu layanan.

## 2.2 Problem Statement

Wisatawan yang ingin berkunjung ke destinasi di Lampung membutuhkan
informasi yang jelas, terkini, dan mudah dibandingkan. Ketika informasi
tersebar dan formatnya berbeda-beda, wisatawan berpotensi kesulitan
memvalidasi lokasi, fasilitas, jam operasional, harga, dan akses
perjalanan.

Pengelola destinasi juga membutuhkan proses pengelolaan informasi yang
lebih terstruktur agar perubahan data dapat diperbarui dan diperiksa
sebelum ditampilkan kepada publik.

## 2.3 Pihak yang Mengalami Masalah

-   **Wisatawan lokal:** membutuhkan cara cepat untuk menemukan
    destinasi dan informasi praktis.
-   **Wisatawan luar daerah:** membutuhkan gambaran destinasi, lokasi,
    akses, serta informasi sebelum berangkat.
-   **Pengelola destinasi:** membutuhkan kanal untuk mengelola dan
    mengajukan pembaruan informasi.
-   **Administrator platform:** membutuhkan alat untuk memverifikasi,
    menerbitkan, dan menjaga kualitas data.
-   **Pelaku usaha wisata lokal:** berpotensi membutuhkan eksposur,
    tetapi integrasi transaksi belum menjadi fokus MVP.

## 2.4 Dampak Masalah

-   Waktu pencarian informasi menjadi lebih panjang.
-   Wisatawan berisiko mengandalkan informasi yang sudah tidak berlaku.
-   Perbandingan antardestinasi menjadi kurang praktis.
-   Pengelola sulit memastikan informasi yang tampil konsisten.
-   Administrator kesulitan mengawasi kelengkapan dan masa berlaku data.

# 3. Tujuan Produk dan Indikator Keberhasilan

## 3.1 Product Goals

1.  Menyediakan direktori destinasi wisata Lampung dalam satu platform.
2.  Memudahkan pencarian dan penyaringan destinasi berdasarkan kategori
    dan wilayah.
3.  Menampilkan lokasi destinasi pada peta dan menyediakan tautan
    navigasi.
4.  Menyajikan informasi destinasi dengan struktur yang konsisten.
5.  Menyediakan mekanisme pengajuan dan verifikasi pembaruan data oleh
    pengelola.
6.  Membantu administrator memantau kualitas dan kelengkapan informasi.

## 3.2 Non-Goals

Hal-hal berikut tidak menjadi tujuan MVP:

-   Menjual tiket dan memproses pembayaran.
-   Menjamin ketersediaan tiket atau reservasi secara real-time.
-   Menyediakan layanan transportasi atau pemesanan kendaraan.
-   Menyediakan marketplace produk UMKM.
-   Menyediakan pemesanan hotel atau homestay.
-   Menghasilkan itinerary otomatis berbasis AI.
-   Menjamin kondisi cuaca, keamanan, atau akses jalan secara real-time.
-   Menggantikan situs resmi, sistem tiket, atau kanal komunikasi milik
    pengelola destinasi.

## 3.3 Metrik Keberhasilan

Target berikut merupakan **target awal untuk diuji**, bukan data capaian
yang sudah ada. Nilainya perlu dikalibrasi setelah baseline dan uji
coba.

  ------------------------------------------------------------------------
  Metrik                Definisi                               Target awal
  --------------------- --------------------- ----------------------------
  Kelengkapan data      Destinasi aktif yang                         ≥ 90%
                        memenuhi field wajib  

  Akurasi lokasi        Destinasi yang                               ≥ 95%
                        koordinatnya lolos    
                        verifikasi            

  Keberhasilan          Sesi pencarian yang                          ≥ 60%
  pencarian             membuka minimal satu  
                        detail destinasi      

  Penggunaan peta       Pengguna yang membuka                     Dipantau
                        peta dari halaman     
                        destinasi             

  Kesegaran data        Destinasi yang                               ≥ 80%
                        ditinjau dalam 6      
                        bulan terakhir        

  Waktu muat halaman    Persentil ke-75 pada                     ≤ 3 detik
  utama                 perangkat dan         
                        jaringan uji          

  Ketersediaan layanan  Uptime bulanan target                        ≥ 99%
                        MVP                   

  Penyelesaian tugas    Pengguna uji berhasil                        ≥ 85%
                        menemukan destinasi   
                        dan informasi lokasi  
  ------------------------------------------------------------------------

# 4. Target Pengguna dan Persona

## 4.1 Persona 1 --- Wisatawan Lokal

**Nama fiktif:** Dinda, 22 tahun\
**Karakteristik:** Mahasiswa yang sering bepergian bersama teman pada
akhir pekan.

**Kebutuhan:** - Menemukan destinasi sesuai minat dan jarak. - Melihat
foto, fasilitas, kisaran tiket, dan jam operasional. - Membandingkan
beberapa destinasi. - Membuka navigasi menuju lokasi.

**Pain points:** - Informasi tersebar di beberapa kanal. - Tidak yakin
apakah harga dan jam operasional masih berlaku. - Sulit menemukan
informasi fasilitas dalam format yang konsisten.

## 4.2 Persona 2 --- Wisatawan Luar Daerah

**Nama fiktif:** Arif, 30 tahun\
**Karakteristik:** Wisatawan dari luar Lampung yang merencanakan
perjalanan beberapa hari.

**Kebutuhan:** - Memahami pilihan destinasi di berbagai
kabupaten/kota. - Mengetahui lokasi dan akses menuju destinasi. -
Mendapatkan informasi dasar sebelum menyusun perjalanan. - Menemukan
kontak atau kanal resmi pengelola.

**Pain points:** - Belum mengenal karakter wilayah Lampung. - Kesulitan
memverifikasi informasi dari sumber yang berbeda. - Membutuhkan
informasi yang ringkas dan mudah dipahami.

## 4.3 Persona 3 --- Pengelola Destinasi

**Karakteristik:** Petugas atau pemilik destinasi yang bertanggung jawab
atas informasi publik.

**Kebutuhan:** - Mengajukan perubahan deskripsi, harga, fasilitas, foto,
dan jam operasional. - Melihat status pengajuan. - Mengetahui alasan
jika pengajuan ditolak.

**Pain points:** - Informasi di kanal digital dapat tidak seragam. -
Tidak memiliki alur pembaruan yang jelas pada platform agregator. -
Membutuhkan proses yang sederhana dan dapat diakses melalui ponsel.

# 5. Solusi Produk dan Value Proposition

Lampung Tourism Hub menyediakan:

1.  **Satu direktori terpusat:** informasi berbagai destinasi Lampung
    dalam struktur yang seragam.
2.  **Pencarian dan filter:** pencarian berdasarkan nama, kategori,
    kabupaten/kota, serta atribut dasar.
3.  **Peta destinasi:** visualisasi lokasi dan tautan untuk membuka
    navigasi pada aplikasi peta.
4.  **Halaman detail:** informasi destinasi, foto, fasilitas, harga, jam
    operasional, dan kontak jika tersedia.
5.  **Informasi terverifikasi:** status verifikasi, sumber data, dan
    tanggal pembaruan ditampilkan secara transparan.
6.  **Portal pengelola:** pengelola dapat mengajukan pembaruan yang
    kemudian ditinjau administrator.

# 6. Ruang Lingkup Produk

## 6.1 MVP --- Wajib Dibangun

-   Halaman beranda dan navigasi utama.
-   Direktori destinasi wisata.
-   Kategori wisata.
-   Pencarian berdasarkan nama atau kata kunci.
-   Filter berdasarkan kabupaten/kota dan kategori.
-   Halaman detail destinasi.
-   Galeri foto destinasi.
-   Informasi alamat dan koordinat.
-   Peta interaktif dan tautan navigasi eksternal.
-   Informasi fasilitas, jam operasional, harga atau kisaran harga jika
    tersedia.
-   Penanda sumber dan tanggal pembaruan informasi.
-   Registrasi dan login untuk pengelola serta administrator.
-   Portal pengelola untuk mengajukan perubahan data.
-   Dashboard administrator untuk moderasi dan pengelolaan data.
-   Status publikasi: draft, menunggu verifikasi, diterbitkan, ditolak,
    dan diarsipkan.
-   Desain responsif untuk desktop dan perangkat mobile.
-   Logging aktivitas penting dan penanganan error dasar.

## 6.2 Versi 2 --- Pengembangan Berikutnya

-   Favorit atau daftar simpan destinasi.
-   Perbandingan destinasi.
-   Ulasan dan rating dengan moderasi.
-   Rencana perjalanan manual (itinerary).
-   Berbagi halaman destinasi.
-   Kalender acara wisata.
-   Notifikasi perubahan informasi.
-   Statistik kunjungan halaman untuk pengelola.
-   Konten rekomendasi editorial.

## 6.3 Pengembangan Jangka Panjang

-   Pemesanan tiket dan integrasi pembayaran.
-   QR Code tiket serta validasi di pintu masuk.
-   Marketplace UMKM, kuliner, dan paket wisata.
-   Pemesanan homestay atau layanan pemandu.
-   Itinerary otomatis berdasarkan waktu dan anggaran.
-   Rekomendasi personal berbasis AI.
-   Informasi transportasi dan kondisi perjalanan melalui sumber data
    resmi.
-   Aplikasi mobile native atau cross-platform.
-   Integrasi data dengan instansi pemerintah dan sistem pariwisata lain
    berdasarkan kerja sama resmi.

# 7. Functional Requirements

Prioritas: **P0** = wajib untuk MVP; **P1** = penting setelah MVP;
**P2** = pengembangan lanjutan.

## FR-01 --- Beranda

**Prioritas:** P0

**Deskripsi:** Sistem menampilkan halaman utama yang menjadi pintu masuk
pencarian destinasi.

**Kebutuhan fungsional:** - Menampilkan identitas Lampung Tourism Hub. -
Menampilkan kolom pencarian. - Menampilkan kategori wisata. -
Menampilkan daftar destinasi pilihan atau terbaru. - Menampilkan akses
ke direktori dan peta. - Menampilkan informasi bahwa data dapat memiliki
tanggal pembaruan berbeda.

**Acceptance criteria:** - Pengguna dapat membuka detail destinasi dari
kartu destinasi. - Pengguna dapat memulai pencarian dari beranda. -
Beranda tetap dapat digunakan pada layar ponsel.

## FR-02 --- Direktori Destinasi

**Prioritas:** P0

**Deskripsi:** Sistem menampilkan daftar destinasi yang berstatus
diterbitkan.

**Kebutuhan fungsional:** - Menampilkan nama, foto utama, kategori,
kabupaten/kota, dan ringkasan. - Menyediakan pagination atau infinite
scrolling. - Hanya menampilkan data berstatus diterbitkan. - Menyediakan
empty state jika hasil tidak ditemukan.

**Acceptance criteria:** - Destinasi draft atau menunggu verifikasi
tidak tampil pada direktori publik. - Setiap item membuka halaman detail
yang sesuai. - Daftar dapat dimuat tanpa menampilkan data duplikat.

## FR-03 --- Pencarian dan Filter

**Prioritas:** P0

**Deskripsi:** Pengguna dapat menemukan destinasi berdasarkan kata kunci
dan kriteria.

**Kebutuhan fungsional:** - Pencarian berdasarkan nama dan kata kunci. -
Filter kategori wisata. - Filter kabupaten/kota. - Pengurutan
berdasarkan nama atau pembaruan terbaru. - Tombol untuk menghapus
seluruh filter.

**Acceptance criteria:** - Kombinasi filter kategori dan wilayah
menghasilkan daftar yang sesuai. - Sistem menampilkan pesan ketika tidak
ada hasil. - Input pencarian tidak menyebabkan aplikasi gagal ketika
karakter khusus dimasukkan.

## FR-04 --- Detail Destinasi

**Prioritas:** P0

**Deskripsi:** Sistem menampilkan informasi lengkap destinasi.

**Field informasi:** - Nama destinasi. - Slug atau URL unik. - Deskripsi
singkat dan deskripsi lengkap. - Kategori. - Kabupaten/kota dan
alamat. - Latitude dan longitude. - Foto utama dan galeri. -
Fasilitas. - Jam operasional. - Harga tiket atau kisaran harga. -
Informasi akses atau catatan perjalanan. - Kontak atau tautan resmi jika
tersedia. - Sumber informasi. - Tanggal terakhir diverifikasi. - Status
verifikasi.

**Acceptance criteria:** - Field yang tidak tersedia ditampilkan sebagai
"Belum tersedia", bukan diisi dengan asumsi. - Koordinat yang valid
dapat dibuka melalui peta. - Pengguna dapat kembali ke hasil pencarian
tanpa kehilangan konteks utama.

## FR-05 --- Peta Wisata

**Prioritas:** P0

**Deskripsi:** Sistem menampilkan destinasi pada peta interaktif.

**Kebutuhan fungsional:** - Menampilkan marker destinasi yang
diterbitkan dan memiliki koordinat valid. - Marker dapat membuka
ringkasan destinasi. - Pengguna dapat membuka detail dari ringkasan. -
Menyediakan tautan untuk membuka navigasi pada layanan peta eksternal. -
Menangani kondisi peta gagal dimuat.

**Acceptance criteria:** - Destinasi tanpa koordinat valid tidak
menghasilkan marker. - Peta memiliki alternatif daftar destinasi jika
peta tidak tersedia. - Sistem tidak mengklaim menyediakan navigasi
turn-by-turn internal.

## FR-06 --- Autentikasi dan Hak Akses

**Prioritas:** P0

**Deskripsi:** Sistem membatasi fungsi pengelolaan berdasarkan peran.

**Kebutuhan fungsional:** - Login dan logout. - Pengelolaan sesi. -
Reset kata sandi melalui mekanisme aman. - Role-based access control. -
Role minimum: visitor, manager, admin.

**Acceptance criteria:** - Visitor tidak dapat mengakses dashboard
pengelola. - Manager hanya dapat mengelola pengajuan yang menjadi
kewenangannya. - Admin dapat mengakses fungsi moderasi. - Permintaan
tanpa autentikasi ke endpoint terlindungi ditolak.

## FR-07 --- Portal Pengelola Destinasi

**Prioritas:** P0

**Deskripsi:** Pengelola dapat mengajukan data baru atau pembaruan
destinasi.

**Kebutuhan fungsional:** - Melihat destinasi yang terhubung dengan akun
pengelola. - Mengisi atau mengubah informasi destinasi. - Mengunggah
foto sesuai batas ukuran dan format. - Menyimpan draft. - Mengirim
pengajuan untuk diverifikasi. - Melihat status dan catatan moderasi.

**Acceptance criteria:** - Pengajuan yang dikirim masuk ke antrean
moderasi. - Perubahan tidak langsung mengganti data publik sebelum
disetujui. - Pengelola tidak dapat mengubah destinasi milik pengelola
lain tanpa kewenangan.

## FR-08 --- Dashboard Administrator

**Prioritas:** P0

**Deskripsi:** Admin mengelola data, akun, dan proses verifikasi.

**Kebutuhan fungsional:** - Membuat, mengubah, menerbitkan,
mengarsipkan, dan menghapus data sesuai kebijakan. - Memverifikasi
pengajuan. - Menyetujui atau menolak pengajuan dengan catatan. -
Mengelola kategori dan wilayah administratif. - Mengelola akun dan
peran. - Melihat riwayat perubahan. - Melihat ringkasan jumlah destinasi
berdasarkan status dan wilayah.

**Acceptance criteria:** - Setiap keputusan moderasi tercatat dengan
aktor dan waktu. - Pengajuan yang ditolak memiliki alasan. - Penghapusan
data penting menggunakan mekanisme soft delete atau arsip.

## FR-09 --- Sumber dan Kesegaran Informasi

**Prioritas:** P0

**Deskripsi:** Sistem menjaga transparansi asal dan pembaruan data.

**Kebutuhan fungsional:** - Menyimpan sumber informasi. - Menyimpan
waktu pengumpulan dan verifikasi. - Menampilkan tanggal pembaruan pada
halaman publik. - Menandai data yang belum diverifikasi atau perlu
ditinjau ulang. - Menyediakan proses peninjauan berkala.

**Acceptance criteria:** - Informasi harga dan jam operasional tidak
ditampilkan sebagai pasti jika belum memiliki sumber yang dapat
dipertanggungjawabkan. - Data yang melewati masa tinjau dapat ditandai
untuk pemeriksaan. - Riwayat pembaruan dapat ditelusuri admin.

## FR-10 --- Favorit

**Prioritas:** P1

**Deskripsi:** Pengguna terdaftar dapat menyimpan destinasi.

**Acceptance criteria:** - Pengguna dapat menambah dan menghapus
favorit. - Daftar favorit hanya dapat diakses pemilik akun.

## FR-11 --- Ulasan dan Rating

**Prioritas:** P1

**Deskripsi:** Pengunjung dapat memberi penilaian dan ulasan.

**Acceptance criteria:** - Ulasan memiliki status moderasi. - Pengguna
hanya dapat mengelola ulasannya sendiri. - Admin dapat menyembunyikan
konten yang melanggar kebijakan. - Sistem menyediakan pelaporan konten.

## FR-12 --- Itinerary

**Prioritas:** P1

**Deskripsi:** Pengguna dapat menyusun daftar destinasi dan urutan
kunjungan secara manual.

**Acceptance criteria:** - Pengguna dapat menambahkan destinasi ke
rencana perjalanan. - Pengguna dapat mengubah urutan dan menghapus
item. - Sistem menyimpan itinerary sesuai akun atau menyediakan tautan
berbagi dengan kontrol akses.

# 8. User Stories

  -----------------------------------------------------------------------
  ID                      User story              Prioritas
  ----------------------- ----------------------- -----------------------
  US-01                   Sebagai wisatawan, saya P0
                          ingin melihat daftar    
                          destinasi wisata agar   
                          dapat menemukan tempat  
                          yang ingin dikunjungi.  

  US-02                   Sebagai wisatawan, saya P0
                          ingin mencari destinasi 
                          berdasarkan nama agar   
                          pencarian lebih cepat.  

  US-03                   Sebagai wisatawan, saya P0
                          ingin memfilter         
                          destinasi berdasarkan   
                          kategori dan wilayah    
                          agar pilihan lebih      
                          relevan.                

  US-04                   Sebagai wisatawan, saya P0
                          ingin melihat detail    
                          dan fasilitas destinasi 
                          agar dapat              
                          mempertimbangkan        
                          kunjungan.              

  US-05                   Sebagai wisatawan, saya P0
                          ingin melihat lokasi    
                          destinasi pada peta     
                          agar lebih mudah        
                          menemukan lokasinya.    

  US-06                   Sebagai pengelola, saya P0
                          ingin mengajukan        
                          pembaruan informasi     
                          agar data destinasi     
                          tetap relevan.          

  US-07                   Sebagai pengelola, saya P0
                          ingin melihat status    
                          pengajuan agar          
                          mengetahui proses       
                          verifikasi.             

  US-08                   Sebagai admin, saya     P0
                          ingin memverifikasi     
                          data agar informasi     
                          publik lebih dapat      
                          dipercaya.              

  US-09                   Sebagai admin, saya     P0
                          ingin melihat riwayat   
                          perubahan agar          
                          aktivitas pengelolaan   
                          dapat diaudit.          

  US-10                   Sebagai wisatawan, saya P1
                          ingin menyimpan         
                          destinasi favorit agar  
                          mudah ditemukan         
                          kembali.                

  US-11                   Sebagai wisatawan, saya P1
                          ingin memberikan ulasan 
                          agar dapat berbagi      
                          pengalaman.             

  US-12                   Sebagai wisatawan, saya P1
                          ingin menyusun          
                          itinerary agar          
                          perjalanan lebih        
                          terorganisasi.          
  -----------------------------------------------------------------------

# 9. Aturan Bisnis

1.  Hanya destinasi berstatus **published** yang dapat diakses pada
    direktori publik.
2.  Setiap destinasi harus memiliki nama, kategori, wilayah
    administratif, dan deskripsi minimum sebelum diterbitkan.
3.  Koordinat wajib valid apabila destinasi ingin ditampilkan sebagai
    marker peta.
4.  Data harga, jam operasional, fasilitas, dan kontak boleh berstatus
    belum tersedia; sistem tidak boleh mengarang nilainya.
5.  Pembaruan yang diajukan pengelola tidak langsung tampil di publik
    sebelum disetujui admin.
6.  Setiap pengajuan harus memiliki identitas pengaju, waktu pengajuan,
    dan status.
7.  Setiap keputusan moderasi harus mencatat admin, waktu, keputusan,
    dan catatan jika ada.
8.  Satu akun pengelola hanya dapat mengakses destinasi yang diberikan
    kepadanya.
9.  Data yang sudah diterbitkan dapat diarsipkan tanpa menghilangkan
    jejak audit.
10. Rating dan ulasan pada versi lanjutan harus memiliki kebijakan
    moderasi dan pelaporan.

# 10. Data Model / Rancangan Entitas

Rancangan berikut merupakan model awal yang dapat disesuaikan saat
desain database.

## 10.1 users

  Field           Tipe           Keterangan
  --------------- -------------- -------------------------
  id              UUID           Primary key
  full_name       VARCHAR        Nama pengguna
  email           VARCHAR        Email unik
  password_hash   VARCHAR        Hash kata sandi
  role            ENUM/VARCHAR   visitor, manager, admin
  status          VARCHAR        active, suspended
  created_at      TIMESTAMP      Waktu dibuat
  updated_at      TIMESTAMP      Waktu diperbarui

## 10.2 regions

  Field         Tipe        Keterangan
  ------------- ----------- ---------------------
  id            UUID        Primary key
  name          VARCHAR     Nama kabupaten/kota
  region_type   VARCHAR     kabupaten/kota
  province      VARCHAR     Provinsi
  created_at    TIMESTAMP   Waktu dibuat

## 10.3 categories

  Field         Tipe      Keterangan
  ------------- --------- --------------------
  id            UUID      Primary key
  name          VARCHAR   Nama kategori
  slug          VARCHAR   Identifier URL
  description   TEXT      Deskripsi kategori
  is_active     BOOLEAN   Status aktif

Contoh kategori: pantai, pulau, alam, air terjun, budaya, sejarah,
kuliner, desa wisata, dan taman nasional.

## 10.4 destinations

  -----------------------------------------------------------------------
  Field                   Tipe                    Keterangan
  ----------------------- ----------------------- -----------------------
  id                      UUID                    Primary key

  region_id               UUID                    FK ke regions

  category_id             UUID                    FK ke categories

  name                    VARCHAR                 Nama destinasi

  slug                    VARCHAR                 URL unik

  short_description       VARCHAR                 Ringkasan

  description             TEXT                    Deskripsi lengkap

  address                 TEXT                    Alamat

  latitude                DECIMAL                 Lintang

  longitude               DECIMAL                 Bujur

  ticket_price_min        DECIMAL                 Harga minimum jika
                                                  diketahui

  ticket_price_max        DECIMAL                 Harga maksimum jika
                                                  diketahui

  opening_hours           JSONB                   Jam operasional

  facilities              JSONB                   Daftar fasilitas

  contact_info            JSONB                   Kontak jika tersedia

  official_url            TEXT                    Situs atau kanal resmi

  verification_status     VARCHAR                 unverified, verified,
                                                  needs_review

  publication_status      VARCHAR                 draft, pending,
                                                  published, rejected,
                                                  archived

  last_verified_at        TIMESTAMP               Waktu verifikasi

  created_at              TIMESTAMP               Waktu dibuat

  updated_at              TIMESTAMP               Waktu diperbarui
  -----------------------------------------------------------------------

## 10.5 destination_media

  Field            Tipe        Keterangan
  ---------------- ----------- --------------------
  id               UUID        Primary key
  destination_id   UUID        FK ke destinations
  media_url        TEXT        Lokasi media
  media_type       VARCHAR     image
  caption          TEXT        Keterangan
  is_primary       BOOLEAN     Foto utama
  uploaded_at      TIMESTAMP   Waktu unggah

## 10.6 destination_sources

  Field            Tipe        Keterangan
  ---------------- ----------- ------------------------
  id               UUID        Primary key
  destination_id   UUID        FK ke destinations
  source_name      VARCHAR     Nama sumber
  source_url       TEXT        URL sumber
  collected_at     TIMESTAMP   Waktu data dikumpulkan
  verified_by      UUID        FK ke users
  verified_at      TIMESTAMP   Waktu verifikasi
  notes            TEXT        Catatan

## 10.7 manager_destinations

  Field            Tipe        Keterangan
  ---------------- ----------- --------------------
  id               UUID        Primary key
  user_id          UUID        FK ke users
  destination_id   UUID        FK ke destinations
  assigned_at      TIMESTAMP   Waktu penugasan

## 10.8 destination_submissions

  Field            Tipe        Keterangan
  ---------------- ----------- -----------------------------
  id               UUID        Primary key
  destination_id   UUID        FK opsional ke destinations
  submitted_by     UUID        FK ke users
  payload          JSONB       Data yang diajukan
  status           VARCHAR     pending, approved, rejected
  reviewed_by      UUID        FK ke users
  review_note      TEXT        Catatan pemeriksa
  submitted_at     TIMESTAMP   Waktu pengajuan
  reviewed_at      TIMESTAMP   Waktu pemeriksaan

## 10.9 audit_logs

  Field         Tipe        Keterangan
  ------------- ----------- ------------------------
  id            UUID        Primary key
  actor_id      UUID        FK ke users
  action        VARCHAR     Jenis aktivitas
  entity_type   VARCHAR     Jenis entitas
  entity_id     UUID        ID entitas
  before_data   JSONB       Data sebelum perubahan
  after_data    JSONB       Data sesudah perubahan
  created_at    TIMESTAMP   Waktu aktivitas

## 10.10 Entitas versi berikutnya

-   `favorites`: relasi pengguna dan destinasi favorit.
-   `reviews`: rating dan ulasan pengguna.
-   `review_reports`: laporan konten ulasan.
-   `itineraries`: rencana perjalanan pengguna.
-   `itinerary_items`: daftar destinasi dan urutan kunjungan.
-   `notifications`: notifikasi untuk pengguna.

## 10.11 Relasi Utama

-   Satu `region` memiliki banyak `destinations`.
-   Satu `category` memiliki banyak `destinations`.
-   Satu `destination` memiliki banyak `destination_media`.
-   Satu `destination` dapat memiliki banyak `destination_sources`.
-   Satu `user` dapat ditugaskan ke beberapa destinasi melalui
    `manager_destinations`.
-   Satu `destination` dapat memiliki banyak `destination_submissions`.
-   Satu `user` dapat menghasilkan banyak `audit_logs`.

# 11. Non-Functional Requirements

## 11.1 Performance

-   Halaman utama ditargetkan tampil dalam ≤ 3 detik pada persentil
    ke-75 dalam kondisi uji yang ditetapkan.
-   Endpoint daftar destinasi mendukung pagination.
-   Gambar menggunakan ukuran dan format yang dioptimalkan.
-   Query pencarian dan filter memiliki indeks yang sesuai.

## 11.2 Security

-   Kata sandi disimpan menggunakan algoritma hashing yang sesuai, bukan
    plaintext.
-   Seluruh komunikasi produksi menggunakan HTTPS.
-   Otorisasi diperiksa di backend, bukan hanya melalui penyembunyian
    menu frontend.
-   Validasi input dilakukan di sisi server.
-   Upload file memvalidasi tipe, ukuran, dan nama file.
-   Rate limiting diterapkan pada endpoint sensitif.
-   Secret dan kredensial tidak disimpan di repository.
-   Audit log tersedia untuk tindakan administratif penting.

## 11.3 Availability dan Reliability

-   Target uptime MVP: 99% per bulan, tidak termasuk pemeliharaan
    terjadwal.
-   Sistem menyediakan pesan error yang dapat dipahami pengguna.
-   Backup database dilakukan berkala.
-   Prosedur pemulihan data diuji sebelum produksi.

## 11.4 Usability dan Accessibility

-   Antarmuka responsif pada ponsel, tablet, dan desktop.
-   Navigasi utama konsisten.
-   Kontras teks dan latar belakang dapat dibaca.
-   Formulir memiliki label dan pesan validasi.
-   Peta bukan satu-satunya cara untuk menemukan destinasi; daftar
    alternatif harus tersedia.

## 11.5 Data Quality

-   Field wajib divalidasi.
-   Koordinat divalidasi dalam rentang geografis yang masuk akal.
-   Data duplikat diperiksa berdasarkan nama, wilayah, dan lokasi.
-   Informasi penting memiliki sumber dan tanggal verifikasi.
-   Perubahan data publik memiliki jejak audit.

# 12. Edge Cases dan Failure States

  -----------------------------------------------------------------------
  Kondisi                             Perilaku sistem yang diharapkan
  ----------------------------------- -----------------------------------
  Pencarian tidak menemukan hasil     Tampilkan empty state dan saran
                                      mengubah kata kunci/filter

  Foto gagal dimuat                   Tampilkan placeholder

  Peta gagal dimuat                   Tampilkan daftar destinasi dan
                                      alamat

  Koordinat tidak valid               Jangan tampilkan marker; minta
                                      perbaikan data

  Harga tiket belum diketahui         Tampilkan "Informasi harga belum
                                      tersedia"

  Jam operasional belum diketahui     Tampilkan "Hubungi pengelola untuk
                                      informasi terbaru"

  Data pengajuan tidak lengkap        Tolak pengiriman dan tandai field
                                      yang harus diperbaiki

  Pengajuan ditolak                   Tampilkan alasan penolakan kepada
                                      pengelola

  Pengguna tidak memiliki hak akses   Tampilkan akses ditolak dan catat
                                      percobaan yang relevan

  Dua admin mengubah data bersamaan   Gunakan pemeriksaan versi/waktu
                                      pembaruan untuk mencegah overwrite
                                      diam-diam

  Koneksi terputus saat pengajuan     Beri informasi kegagalan dan jangan
                                      mengklaim data telah tersimpan

  Destinasi diarsipkan                Hilangkan dari direktori publik,
                                      tetapi pertahankan catatan historis

  Sumber informasi sudah kedaluwarsa  Tandai untuk peninjauan, jangan
                                      otomatis menganggap informasi masih
                                      benar

  Upload melebihi batas               Tolak file dan tampilkan batas
                                      ukuran/format yang diperbolehkan
  -----------------------------------------------------------------------

# 13. User Flow Utama

## 13.1 Alur Wisatawan Menemukan Destinasi

1.  Pengguna membuka Lampung Tourism Hub.
2.  Pengguna memilih kategori, wilayah, atau memasukkan kata kunci.
3.  Sistem menampilkan hasil yang sesuai.
4.  Pengguna memilih salah satu destinasi.
5.  Sistem menampilkan detail, foto, fasilitas, dan informasi lokasi.
6.  Pengguna membuka peta atau tautan navigasi eksternal.

## 13.2 Alur Pengelola Memperbarui Data

1.  Pengelola login.
2.  Pengelola membuka daftar destinasi yang menjadi kewenangannya.
3.  Pengelola memilih destinasi dan mengubah informasi.
4.  Pengelola menyimpan draft atau mengirim pengajuan.
5.  Sistem mencatat pengajuan dengan status pending.
6.  Admin memeriksa data dan sumber.
7.  Admin menyetujui atau menolak pengajuan.
8.  Jika disetujui, perubahan diterbitkan dan riwayat dicatat.
9.  Pengelola dapat melihat hasil pemeriksaan.

## 13.3 Alur Admin Menerbitkan Destinasi

1.  Admin login ke dashboard.
2.  Admin membuka antrean pengajuan.
3.  Admin memeriksa kelengkapan, sumber, foto, dan lokasi.
4.  Admin memperbaiki data atau meminta klarifikasi jika diperlukan.
5.  Admin menyetujui atau menolak pengajuan.
6.  Sistem memperbarui status dan menyimpan audit log.

# 14. Rancangan Arsitektur Teknologi

Arsitektur berikut merupakan rekomendasi awal, bukan keputusan final
yang tidak dapat diubah.

  -----------------------------------------------------------------------
  Lapisan                 Rekomendasi             Tanggung jawab
  ----------------------- ----------------------- -----------------------
  Web frontend            React / Next.js         Antarmuka publik dan
                                                  dashboard

  Mobile (opsional)       Flutter                 Aplikasi Android/iOS
                                                  pada fase berikutnya

  Backend                 Rust dengan Axum atau   REST API, business
                          Actix Web               logic, autentikasi

  Database                PostgreSQL              Penyimpanan data utama

  Geospatial              PostGIS                 Query lokasi dan data
                                                  spasial

  Peta                    OpenStreetMap dengan    Visualisasi peta
                          penyedia tile yang      
                          sesuai                  

  File storage            S3-compatible object    Penyimpanan foto
                          storage                 

  Deployment              Docker pada VPS/cloud   Lingkungan aplikasi

  Monitoring              Logging dan monitoring  Observabilitas dan
                          terpusat                troubleshooting
  -----------------------------------------------------------------------

## 14.1 Prinsip Arsitektur

-   Frontend mengakses data melalui backend API.
-   Backend menjadi sumber utama validasi bisnis dan otorisasi.
-   PostgreSQL menyimpan data relasional.
-   PostGIS digunakan bila diperlukan untuk pencarian geografis.
-   Foto disimpan di object storage; database menyimpan metadata dan
    URL.
-   Integrasi pihak ketiga harus memiliki batas penggunaan, kebijakan
    lisensi, dan mekanisme fallback.

## 14.2 Contoh Kelompok Endpoint API

  ------------------------------------------------------------------------------------------
  Method                  Endpoint                                   Fungsi
  ----------------------- ------------------------------------------ -----------------------
  GET                     `/api/v1/destinations`                     Daftar destinasi dan
                                                                     filter

  GET                     `/api/v1/destinations/{slug}`              Detail destinasi

  GET                     `/api/v1/categories`                       Daftar kategori

  GET                     `/api/v1/regions`                          Daftar wilayah

  GET                     `/api/v1/map/destinations`                 Destinasi dengan
                                                                     koordinat

  POST                    `/api/v1/auth/login`                       Login

  POST                    `/api/v1/manager/submissions`              Mengirim pengajuan

  GET                     `/api/v1/manager/submissions`              Melihat pengajuan
                                                                     sendiri

  GET                     `/api/v1/admin/submissions`                Antrean verifikasi

  POST                    `/api/v1/admin/submissions/{id}/approve`   Menyetujui pengajuan

  POST                    `/api/v1/admin/submissions/{id}/reject`    Menolak pengajuan
  ------------------------------------------------------------------------------------------

Endpoint final, format respons, validasi, dan mekanisme autentikasi
ditetapkan dalam API specification terpisah.

# 15. Konten Awal dan Strategi Data

## 15.1 Prinsip Pengisian Data

Data destinasi harus dikumpulkan dari sumber yang dapat diperiksa,
seperti: - Situs resmi pemerintah daerah atau Dinas Pariwisata. - Situs
resmi pengelola destinasi. - Informasi langsung dari pengelola. -
Dokumen atau publikasi resmi yang relevan. - Observasi lapangan yang
didokumentasikan.

Konten dari sumber pihak ketiga harus diperiksa sebelum diterbitkan.
Foto hanya digunakan jika hak penggunaan atau izinnya jelas.

## 15.2 Contoh Kandidat Destinasi untuk Inventarisasi

Daftar ini merupakan kandidat awal untuk pendataan, bukan pernyataan
bahwa seluruh data operasionalnya telah diverifikasi.

  -----------------------------------------------------------------------
  Kandidat destinasi      Wilayah                 Jenis wisata
  ----------------------- ----------------------- -----------------------
  Pulau Pahawang          Kabupaten Pesawaran     Pulau dan bahari

  Pantai Sari Ringgung    Kabupaten Pesawaran     Pantai

  Pantai Mutun            Kabupaten Pesawaran     Pantai

  Pantai Klara            Kabupaten Pesawaran     Pantai

  Air Terjun Ciupang      Kabupaten Pesawaran     Alam dan air terjun

  Taman Nasional Way      Kabupaten Lampung Timur Konservasi dan alam
  Kambas                                          

  Teluk Kiluan            Kabupaten Tanggamus     Bahari dan alam

  Danau Ranau             Kabupaten Lampung Barat Danau dan alam
                          / OKU Selatan, lintas   
                          provinsi                

  Taman Nasional Bukit    Wilayah beberapa        Konservasi dan alam
  Barisan Selatan         kabupaten di Lampung    
                          dan provinsi lain       

  Museum Lampung          Kota Bandar Lampung     Sejarah dan budaya
  -----------------------------------------------------------------------

**Catatan verifikasi:** batas administratif, titik koordinat, akses
masuk, harga, jam operasional, status pengelolaan, dan kontak harus
diverifikasi satu per satu. Destinasi lintas kabupaten atau lintas
provinsi perlu memiliki model wilayah yang tepat agar tidak salah
ditampilkan.

## 15.3 Strategi Peluncuran Data

1.  Buat daftar kandidat destinasi.
2.  Tentukan sumber resmi atau kontak pengelola.
3.  Kumpulkan field wajib dan bukti sumber.
4.  Verifikasi nama, wilayah, koordinat, foto, dan informasi
    operasional.
5.  Masukkan data ke staging.
6.  Lakukan pemeriksaan duplikasi dan kelengkapan.
7.  Terbitkan hanya data yang lolos verifikasi.
8.  Jadwalkan peninjauan ulang berkala.

# 16. Privasi, Keamanan, dan Kepatuhan

-   Kumpulkan data pribadi seminimal mungkin.
-   Jelaskan tujuan pengumpulan email, nama, dan data akun.
-   Sediakan kebijakan privasi dan ketentuan penggunaan.
-   Terapkan kontrol akses berdasarkan peran.
-   Batasi akses pengelola pada destinasi yang ditugaskan.
-   Sediakan mekanisme penghapusan atau penonaktifan akun sesuai
    kebijakan dan ketentuan hukum.
-   Jangan mengumpulkan lokasi presisi wisatawan tanpa kebutuhan dan
    persetujuan yang jelas.
-   Perhatikan UU Perlindungan Data Pribadi dan ketentuan lain yang
    berlaku.
-   Pastikan penggunaan peta, foto, dan konten mematuhi lisensi serta
    ketentuan penyedia.

# 17. Risiko dan Mitigasi

  -----------------------------------------------------------------------
  Risiko                  Dampak                  Mitigasi
  ----------------------- ----------------------- -----------------------
  Data destinasi tidak    Kepercayaan pengguna    Verifikasi sumber dan
  akurat                  menurun                 tanggal pembaruan

  Pengelola tidak aktif   Informasi menjadi usang Pengingat peninjauan
  memperbarui data                                dan kanal koreksi

  Foto tidak memiliki     Risiko pelanggaran hak  Gunakan foto berizin
  izin                    cipta                   atau milik pengelola

  Cakupan provinsi        MVP terlambat           Peluncuran bertahap
  terlalu luas                                    berdasarkan wilayah

  Integrasi peta          Fitur peta tidak        Sediakan daftar dan
  mengalami gangguan      tersedia                tautan navigasi
                                                  alternatif

  Pengajuan palsu         Data publik tercemar    Verifikasi akun dan
                                                  moderasi admin

  Biaya layanan pihak     Biaya operasional       Evaluasi kuota,
  ketiga meningkat        bertambah               lisensi, dan alternatif

  Penyalahgunaan akun     Perubahan data tidak    RBAC, audit log, rate
                          sah                     limit, dan keamanan
                                                  autentikasi
  -----------------------------------------------------------------------

# 18. Rencana Pengembangan Tingkat Tinggi

Estimasi berikut adalah urutan fase, bukan komitmen durasi. Jadwal final
perlu disesuaikan dengan jumlah anggota tim, kemampuan teknis, dan
ketersediaan data.

  -----------------------------------------------------------------------
  Fase                    Aktivitas               Output
  ----------------------- ----------------------- -----------------------
  1\. Discovery           Wawancara wisatawan dan Temuan riset dan
                          pengelola, validasi     kebutuhan tervalidasi
                          masalah                 

  2\. Product Design      User flow, wireframe,   Desain dan prototipe
                          UI design, prototipe    

  3\. Foundation          Setup repository,       Fondasi aplikasi
                          database, API,          
                          autentikasi             

  4\. Core Development    Direktori, detail,      Fitur wisatawan
                          pencarian, filter, peta 

  5\. Management          Portal pengelola dan    Fitur pengelolaan data
                          dashboard admin         

  6\. Data Preparation    Pengumpulan dan         Dataset awal
                          verifikasi destinasi    

  7\. QA & UAT            Pengujian fungsional,   Laporan pengujian
                          keamanan dasar,         
                          usability               

  8\. Release             Deployment,             MVP siap digunakan
                          dokumentasi, monitoring 
  -----------------------------------------------------------------------

# 19. Definition of Done

MVP dinyatakan selesai apabila:

-   [ ] Pengguna dapat membuka beranda dan direktori destinasi.
-   [ ] Pencarian dan filter berfungsi sesuai kriteria.
-   [ ] Detail destinasi menampilkan field yang tersedia secara
    konsisten.
-   [ ] Peta menampilkan destinasi dengan koordinat valid.
-   [ ] Tautan navigasi eksternal dapat digunakan.
-   [ ] Pengelola dapat login dan mengajukan pembaruan.
-   [ ] Admin dapat memeriksa, menyetujui, atau menolak pengajuan.
-   [ ] Perubahan publik hanya tampil setelah disetujui.
-   [ ] Role dan hak akses diuji.
-   [ ] Aktivitas administratif penting tercatat.
-   [ ] Halaman responsif pada perangkat desktop dan mobile.
-   [ ] Error state dan empty state tersedia.
-   [ ] Data awal memiliki sumber dan status verifikasi.
-   [ ] Pengujian fungsional dan UAT selesai.
-   [ ] Dokumentasi instalasi, konfigurasi, dan penggunaan tersedia.
-   [ ] Backup dan prosedur pemulihan dasar tersedia.

# 20. Open Questions

Pertanyaan berikut harus dijawab sebelum ruang lingkup dan implementasi
dikunci.

1.  **Pemilik dan operator produk:** apakah platform dikelola oleh tim
    proyek, institusi pendidikan, komunitas, atau akan disimulasikan
    sebagai platform pemerintah?
2.  **Cakupan rilis pertama:** apakah MVP langsung memuat destinasi dari
    seluruh kabupaten/kota, atau dimulai dari beberapa wilayah
    percontohan?
3.  **Validasi data:** siapa yang berwenang menyatakan informasi
    destinasi resmi dan terverifikasi?
4.  **Akun pengelola:** apakah setiap pengelola dapat mendaftar sendiri
    atau harus diundang administrator?
5.  **Sumber peta:** penyedia tile dan layanan geocoding apa yang akan
    digunakan, dengan mempertimbangkan lisensi dan biaya?
6.  **Bahasa:** apakah MVP hanya menggunakan Bahasa Indonesia atau perlu
    Bahasa Inggris?
7.  **Ulasan:** apakah ulasan pengguna dibutuhkan pada MVP atau ditunda
    ke versi 2?
8.  **Aplikasi mobile:** apakah web responsif cukup untuk MVP atau
    aplikasi Flutter harus dibuat bersamaan?
9.  **Data harga dan operasional:** apakah informasi ini akan
    diverifikasi langsung kepada pengelola dan seberapa sering
    diperbarui?
10. **Pembiayaan operasional:** siapa yang menanggung hosting, domain,
    penyimpanan foto, dan layanan pihak ketiga setelah proyek selesai?

# 21. Asumsi dan Batasan Dokumen

-   Dokumen ini merupakan PRD awal untuk perencanaan dan validasi, bukan
    hasil wawancara formal dengan seluruh stakeholder.
-   Cakupan produk adalah Provinsi Lampung, tetapi peluncuran data dapat
    dilakukan bertahap.
-   MVP berfokus pada informasi destinasi dan tata kelola data, bukan
    transaksi.
-   Contoh destinasi adalah kandidat inventarisasi dan harus
    diverifikasi sebelum dipublikasikan.
-   Teknologi yang dicantumkan merupakan rekomendasi awal dan dapat
    berubah setelah evaluasi tim.
-   Target metrik merupakan hipotesis awal yang harus diuji.
-   Ketersediaan data, izin konten, integrasi, dan kerja sama dengan
    pengelola belum dianggap sudah diperoleh.

# 22. Glosarium

  Istilah     Arti
  ----------- ---------------------------------------------------------------
  PRD         Product Requirements Document, dokumen kebutuhan produk
  MVP         Minimum Viable Product, versi awal dengan fitur inti
  RBAC        Role-Based Access Control, pembatasan akses berdasarkan peran
  UAT         User Acceptance Testing, pengujian penerimaan pengguna
  API         Application Programming Interface
  PostGIS     Ekstensi PostgreSQL untuk data geografis
  Itinerary   Rencana perjalanan
  Moderasi    Proses pemeriksaan dan persetujuan konten
  Audit log   Catatan aktivitas dan perubahan sistem

------------------------------------------------------------------------

**Akhir Dokumen --- PRD Lampung Tourism Hub v1.0**

Dokumen ini menjadi dasar diskusi stakeholder, desain UI/UX, penyusunan
arsitektur teknis, perancangan database, pembagian backlog, dan
pengembangan MVP.
