import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";

export default async function TermsPage() {
  const user = await getCurrentUser();
  return (
    <>
      <Navbar user={user} />
      <main className="max-w-4xl mx-auto px-6 lg:px-8 py-14 flex flex-col gap-6 min-h-screen">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-body text-label-lg text-primary hover:text-tertiary"
        >
          <span className="material-symbols-outlined text-body-lg">
            arrow_back
          </span>
          <span>Kembali ke Beranda</span>
        </Link>
        <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-on-surface">
          Syarat &amp; Ketentuan Penggunaan
        </h1>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 lg:p-8 flex flex-col gap-4 text-body-md text-on-surface-variant">
          <p>
            Lampung Tourism Hub menyediakan informasi direktori wisata di
            Provinsi Lampung sebagai panduan perencanaan perjalanan.
          </p>
          <h2 className="font-headline text-title-lg text-on-surface mt-2">
            1. Transparansi &amp; Batasan Informasi
          </h2>
          <p>
            Platform tidak menjual tiket, tidak memproses transaksi pembayaran,
            dan tidak menjamin kondisi cuaca, ketersediaan kapasitas, atau akses
            jalan secara real-time. Setiap halaman destinasi menampilkan sumber
            informasi dan tanggal verifikasi terakhir.
          </p>
          <h2 className="font-headline text-title-lg text-on-surface mt-2">
            2. Kewajiban Pengelola Destinasi
          </h2>
          <p>
            Pengelola hanya diperkenankan mengajukan pembaruan data dan foto
            yang akurat, berizin resmi, dan memiliki sumber yang dapat
            dipertanggungjawabkan untuk destinasi yang ditugaskan kepadanya.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
