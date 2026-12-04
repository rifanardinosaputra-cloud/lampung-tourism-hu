import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="bg-primary text-on-primary border-t border-on-primary/15 py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <BrandLogo variant="compact" />
            <span className="font-headline text-title-lg">
              Lampung Tourism Hub
            </span>
          </div>
          <p className="font-body text-body-sm text-surface-container max-w-xs">
            Platform informasi pariwisata digital terpadu untuk menemukan,
            membandingkan, dan merencanakan kunjungan ke destinasi wisata di
            Provinsi Lampung.
          </p>
        </div>

        <div className="md:col-span-2 flex flex-col gap-3">
          <h3 className="font-label text-label-md text-lime-accent uppercase">
            NAVIGASI
          </h3>
          <Link
            href="/"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Home
          </Link>
          <Link
            href="/direktori"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Jelajahi Wisata
          </Link>
          <Link
            href="/#kategori-wisata"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Kategori
          </Link>
          <Link
            href="/peta"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Peta Wisata
          </Link>
        </div>

        <div className="md:col-span-3 flex flex-col gap-3">
          <h3 className="font-label text-label-md text-lime-accent uppercase">
            KATEGORI POPULER
          </h3>
          <Link
            href="/direktori?category=pantai"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Pantai &amp; Pulau
          </Link>
          <Link
            href="/direktori?category=alam"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Alam &amp; Air Terjun
          </Link>
          <Link
            href="/direktori?category=sejarah"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Budaya &amp; Sejarah
          </Link>
          <Link
            href="/direktori?category=taman-nasional"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Taman Nasional
          </Link>
        </div>

        <div className="md:col-span-3 flex flex-col gap-3">
          <h3 className="font-label text-label-md text-lime-accent uppercase">
            INFORMASI &amp; PORTAL
          </h3>
          <Link
            href="/login"
            className="font-body text-body-sm text-surface-container hover:text-lime-accent"
          >
            Portal Pengelola &amp; Admin
          </Link>
          <p className="font-body text-body-sm text-surface-container">
            Kontak resmi: Belum tersedia (Data demonstrasi MVP)
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-12 pt-8 border-t border-on-primary/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-body-sm text-surface-container">
        <p>© 2026 Lampung Tourism Hub. Hak cipta dilindungi.</p>
        <div className="flex items-center gap-6">
          <Link href="/kebijakan-privasi" className="hover:text-lime-accent">
            Kebijakan Privasi
          </Link>
          <Link href="/syarat-ketentuan" className="hover:text-lime-accent">
            Syarat &amp; Ketentuan
          </Link>
        </div>
      </div>
    </footer>
  );
}
