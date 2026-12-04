import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "lampung_hub.db");

declare global {
  // eslint-disable-next-line no-var
  var __lampungDb: DatabaseSync | undefined;
  // eslint-disable-next-line no-var
  var __lampungDbSeeded: boolean | undefined;
}

export function getDb(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!globalThis.__lampungDb) {
    globalThis.__lampungDb = new DatabaseSync(DB_PATH);
    globalThis.__lampungDb.exec("PRAGMA journal_mode = WAL;");
    globalThis.__lampungDb.exec("PRAGMA foreign_keys = ON;");
  }

  if (!globalThis.__lampungDbSeeded) {
    initSchema(globalThis.__lampungDb);
    seedIfEmpty(globalThis.__lampungDb);
    globalThis.__lampungDbSeeded = true;
  }

  return globalThis.__lampungDb;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('visitor', 'manager', 'admin')),
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS regions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      region_type TEXT NOT NULL,
      province TEXT NOT NULL DEFAULT 'Lampung',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      icon TEXT NOT NULL DEFAULT 'place',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS destinations (
      id TEXT PRIMARY KEY,
      region_id TEXT NOT NULL REFERENCES regions(id),
      category_id TEXT NOT NULL REFERENCES categories(id),
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      address TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      ticket_price_min REAL,
      ticket_price_max REAL,
      opening_hours TEXT,
      facilities TEXT NOT NULL DEFAULT '[]',
      contact_info TEXT,
      official_url TEXT,
      access_notes TEXT,
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verified', 'needs_review')),
      publication_status TEXT NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'pending', 'published', 'rejected', 'archived')),
      last_verified_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS destination_media (
      id TEXT PRIMARY KEY,
      destination_id TEXT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      media_url TEXT NOT NULL,
      media_type TEXT NOT NULL DEFAULT 'image',
      caption TEXT,
      is_primary INTEGER NOT NULL DEFAULT 0,
      uploaded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS destination_sources (
      id TEXT PRIMARY KEY,
      destination_id TEXT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      source_name TEXT NOT NULL,
      source_url TEXT,
      collected_at TEXT NOT NULL,
      verified_by TEXT REFERENCES users(id),
      verified_at TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS manager_destinations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      destination_id TEXT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      assigned_at TEXT NOT NULL,
      UNIQUE(user_id, destination_id)
    );

    CREATE TABLE IF NOT EXISTS destination_submissions (
      id TEXT PRIMARY KEY,
      destination_id TEXT REFERENCES destinations(id) ON DELETE SET NULL,
      submitted_by TEXT NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('draft', 'pending', 'approved', 'rejected', 'needs_clarification')),
      reviewed_by TEXT REFERENCES users(id),
      review_note TEXT,
      submitted_at TEXT NOT NULL,
      reviewed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT REFERENCES users(id),
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      entity_label TEXT,
      before_data TEXT,
      after_data TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_destinations_pub_status ON destinations(publication_status);
    CREATE INDEX IF NOT EXISTS idx_destinations_region ON destinations(region_id);
    CREATE INDEX IF NOT EXISTS idx_destinations_category ON destinations(category_id);
    CREATE INDEX IF NOT EXISTS idx_destinations_name ON destinations(name);
    CREATE INDEX IF NOT EXISTS idx_submissions_status ON destination_submissions(status);
    CREATE INDEX IF NOT EXISTS idx_submissions_submitter ON destination_submissions(submitted_by);
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
  `);
}

// Curated assets matching PROMT DSAIN.txt
const IMG = {
  pahawang: "/images/Pahawang.jpg",
  pahawangCoral:
    "https://lh3.googleusercontent.com/aida/ALJJyrDWwsDAajsAdQ0_CE08fJ_V-gxagIMxuJwUoSiVJC6RvUKahGAdTvCwDQ8stkxk6s23vox0DYCXlN8GZb9z1GtEdX3ntNwSzdYJitXy5MWBRXU5SO7adBSyucwhMpeRcafQZPwFAb0pObY8qiVobV7XzhyMUYLZ4hTxShkUige2MdVmfTWJC-arUriWhet4P7ejhuQvVcxj2ha_oxpenTBzCrTd7OkFR9_DglDXGfxVYco5P4Qp-07lWAzhqjE",
  pahawangSand:
    "https://lh3.googleusercontent.com/aida/ALJJyrCn0mt2IQLXzvelR94T15pn_YyOxByYTE30R5iVa9I_un0b6uFioru4CC3Y4qie2OxyVV5cX9QOz942oDCp1vhO1b5j59I5gnST4bWTFeTyd4KE5ntTTw8tGelBGNTjVyI-dlopYtgvdF_LUcPNFVU9dq4e43akoacQnLnngXoL0McZJHtdX5xE_n4cvzdPLGWUKu1yBSmgh6p3f98k2ynKQcaINL42fzV1FyJeRewXbBqxRocG66MJufAodX9YAg",
  kiluan: "/images/wisata_bahari.jpeg",
  ciupang: "/images/terjun.jpg",
  museum: "/images/museum.jpg",
  sariRinggung: "/images/ringgung.jpg",
  ranau:
    "https://lh3.googleusercontent.com/aida/ALJJyrAVMVev4zCNzy9AEuffS2srMYcb8R61ZeGVmMprRePJRxCPqGniu4NhEb4zZQA5ZnQU1kY470ztnCjh1CGW_6vLAlvyXBCFBqAVn34utxEY5ReEtKSOoM7Vdrv3G7JKhrpdI5yuXrUST4f-SuGIjWfbd9vyN1AozlwH28nl-XIfJaAO6MWcli5_tiua-_4njiyX5XDrkn_gVcfgIF0ktAWSwYob_uQ0VuBW8we8CBPIiAGdsL8_3HvhoGE",
  mutun: "/images/mutun.jpg",
  coastal: "/images/hiu.jpg",
  wayKambas: "/images/kambas.jpeg",
};

function seedIfEmpty(db: DatabaseSync) {
  const countRow = db.prepare("SELECT COUNT(*) as cnt FROM users").get() as {
    cnt: number;
  };
  if (countRow.cnt > 0) return;

  const now = "2026-11-24T09:00:00.000Z";
  const earlier = "2026-11-20T10:15:00.000Z";
  const older = "2026-10-12T08:00:00.000Z";

  // 1. Seed Users (Admin, Manager, Visitor)
  const adminId = "00000000-0000-4000-8000-000000000001";
  const managerId = "00000000-0000-4000-8000-000000000002";
  const visitorId = "00000000-0000-4000-8000-000000000003";

  const insertUser = db.prepare(
    `INSERT INTO users (id, full_name, email, password_hash, role, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertUser.run(
    adminId,
    "Sari Dewi",
    "sari.admin@lampunghub.id",
    hashPassword("AdminLampung2026!"),
    "admin",
    "active",
    older,
    now
  );
  insertUser.run(
    managerId,
    "Raka Pratama",
    "raka.pengelola@lampunghub.id",
    hashPassword("Pengelola2026!"),
    "manager",
    "active",
    older,
    now
  );
  insertUser.run(
    visitorId,
    "Budi Santoso",
    "budi.pengunjung@lampunghub.id",
    hashPassword("Wisatawan2026!"),
    "visitor",
    "active",
    older,
    now
  );

  // 2. Seed Regions (Kabupaten/Kota di Lampung)
  const regions = [
    { id: "reg-pesawaran", name: "Kab. Pesawaran", region_type: "Kabupaten" },
    { id: "reg-tanggamus", name: "Kab. Tanggamus", region_type: "Kabupaten" },
    { id: "reg-lambar", name: "Kab. Lampung Barat", region_type: "Kabupaten" },
    { id: "reg-lamtim", name: "Kab. Lampung Timur", region_type: "Kabupaten" },
    { id: "reg-bandar", name: "Kota Bandar Lampung", region_type: "Kota" },
    { id: "reg-lamsel", name: "Kab. Lampung Selatan", region_type: "Kabupaten" },
    { id: "reg-pesisir", name: "Kab. Pesisir Barat", region_type: "Kabupaten" },
  ];
  const insertRegion = db.prepare(
    `INSERT INTO regions (id, name, region_type, province, created_at) VALUES (?, ?, ?, 'Lampung', ?)`
  );
  for (const r of regions) {
    insertRegion.run(r.id, r.name, r.region_type, older);
  }

  // 3. Seed 9 Categories (PRD Section 10.3 & PROMT DSAIN)
  const categories = [
    {
      id: "cat-pantai",
      name: "Pantai",
      slug: "pantai",
      description:
        "Pesisir pasir putih, teluk tenang, dan panorama matahari terbenam.",
      icon: "beach_access",
    },
    {
      id: "cat-pulau",
      name: "Pulau",
      slug: "pulau",
      description:
        "Gugusan pulau tropis dengan perairan jernih dan spot snorkeling.",
      icon: "sailing",
    },
    {
      id: "cat-alam",
      name: "Alam",
      slug: "alam",
      description:
        "Danau vulkanik, perbukitan hijau, dan bentang alam pegunungan.",
      icon: "landscape",
    },
    {
      id: "cat-air-terjun",
      name: "Air Terjun",
      slug: "air-terjun",
      description:
        "Aliran air pegunungan alami di tengah kawasan hutan tropis.",
      icon: "water",
    },
    {
      id: "cat-budaya",
      name: "Budaya",
      slug: "budaya",
      description:
        "Adat istiadat, seni pertunjukan, dan kerajinan tapis Lampung.",
      icon: "theater_comedy",
    },
    {
      id: "cat-sejarah",
      name: "Sejarah",
      slug: "sejarah",
      description: "Museum daerah, situs cagar budaya, dan monumen bersejarah.",
      icon: "museum",
    },
    {
      id: "cat-kuliner",
      name: "Kuliner",
      slug: "kuliner",
      description:
        "Sentra hidangan khas Lampung, seruit, dan kopi robusta pesisir.",
      icon: "restaurant",
    },
    {
      id: "cat-desa-wisata",
      name: "Desa Wisata",
      slug: "desa-wisata",
      description:
        "Pengalaman ekowisata dan kearifan lokal bersama warga setempat.",
      icon: "holiday_village",
    },
    {
      id: "cat-taman-nasional",
      name: "Taman Nasional",
      slug: "taman-nasional",
      description:
        "Kawasan konservasi satwa liar dan hutan hujan dataran rendah.",
      icon: "forest",
    },
  ];
  const insertCat = db.prepare(
    `INSERT INTO categories (id, name, slug, description, icon, is_active) VALUES (?, ?, ?, ?, ?, 1)`
  );
  for (const c of categories) {
    insertCat.run(c.id, c.name, c.slug, c.description, c.icon);
  }

  // 4. Seed 10 PRD Candidate Destinations (Section 15.2 + PROMT DSAIN)
  const destinations = [
    {
      id: "dest-pahawang",
      region_id: "reg-pesawaran",
      category_id: "cat-pulau",
      name: "Pulau Pahawang",
      slug: "pulau-pahawang",
      short_description:
        "Pulau tropis di perairan Teluk Lampung yang dikenal dengan ekosistem terumbu karang, air laut jernih, dan hamparan pasir timbul alami.",
      description:
        "Pulau Pahawang terletak di Kecamatan Marga Punduh, Kabupaten Pesawaran, Provinsi Lampung. Kawasan ini terbagi menjadi Pulau Pahawang Besar dan Pulau Pahawang Kecil, yang dihubungkan oleh jembatan pasir alami saat air laut surut.\n\nPengunjung umumnya datang untuk melakukan snorkeling di taman terumbu karang, menikmati suasana pantai yang tenang, serta menyusuri pulau-pulau kecil di sekitarnya. Karena akses utama menggunakan perahu penyeberangan, kondisi cuaca dan pasang surut laut menjadi faktor penting sebelum berkunjung.",
      address:
        "Kecamatan Marga Punduh, Kabupaten Pesawaran, Provinsi Lampung",
      latitude: -5.6761,
      longitude: 105.2178,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: [
        "Dermaga penyeberangan perahu",
        "Kamar bilas dan toilet umum",
        "Warung makan & penyewaan alat snorkeling warga",
        "Area penginapan warga (homestay)",
      ],
      contact_info: null,
      official_url: null,
      access_notes:
        "Akses umum menuju Pulau Pahawang dilakukan melalui Dermaga Ketapang di Kabupaten Pesawaran menggunakan perahu motor sewaan menuju titik-titik pulau. Waktu tempuh dan jadwal penyeberangan bergantung pada kondisi cuaca serta gelombang laut setempat.",
      verification_status: "verified",
      publication_status: "published",
      last_verified_at: now,
      created_at: older,
      updated_at: now,
      media: [
        {
          url: IMG.pahawang,
          caption: "Pemandangan udara gugusan Pulau Pahawang",
          is_primary: 1,
        },
        {
          url: IMG.pahawangCoral,
          caption: "Ekosistem terumbu karang di perairan Pahawang",
          is_primary: 0,
        },
        {
          url: IMG.pahawangSand,
          caption: "Hamparan pasir timbul alami saat surut",
          is_primary: 0,
        },
      ],
      source: {
        name: "Data Contoh Kurasi PRD Lampung Tourism Hub",
        url: "https://pesawarankab.go.id",
        notes: "Inventarisasi awal kandidat destinasi PRD Seksi 15.2.",
      },
    },
    {
      id: "dest-sari-ringgung",
      region_id: "reg-pesawaran",
      category_id: "cat-pantai",
      name: "Pantai Sari Ringgung",
      slug: "pantai-sari-ringgung",
      short_description:
        "Pantai berpasir putih dengan ombak tenang yang mudah diakses dari pusat Kota Bandar Lampung.",
      description:
        "Pantai Sari Ringgung berada di pesisir Teluk Lampung, Kecamatan Teluk Pandan, Kabupaten Pesawaran. Lokasi ini dikenal memiliki garis pantai landai dengan perairan relatif tenang, masjid apung di lepas pantai, serta akses perahu menuju spot pasir timbul.\n\nKarena jaraknya sekitar 30–45 menit dari Kota Bandar Lampung, pantai ini menjadi salah satu tujuan akhir pekan favorit wisatawan lokal dan keluarga.",
      address:
        "Jl. Way Ratai KM 14, Desa Sidodadi, Kec. Teluk Pandan, Kab. Pesawaran",
      latitude: -5.5702,
      longitude: 105.2528,
      ticket_price_min: 20000,
      ticket_price_max: 25000,
      opening_hours: {
        harian: "07.00 - 18.00 WIB",
        catatan: "Jam dapat berubah pada hari libur nasional",
      },
      facilities: [
        "Area parkir luas",
        "Gazebo tepi pantai",
        "Toilet dan kamar bilas",
        "Mushola & masjid apung",
        "Warung kuliner pesisir",
      ],
      contact_info: null,
      official_url: null,
      access_notes:
        "Dapat ditempuh dengan kendaraan roda dua maupun roda empat melalui Jalan Way Ratai dari arah Teluk Betung, Bandar Lampung.",
      verification_status: "verified",
      publication_status: "published",
      last_verified_at: earlier,
      created_at: older,
      updated_at: earlier,
      media: [
        {
          url: IMG.sariRinggung,
          caption: "Garis pantai pasir putih Pantai Sari Ringgung",
          is_primary: 1,
        },
      ],
      source: {
        name: "Pengelola Kawasan Pantai Sari Ringgung (Contoh PRD)",
        url: null,
        notes: "Tarif dan jam operasional bersifat estimasi data contoh.",
      },
    },
    {
      id: "dest-mutun",
      region_id: "reg-pesawaran",
      category_id: "cat-pantai",
      name: "Pantai Mutun",
      slug: "pantai-mutun",
      short_description:
        "Pantai pesisir Teluk Lampung yang ramah keluarga dengan akses dekat dari Bandar Lampung serta penyeberangan ke Pulau Tangkil.",
      description:
        "Pantai Mutun terletak di Kecamatan Padang Cermin, Kabupaten Pesawaran, dan berseberangan langsung dengan Pulau Tangkil. Kawasan pantai ini menyediakan area bersantai keluarga, pondokan, serta perahu penyeberangan singkat menuju pulau di seberangnya.",
      address: "Desa Sukajaya Lempasing, Kec. Teluk Pandan, Kab. Pesawaran",
      latitude: -5.5125,
      longitude: 105.2611,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: [
        "Pondokan pantai",
        "Area parkir kendaraan",
        "Kamar bilas dan toilet",
        "Perahu penyeberangan Pulau Tangkil",
      ],
      contact_info: null,
      official_url: null,
      access_notes:
        "Sekitar 25 menit perjalanan darat ke arah selatan dari Kota Bandar Lampung melalui jalur Lempasing.",
      verification_status: "verified",
      publication_status: "published",
      last_verified_at: earlier,
      created_at: older,
      updated_at: earlier,
      media: [
        {
          url: IMG.mutun,
          caption: "Pesisir Pantai Mutun menghadap Teluk Lampung",
          is_primary: 1,
        },
      ],
      source: {
        name: "Inventarisasi PRD Seksi 15.2",
        url: null,
        notes: "Harga tiket perlu konfirmasi berkala dengan pengelola.",
      },
    },
    {
      id: "dest-klara",
      region_id: "reg-pesawaran",
      category_id: "cat-pantai",
      name: "Pantai Klara",
      slug: "pantai-klara",
      short_description:
        "Pantai berjejer pohon kelapa dengan perairan dangkal dan dermaga kayu yang tenang di pesisir Pesawaran.",
      description:
        "Pantai Klara (Kelapa Rapat) dikenal dengan deretan pohon kelapa yang teduh di tepi pantai dan perairan dangkal berombak tenang. Tempat ini cocok untuk wisata keluarga dan titik singgah sebelum menyeberang ke pulau-pulau sekitar Teluk Lampung.",
      address: "Gebang, Kec. Teluk Pandan, Kab. Pesawaran, Lampung",
      latitude: -5.5952,
      longitude: 105.2367,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: ["Gazebo", "Dermaga kayu", "Area parkir", "Toilet umum"],
      contact_info: null,
      official_url: null,
      access_notes:
        "Terletak di jalur wisata Way Ratai setelah Pantai Sari Ringgung dan sebelum Dermaga Ketapang.",
      verification_status: "unverified",
      publication_status: "published",
      last_verified_at: null,
      created_at: older,
      updated_at: older,
      media: [
        {
          url: IMG.coastal,
          caption: "Panorama pesisir Pantai Klara Pesawaran",
          is_primary: 1,
        },
      ],
      source: {
        name: "Kandidat Inventarisasi PRD Seksi 15.2",
        url: null,
        notes: "Menunggu verifikasi lapangan detail operasional.",
      },
    },
    {
      id: "dest-ciupang",
      region_id: "reg-pesawaran",
      category_id: "cat-air-terjun",
      name: "Air Terjun Ciupang",
      slug: "air-terjun-ciupang",
      short_description:
        "Air terjun alami di kawasan perbukitan Padang Cermin yang dikelilingi rimbunnya vegetasi tropis.",
      description:
        "Air Terjun Ciupang berada di kawasan perbukitan Desa Sumberjaya, Kecamatan Padang Cermin, Kabupaten Pesawaran. Aliran air yang jernih mengalir di antara tebing batuan alami yang asri, menawarkan suasana sejuk jauh dari keramaian kota.",
      address: "Desa Sumberjaya, Kec. Padang Cermin, Kab. Pesawaran, Lampung",
      latitude: -5.5794,
      longitude: 105.1264,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: ["Area parkir warga", "Jalur trekking sederhana"],
      contact_info: null,
      official_url: null,
      access_notes:
        "Perjalanan dilanjutkan dengan berjalan kaki melewati jalur setapak perkebunan warga. Disarankan menggunakan alas kaki anti selip terutama saat musim hujan.",
      verification_status: "unverified",
      publication_status: "published",
      last_verified_at: null,
      created_at: older,
      updated_at: older,
      media: [
        {
          url: IMG.ciupang,
          caption: "Aliran Air Terjun Ciupang di tengah hutan tropis",
          is_primary: 1,
        },
      ],
      source: {
        name: "Kandidat Inventarisasi PRD Seksi 15.2",
        url: null,
        notes: "Data jam operasional dan tarif resmi belum terverifikasi.",
      },
    },
    {
      id: "dest-way-kambas",
      region_id: "reg-lamtim",
      category_id: "cat-taman-nasional",
      name: "Taman Nasional Way Kambas",
      slug: "taman-nasional-way-kambas",
      short_description:
        "Kawasan konservasi hutan hujan dataran rendah dan pusat pelestarian satwa endemik Sumatera di Lampung Timur.",
      description:
        "Taman Nasional Way Kambas (TNWK) merupakan salah satu taman nasional tertua di Indonesia yang menjadi habitat konservasi gajah sumatera, badak sumatera, serta beragam flora dan fauna hutan hujan dataran rendah.\n\nPengunjung perlu mematuhi aturan kawasan konservasi serta jadwal kunjungan resmi dari Balai Taman Nasional Way Kambas.",
      address:
        "Kecamatan Labuhan Ratu, Kabupaten Lampung Timur, Provinsi Lampung",
      latitude: -4.9278,
      longitude: 105.7772,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: [
        "Pusat informasi konservasi",
        "Area parkir pintu gerbang",
        "Pos penjagaan & pemandu resmi kawasan",
      ],
      contact_info: null,
      official_url: "https://waykambas.org",
      access_notes:
        "Dapat diakses melalui jalan lintas timur Sumatera menuju Kecamatan Labuhan Ratu, Lampung Timur. Pastikan memeriksa status buka kunjungan kawasan konservasi sebelum berangkat.",
      verification_status: "verified",
      publication_status: "published",
      last_verified_at: now,
      created_at: older,
      updated_at: now,
      media: [
        {
          url: IMG.wayKambas,
          caption: "Kawasan konservasi alam Taman Nasional Way Kambas",
          is_primary: 1,
        },
      ],
      source: {
        name: "Balai Taman Nasional Way Kambas / PRD Seksi 15.2",
        url: "https://waykambas.org",
        notes: "Status operasional kunjungan konservasi dapat berubah sewaktu-waktu.",
      },
    },
    {
      id: "dest-kiluan",
      region_id: "reg-tanggamus",
      category_id: "cat-pantai",
      name: "Teluk Kiluan",
      slug: "teluk-kiluan",
      short_description:
        "Teluk pesisir selatan yang dikenal dengan laguna alami, tebing karang, serta habitat perairan lepas pantai.",
      description:
        "Teluk Kiluan terletak di Pekon Kiluan Negeri, Kecamatan Kelumbayan, Kabupaten Tanggamus. Kawasan ini menawarkan panorama teluk berair jernih, Laguna Gayau di balik bukit karang, serta wisata pengamatan lumba-lumba di perairan lepas pada pagi hari saat cuaca mendukung.",
      address:
        "Pekon Kiluan Negeri, Kec. Kelumbayan, Kab. Tanggamus, Lampung",
      latitude: -5.7647,
      longitude: 105.1072,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: [
        "Homestay & penginapan warga",
        "Perahu jukung wisata",
        "Warung makan lokal",
      ],
      contact_info: null,
      official_url: null,
      access_notes:
        "Jalur darat dari Bandar Lampung melewati Padang Cermin dan Bawang membutuhkan waktu sekitar 3–4 jam dengan kontur jalan berkelok dan menanjak.",
      verification_status: "verified",
      publication_status: "published",
      last_verified_at: earlier,
      created_at: older,
      updated_at: earlier,
      media: [
        {
          url: IMG.kiluan,
          caption: "Pemandangan Teluk Kiluan Kabupaten Tanggamus",
          is_primary: 1,
        },
      ],
      source: {
        name: "Inventarisasi PRD Seksi 15.2",
        url: null,
        notes: "Koordinat kawasan teluk terverifikasi.",
      },
    },
    {
      id: "dest-danau-ranau",
      region_id: "reg-lambar",
      category_id: "cat-alam",
      name: "Danau Ranau",
      slug: "danau-ranau",
      short_description:
        "Danau vulkanik dataran tinggi dengan udara sejuk dan latar panorama perbukitan yang tenang di perbatasan Lampung Barat.",
      description:
        "Danau Ranau merupakan danau tektonik-vulkanik terbesar kedua di Pulau Sumatera yang wilayahnya melintasi Kabupaten Lampung Barat (Provinsi Lampung) dan Kabupaten OKU Selatan (Sumatera Selatan). Di kawasan pesisir Lampung Barat, pengunjung dapat menikmati panorama Gunung Seminung, udara sejuk dataran tinggi, dan pemandian air panas alami.",
      address:
        "Kecamatan Lumbok Seminung, Kabupaten Lampung Barat (Lintas Provinsi)",
      latitude: -4.8644,
      longitude: 103.9389,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: [
        "Area dermaga & tepi danau",
        "Penginapan / resort tepi danau",
        "Warung kuliner ikan air tawar",
      ],
      contact_info: null,
      official_url: null,
      access_notes:
        "Ditempuh melalui jalur Liwa, Kabupaten Lampung Barat menuju kawasan Lumbok Seminung. Catatan PRD: destinasi lintas kabupaten/provinsi dengan batas administratif khusus.",
      verification_status: "needs_review",
      publication_status: "published",
      last_verified_at: "2026-04-10T08:00:00.000Z",
      created_at: older,
      updated_at: "2026-04-10T08:00:00.000Z",
      media: [
        {
          url: IMG.ranau,
          caption: "Panorama Danau Ranau dan perbukitan Seminung",
          is_primary: 1,
        },
      ],
      source: {
        name: "Inventarisasi PRD Seksi 15.2",
        url: null,
        notes: "Perlu peninjauan ulang berkala (> 6 bulan sejak verifikasi terakhir).",
      },
    },
    {
      id: "dest-museum-lampung",
      region_id: "reg-bandar",
      category_id: "cat-sejarah",
      name: "Museum Lampung",
      slug: "museum-lampung",
      short_description:
        "Pusat pelestarian sejarah, artefak geologis, dan koleksi budaya masyarakat Lampung di pusat Kota Bandar Lampung.",
      description:
        "Museum Negeri Provinsi Lampung 'Ruwa Jurai' menyimpan lebih dari ribuan koleksi benda bersejarah, mulai dari artefak prasejarah, keramik kuno, kain tapis tradisional, naskah kuno beraksara Lampung, hingga perlengkapan adat pepadun dan saibatin.",
      address:
        "Jl. ZA. Pagar Alam No. 64, Gedong Meneng, Kec. Rajabasa, Kota Bandar Lampung",
      latitude: -5.3736,
      longitude: 105.2414,
      ticket_price_min: 5000,
      ticket_price_max: 10000,
      opening_hours: {
        "Selasa - Minggu": "08.00 - 15.00 WIB",
        Senin: "Tutup",
      },
      facilities: [
        "Ruang pamer tetap & temporer",
        "Area parkir luas",
        "Toilet umum",
        "Pemandu edukasi museum",
      ],
      contact_info: null,
      official_url: null,
      access_notes:
        "Berada di jalur utama Jalan ZA. Pagar Alam Kota Bandar Lampung, mudah dijangkau transportasi umum maupun kendaraan pribadi.",
      verification_status: "verified",
      publication_status: "published",
      last_verified_at: now,
      created_at: older,
      updated_at: now,
      media: [
        {
          url: IMG.museum,
          caption: "Koleksi arsitektur tradisional dan budaya di Museum Lampung",
          is_primary: 1,
        },
      ],
      source: {
        name: "UPTD Museum Negeri Provinsi Lampung (Contoh PRD)",
        url: null,
        notes: "Data jam kunjung reguler; konfirmasi untuk kunjungan rombongan.",
      },
    },
    {
      id: "dest-tnbbs",
      region_id: "reg-lambar",
      category_id: "cat-taman-nasional",
      name: "Taman Nasional Bukit Barisan Selatan",
      slug: "taman-nasional-bukit-barisan-selatan",
      short_description:
        "Kawasan hutan hujan tropis warisan dunia di gugusan Bukit Barisan (lintas kabupaten/provinsi) yang sedang disiapkan untuk publikasi.",
      description:
        "Taman Nasional Bukit Barisan Selatan (TNBBS) membentang di sepanjang gugusan pegunungan Bukit Barisan mencakup wilayah Kabupaten Tanggamus, Lampung Barat, Pesisir Barat, hingga sebagian Provinsi Bengkulu. Kawasan ini merupakan Situs Warisan Hutan Hujan Tropis Sumatera.",
      address:
        "Wilayah Kabupaten Tanggamus, Lampung Barat & Pesisir Barat (Lintas Wilayah)",
      latitude: -5.2528,
      longitude: 104.2489,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: ["Pos pengamatan kawasan konservasi", "Jalur riset & ekowisata terbatas"],
      contact_info: null,
      official_url: null,
      access_notes:
        "Kunjungan ke zona pemanfaatan ekowisata memerlukan perizinan resmi dari Balai Besar TNBBS.",
      verification_status: "needs_review",
      publication_status: "archived",
      last_verified_at: null,
      created_at: older,
      updated_at: earlier,
      media: [
        {
          url: IMG.ciupang,
          caption: "Kawasan hutan hujan tropis Bukit Barisan Selatan",
          is_primary: 1,
        },
      ],
      source: {
        name: "Kandidat Inventarisasi PRD Seksi 15.2",
        url: null,
        notes: "Diarsipkan sementara menunggu konfirmasi zona kunjungan resmi lintas kabupaten.",
      },
    },
  ];

  const insertDest = db.prepare(`
    INSERT INTO destinations (
      id, region_id, category_id, name, slug, short_description, description,
      address, latitude, longitude, ticket_price_min, ticket_price_max,
      opening_hours, facilities, contact_info, official_url, access_notes,
      verification_status, publication_status, last_verified_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMedia = db.prepare(`
    INSERT INTO destination_media (id, destination_id, media_url, media_type, caption, is_primary, uploaded_at)
    VALUES (?, ?, ?, 'image', ?, ?, ?)
  `);

  const insertSource = db.prepare(`
    INSERT INTO destination_sources (id, destination_id, source_name, source_url, collected_at, verified_by, verified_at, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const d of destinations) {
    insertDest.run(
      d.id,
      d.region_id,
      d.category_id,
      d.name,
      d.slug,
      d.short_description,
      d.description,
      d.address,
      d.latitude,
      d.longitude,
      d.ticket_price_min,
      d.ticket_price_max,
      d.opening_hours ? JSON.stringify(d.opening_hours) : null,
      JSON.stringify(d.facilities),
      d.contact_info ? JSON.stringify(d.contact_info) : null,
      d.official_url,
      d.access_notes,
      d.verification_status,
      d.publication_status,
      d.last_verified_at,
      d.created_at,
      d.updated_at
    );

    for (const m of d.media) {
      insertMedia.run(
        crypto.randomUUID(),
        d.id,
        m.url,
        m.caption,
        m.is_primary,
        d.created_at
      );
    }

    insertSource.run(
      crypto.randomUUID(),
      d.id,
      d.source.name,
      d.source.url,
      d.created_at,
      d.verification_status === "verified" ? adminId : null,
      d.last_verified_at,
      d.source.notes
    );
  }

  // 5. Assign destinations to manager Raka Pratama
  const insertAssign = db.prepare(`
    INSERT INTO manager_destinations (id, user_id, destination_id, assigned_at)
    VALUES (?, ?, ?, ?)
  `);
  insertAssign.run(crypto.randomUUID(), managerId, "dest-pahawang", older);
  insertAssign.run(crypto.randomUUID(), managerId, "dest-sari-ringgung", older);

  // 6. Seed Submissions (pending, approved, rejected, draft)
  const insertSub = db.prepare(`
    INSERT INTO destination_submissions (
      id, destination_id, submitted_by, title, payload, status, reviewed_by, review_note, submitted_at, reviewed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertSub.run(
    "sub-004",
    "dest-pahawang",
    managerId,
    "Pulau Pahawang — Pembaruan Catatan Akses & Sumber",
    JSON.stringify({
      name: "Pulau Pahawang",
      category_id: "cat-pulau",
      region_id: "reg-pesawaran",
      short_description:
        "Pulau tropis di perairan Teluk Lampung yang dikenal dengan ekosistem terumbu karang, air laut jernih, dan hamparan pasir timbul alami.",
      description:
        "Pulau Pahawang terletak di Kecamatan Marga Punduh, Kabupaten Pesawaran, Provinsi Lampung. Kawasan ini terbagi menjadi Pulau Pahawang Besar dan Pulau Pahawang Kecil, yang dihubungkan oleh jembatan pasir alami saat air laut surut.",
      address:
        "Kecamatan Marga Punduh, Kabupaten Pesawaran, Provinsi Lampung",
      latitude: -5.6761,
      longitude: 105.2178,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: [
        "Dermaga penyeberangan perahu",
        "Kamar bilas dan toilet umum",
        "Warung makan & penyewaan alat snorkeling warga",
        "Area penginapan warga (homestay)",
      ],
      contact_info: null,
      official_url: null,
      access_notes:
        "Akses umum menuju Pulau Pahawang dilakukan melalui Dermaga Ketapang di Kabupaten Pesawaran menggunakan perahu motor sewaan menuju titik-titik pulau. Jadwal penyeberangan bergantung pada kondisi cuaca dan pasang surut laut setempat.",
      source_name: "Pengelola Lokal Desa Wisata Pahawang",
      source_url: null,
      source_notes: "Konfirmasi titik keberangkatan utama dari Dermaga Ketapang.",
    }),
    "pending",
    null,
    null,
    now,
    null
  );

  insertSub.run(
    "sub-003",
    "dest-sari-ringgung",
    managerId,
    "Pantai Sari Ringgung — Penambahan Jam Operasional",
    JSON.stringify({
      name: "Pantai Sari Ringgung",
      category_id: "cat-pantai",
      region_id: "reg-pesawaran",
      short_description:
        "Pantai berpasir putih dengan ombak tenang yang mudah diakses dari pusat Kota Bandar Lampung.",
      description:
        "Pantai Sari Ringgung berada di pesisir Teluk Lampung dengan akses darat yang mudah dari Kota Bandar Lampung.",
      address: "Desa Sidodadi, Kec. Teluk Pandan, Kab. Pesawaran",
      latitude: -5.5702,
      longitude: 105.2528,
      ticket_price_min: 20000,
      ticket_price_max: 25000,
      opening_hours: { harian: "24 Jam" },
      facilities: ["Area parkir luas", "Gazebo tepi pantai", "Toilet"],
      contact_info: null,
      official_url: null,
      access_notes: "Akses darat via Jl. Way Ratai.",
      source_name: "Catatan Lapangan Pengelola",
      source_url: null,
      source_notes: "Draft awal perubahan jam buka.",
    }),
    "rejected",
    adminId,
    "Sumber informasi jam operasional 24 jam belum mencantumkan konfirmasi resmi pengelola kawasan.",
    earlier,
    now
  );

  insertSub.run(
    "sub-002",
    "dest-pahawang",
    managerId,
    "Pulau Pahawang — Deskripsi & Fasilitas",
    JSON.stringify({
      name: "Pulau Pahawang",
      category_id: "cat-pulau",
      region_id: "reg-pesawaran",
      short_description:
        "Pulau tropis di perairan Teluk Lampung yang dikenal dengan ekosistem terumbu karang, air laut jernih, dan hamparan pasir timbul alami.",
      description:
        "Pulau Pahawang terletak di Kecamatan Marga Punduh, Kabupaten Pesawaran.",
      address:
        "Kecamatan Marga Punduh, Kabupaten Pesawaran, Provinsi Lampung",
      latitude: -5.6761,
      longitude: 105.2178,
      ticket_price_min: null,
      ticket_price_max: null,
      opening_hours: null,
      facilities: [
        "Dermaga penyeberangan perahu",
        "Kamar bilas dan toilet umum",
      ],
      contact_info: null,
      official_url: null,
      access_notes: "Melalui Dermaga Ketapang.",
      source_name: "Data Contoh Kurasi PRD Lampung Tourism Hub",
      source_url: null,
    }),
    "approved",
    adminId,
    "Terverifikasi sesuai standar data PRD.",
    older,
    earlier
  );

  insertSub.run(
    "sub-005",
    "dest-sari-ringgung",
    managerId,
    "Pantai Sari Ringgung — Draft Pembaruan Kontak Resmi",
    JSON.stringify({
      name: "Pantai Sari Ringgung",
      category_id: "cat-pantai",
      region_id: "reg-pesawaran",
      short_description:
        "Pantai berpasir putih dengan ombak tenang yang mudah diakses dari pusat Kota Bandar Lampung.",
      description:
        "Pantai Sari Ringgung berada di pesisir Teluk Lampung, Kecamatan Teluk Pandan, Kabupaten Pesawaran.",
      address: "Jl. Way Ratai KM 14, Desa Sidodadi, Kab. Pesawaran",
      latitude: -5.5702,
      longitude: 105.2528,
      ticket_price_min: 20000,
      ticket_price_max: 25000,
      opening_hours: { harian: "07.00 - 18.00 WIB" },
      facilities: ["Area parkir luas", "Gazebo tepi pantai", "Mushola"],
      contact_info: null,
      official_url: null,
      access_notes: "Jalur Jalan Way Ratai.",
      source_name: "Menunggu konfirmasi nomor telepon pengelola",
      source_url: null,
    }),
    "draft",
    null,
    null,
    now,
    null
  );

  // 7. Seed Audit Logs
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, entity_label, before_data, after_data, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAudit.run(
    crypto.randomUUID(),
    adminId,
    "APPROVE_SUBMISSION",
    "destination_submission",
    "sub-002",
    "Pulau Pahawang (SUB-002)",
    JSON.stringify({ status: "pending" }),
    JSON.stringify({ status: "approved", publication_status: "published" }),
    earlier
  );

  insertAudit.run(
    crypto.randomUUID(),
    adminId,
    "REJECT_SUBMISSION",
    "destination_submission",
    "sub-003",
    "Pantai Sari Ringgung (SUB-003)",
    JSON.stringify({ status: "pending" }),
    JSON.stringify({
      status: "rejected",
      review_note:
        "Sumber informasi jam operasional 24 jam belum mencantumkan konfirmasi resmi pengelola kawasan.",
    }),
    now
  );

  insertAudit.run(
    crypto.randomUUID(),
    managerId,
    "SUBMIT_UPDATE",
    "destination_submission",
    "sub-004",
    "Pulau Pahawang (SUB-004)",
    null,
    JSON.stringify({
      status: "pending",
      note: "Pembaruan catatan akses Dermaga Ketapang",
    }),
    now
  );
}
