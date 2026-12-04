import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DestinationCard } from "@/components/DestinationCard";
import { InteractiveMap } from "@/components/InteractiveMap";
import { SafeImage } from "@/components/SafeImage";
import { getCurrentUser } from "@/lib/auth";
import {
  listCategories,
  listDestinations,
  listMapDestinations,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const HERO_IMG = "/images/Pahawang.jpg";
const HIGHLIGHT_BAHARI = "/images/wisata_bahari.jpeg";
const HIGHLIGHT_ALAM = "/images/terjun.jpg";
const HIGHLIGHT_BUDAYA = "/images/museum.jpg";
const CTA_COASTAL = "/images/hiu.jpg";

export default async function HomePage() {
  const user = await getCurrentUser();
  const categories = listCategories(true);
  const { items: featured } = listDestinations({ limit: 6, sort: "newest" });
  const mapItems = listMapDestinations({});

  return (
    <>
      <Navbar active="home" transparentHero user={user} />

      <main>
        {/* SECTION 01: CINEMATIC HERO */}
        <section
          id="beranda"
          className="relative min-h-screen flex items-end pb-16 pt-32 overflow-hidden bg-primary"
        >
          <div className="absolute inset-0 z-0">
            <SafeImage
              src={HERO_IMG}
              alt="Pemandangan udara gugusan pulau tropis dan perairan biru jernih di Lampung"
              className="w-full h-full object-cover scale-105 transition-transform duration-image-zoom"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-primary/80 via-primary/65 to-primary/95" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 flex flex-col items-start gap-6 animate-hero-rise">
              <span className="inline-flex items-center px-3 py-1 rounded-sm bg-lime-accent text-on-lime-accent uppercase">
                <span className="font-label text-label-md">
                  EXPLORE LAMPUNG, INDONESIA
                </span>
              </span>

              <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-on-primary text-balance">
                Discover the Beauty of Lampung
              </h1>

              <p className="font-body text-body-lg text-on-primary max-w-2xl text-pretty">
                Temukan pesona wisata Lampung, mulai dari pantai eksotis, pulau
                tropis, keindahan alam, hingga kekayaan budaya dalam satu
                platform terstruktur dan terverifikasi.
              </p>

              {/* Quick Search Form from Beranda (FR-01) */}
              <form
                action="/direktori"
                method="GET"
                className="w-full max-w-xl flex flex-col sm:flex-row gap-2.5 bg-primary/75 backdrop-blur-md p-2 rounded-md border border-on-primary/20"
              >
                <label className="relative flex-1 flex items-center">
                  <span className="sr-only">Cari destinasi wisata Lampung</span>
                  <span
                    className="material-symbols-outlined absolute left-3 text-surface-container pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    name="q"
                    type="search"
                    placeholder="Cari Pahawang, Teluk Kiluan, Danau Ranau..."
                    className="w-full pl-10 pr-3 py-2.5 rounded bg-on-primary/10 border border-on-primary/15 text-body-md text-on-primary placeholder:text-surface-container/75 focus:outline-none focus:border-lime-accent"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-lime-accent text-on-lime-accent hover:bg-lime-accent-hover font-body text-label-lg transition-colors duration-state-change shrink-0"
                >
                  <span>Cari Destinasi</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/direktori"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-lime-accent text-on-lime-accent hover:bg-lime-accent-hover transition-colors duration-state-change"
                >
                  <span className="font-body text-label-lg">
                    Jelajahi Destinasi
                  </span>
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    explore
                  </span>
                </Link>

                <Link
                  href="/peta"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary/70 backdrop-blur-md text-on-primary border border-on-primary/35 hover:bg-primary/90 transition-colors duration-state-change"
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    map
                  </span>
                  <span className="font-body text-label-lg">
                    Lihat Peta Wisata
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-6">
              <div className="w-full max-w-sm rounded-md bg-primary/80 backdrop-blur-md border border-on-primary/20 p-5 text-on-primary">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-on-primary/15">
                  <span className="font-label text-label-md text-lime-accent uppercase">
                    SOROTAN WILAYAH
                  </span>
                  <span
                    className="w-2 h-2 rounded-full bg-lime-accent"
                    aria-hidden="true"
                  />
                </div>
                <div className="pt-3 flex flex-col gap-1.5">
                  <p className="font-headline text-title-lg text-on-primary">
                    Provinsi Lampung
                  </p>
                  <p className="font-body text-body-sm text-surface-container">
                    Pesisir Teluk Lampung, Pegunungan Bukit Barisan, hingga Taman
                    Nasional.
                  </p>
                  <p className="font-label text-label-sm text-surface-container pt-2 uppercase">
                    TRANSPARANSI DATA · SUMBER &amp; TANGGAL PEMBARUAN TERCATAT
                  </p>
                </div>
              </div>

              <a
                href="#pengenalan"
                className="inline-flex items-center gap-3 text-on-primary hover:text-lime-accent transition-colors duration-state-change"
              >
                <span className="font-label text-label-md uppercase">
                  GULIR UNTUK MENJELAJAHI
                </span>
                <span className="w-8 h-8 rounded-full border border-on-primary/40 inline-flex items-center justify-center">
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    south
                  </span>
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 02: INTRODUCTION */}
        <section
          id="pengenalan"
          className="relative z-10 -mt-6 rounded-t-xl bg-surface-container-lowest py-20 lg:py-24 border-t border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-14">
              <div className="lg:col-span-7 flex flex-col gap-4">
                <span className="inline-flex w-max px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
                  TENTANG DESTINASI
                </span>
                <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                  Keindahan Lampung dalam Satu Perjalanan
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                  Jelajahi beragam destinasi wisata Lampung melalui informasi
                  yang terstruktur, lokasi yang jelas, serta tanggal pembaruan
                  yang ditampilkan secara transparan.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              <article className="md:col-span-5 group rounded-md overflow-hidden bg-surface border border-outline-variant flex flex-col justify-between">
                <div className="aspect-[4/3] overflow-hidden bg-surface-container">
                  <SafeImage
                    src={HIGHLIGHT_BAHARI}
                    alt="Teluk Kiluan dengan perairan biru dan perbukitan hijau di Lampung"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-image-zoom"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <span className="font-label text-label-md text-tertiary uppercase">
                    01 · PESISIR &amp; PULAU
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    Wisata Bahari
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Gugusan pulau tropis, teluk tenang, dan pantai berpasir putih
                    di sepanjang pesisir Teluk Lampung hingga Samudra Hindia.
                  </p>
                </div>
              </article>

              <article className="md:col-span-4 group rounded-md overflow-hidden bg-surface border border-outline-variant flex flex-col justify-between">
                <div className="aspect-[4/3] overflow-hidden bg-surface-container">
                  <SafeImage
                    src={HIGHLIGHT_ALAM}
                    alt="Air terjun alami di tengah hutan hijau Lampung"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-image-zoom"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <span className="font-label text-label-md text-tertiary uppercase">
                    02 · HUTAN &amp; DANAU
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    Wisata Alam
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Air terjun sejuk, danau vulkanik dataran tinggi, dan kawasan
                    konservasi taman nasional yang kaya keanekaragaman hayati.
                  </p>
                </div>
              </article>

              <article className="md:col-span-3 group rounded-md overflow-hidden bg-primary text-on-primary flex flex-col justify-between">
                <div className="aspect-[4/3] overflow-hidden bg-primary-container">
                  <SafeImage
                    src={HIGHLIGHT_BUDAYA}
                    alt="Warisan arsitektur tradisional dan kain tapis khas Lampung"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-image-zoom"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <span className="font-label text-label-md text-lime-accent uppercase">
                    03 · WARISAN LOKAL
                  </span>
                  <h3 className="font-headline text-headline-md text-on-primary">
                    Wisata Budaya
                  </h3>
                  <p className="font-body text-body-md text-surface-container">
                    Jejak sejarah, museum daerah, desa wisata, dan ragam tradisi
                    masyarakat Lampung yang lestari.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 03: DESTINATION CATEGORIES */}
        <section
          id="kategori-wisata"
          className="py-20 bg-surface border-t border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="flex flex-col gap-3">
                <span className="inline-flex w-max px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
                  KATEGORI WISATA
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Explore by Experience
                </h2>
              </div>
              <p className="font-body text-body-md text-on-surface-variant max-w-md">
                Pilih kategori pengalaman untuk menyaring direktori destinasi
                wisata di seluruh kabupaten dan kota di Lampung.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/direktori?category=${cat.slug}`}
                  className="group p-5 rounded-md bg-surface-container-lowest border border-outline-variant hover:border-primary flex items-start justify-between gap-4 transition-colors duration-state-change"
                >
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      KATEGORI
                    </span>
                    <h3 className="font-headline text-title-lg text-on-surface mt-1">
                      {cat.name}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">
                      {cat.description}
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-surface-container text-primary group-hover:bg-lime-accent group-hover:text-on-lime-accent inline-flex items-center justify-center shrink-0 transition-colors duration-state-change">
                    <span
                      className="material-symbols-outlined text-body-lg"
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 04: FEATURED DESTINATIONS */}
        <section
          id="destinasi-pilihan"
          className="py-20 bg-surface-container-lowest border-t border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="flex flex-col gap-3">
                <span className="inline-flex w-max px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
                  DIREKTORI PUBLIK
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Destinasi Pilihan Lampung
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant">
                  Hanya destinasi berstatus terbit yang ditampilkan; setiap entri
                  mencantumkan status verifikasi dan tanggal pembaruan.
                </p>
              </div>
              <Link
                href="/direktori"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg transition-colors duration-state-change shrink-0"
              >
                <span>Lihat Semua Destinasi</span>
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {featured.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 05: INTERACTIVE TOURISM MAP */}
        <section
          id="peta-wisata"
          className="py-20 bg-surface border-t border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div className="flex flex-col gap-3">
                <span className="inline-flex w-max px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
                  PETA LOKASI
                </span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Temukan Destinasi di Peta
                </h2>
                <p className="font-body text-body-md text-on-surface-variant max-w-xl">
                  Pilih penanda destinasi pada peta OpenStreetMap untuk melihat
                  ringkasan lokasi dan membuka tautan navigasi eksternal.
                </p>
              </div>
              <Link
                href="/peta"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg shrink-0"
              >
                <span>Buka Peta Penuh</span>
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  open_in_full
                </span>
              </Link>
            </div>

            <InteractiveMap destinations={mapItems} heightClass="h-[480px]" />
          </div>
        </section>

        {/* SECTION 06: WHY LAMPUNG TOURISM HUB */}
        <section
          id="tentang-kami"
          className="py-20 bg-surface-container-lowest border-t border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="max-w-2xl mb-12 flex flex-col gap-3">
              <span className="inline-flex w-max px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
                KEUNGGULAN PLATFORM
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Semua Informasi Wisata dalam Satu Platform
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-md bg-surface border border-outline-variant flex flex-col gap-3">
                <span className="w-10 h-10 rounded bg-primary text-lime-accent inline-flex items-center justify-center">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    folder_managed
                  </span>
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Direktori Wisata Terpusat
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Seluruh destinasi wisata lintas kabupaten dan kota terhimpun
                  dalam satu struktur informasi yang rapi.
                </p>
              </div>

              <div className="p-6 rounded-md bg-surface border border-outline-variant flex flex-col gap-3">
                <span className="w-10 h-10 rounded bg-primary text-lime-accent inline-flex items-center justify-center">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    filter_alt
                  </span>
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Pencarian &amp; Filter
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Saring tempat wisata berdasarkan kategori pengalaman, wilayah
                  administratif, dan kata kunci secara instan.
                </p>
              </div>

              <div className="p-6 rounded-md bg-surface border border-outline-variant flex flex-col gap-3">
                <span className="w-10 h-10 rounded bg-primary text-lime-accent inline-flex items-center justify-center">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    location_on
                  </span>
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Peta Lokasi Interaktif
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Lihat persebaran destinasi di peta provinsi beserta tautan
                  menuju aplikasi navigasi eksternal.
                </p>
              </div>

              <div className="p-6 rounded-md bg-surface border border-outline-variant flex flex-col gap-3">
                <span className="w-10 h-10 rounded bg-primary text-lime-accent inline-flex items-center justify-center">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    verified_user
                  </span>
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Informasi Terverifikasi
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Setiap pembaruan data melalui proses peninjauan dan
                  menampilkan status verifikasi secara transparan.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 07: CALL TO ACTION */}
        <section
          id="portal-pengelola"
          className="relative py-24 overflow-hidden bg-primary text-on-primary"
        >
          <SafeImage
            src={CTA_COASTAL}
            alt="Panorama pesisir Lampung"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center flex flex-col items-center gap-6">
            <span className="px-3 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
              MULAI PERJALANAN
            </span>
            <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-on-primary text-balance">
              Perjalananmu ke Lampung Dimulai di Sini.
            </h2>
            <p className="font-body text-body-lg text-surface-container max-w-xl">
              Temukan destinasi favoritmu atau masuk ke Portal Pengelola untuk
              mengajukan pembaruan informasi destinasi resmi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/direktori"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-lime-accent text-on-lime-accent hover:bg-lime-accent-hover font-body text-label-lg transition-colors duration-state-change"
              >
                <span>Mulai Jelajahi Lampung</span>
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary/80 border border-on-primary/35 text-on-primary hover:bg-primary font-body text-label-lg transition-colors duration-state-change"
              >
                <span>Masuk Portal Pengelola</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
