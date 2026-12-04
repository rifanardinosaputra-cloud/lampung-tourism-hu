import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getCurrentUser } from "@/lib/auth";

export default async function PrivacyPolicyPage() {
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
          Kebijakan Privasi
        </h1>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 lg:p-8 flex flex-col gap-4 text-body-md text-on-surface-variant">
          <p>
            Lampung Tourism Hub mengumpulkan data pribadi seminimal mungkin
            sesuai prinsip perlindungan data pribadi (PRD Seksi 16).
          </p>
          <h2 className="font-headline text-title-lg text-on-surface mt-2">
            1. Data yang Dikumpulkan
          </h2>
          <p>
            Wisatawan dapat menjelajahi direktori dan peta tanpa membuat akun.
            Untuk pengelola destinasi dan administrator, sistem hanya menyimpan
            nama lengkap, alamat email, kata sandi terenkripsi (hash), peran
            akun, dan catatan aktivitas moderasi.
          </p>
          <h2 className="font-headline text-title-lg text-on-surface mt-2">
            2. Lokasi Perangkat
          </h2>
          <p>
            Platform tidak mengumpulkan lokasi presisi wisatawan di latar
            belakang. Tautan navigasi diarahkan ke layanan peta eksternal atas
            inisiatif pengguna.
          </p>
          <h2 className="font-headline text-title-lg text-on-surface mt-2">
            3. Penghapusan &amp; Penonaktifan Akun
          </h2>
          <p>
            Pengguna atau pengelola dapat mengajukan penonaktifan akun melalui
            administrator platform tanpa menghilangkan jejak audit perubahan data
            publik yang sudah diterbitkan.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
