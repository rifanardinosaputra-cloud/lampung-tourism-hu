import Link from "next/link";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DirectoryClient } from "@/components/DirectoryClient";
import { getCurrentUser } from "@/lib/auth";
import {
  listCategories,
  listDestinations,
  listRegions,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    region?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const q = sp.q || "";
  const category = sp.category || "all";
  const region = sp.region || "all";
  const sort = sp.sort === "newest" ? "newest" : "az";
  const page = Number(sp.page || "1") || 1;

  const user = await getCurrentUser();
  const categories = listCategories(true);
  const regions = listRegions();
  const result = listDestinations({
    q,
    category,
    region,
    sort,
    page,
    limit: 9,
  });

  return (
    <>
      <Navbar active="direktori" user={user} />

      <main id="direktori" className="min-h-screen">
        <section className="bg-primary text-on-primary py-14 border-b border-on-primary/15">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-md text-surface-container uppercase"
            >
              <Link href="/" className="hover:text-lime-accent">
                Beranda
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-lime-accent">Jelajahi Wisata</span>
            </nav>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="flex flex-col gap-3 max-w-2xl">
                <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-primary">
                  Jelajahi Destinasi Wisata
                </h1>
                <p className="font-body text-body-lg text-surface-container">
                  Telusuri destinasi wisata terbitan resmi di Provinsi Lampung
                  berdasarkan kategori pengalaman, kabupaten/kota, serta status
                  verifikasi data.
                </p>
              </div>
              <div className="px-4 py-3 rounded-md bg-primary-container/70 border border-on-primary/15 flex items-center gap-3 shrink-0">
                <span
                  className="material-symbols-outlined text-lime-accent"
                  aria-hidden="true"
                >
                  verified_user
                </span>
                <div>
                  <p className="font-label text-label-sm text-lime-accent uppercase">
                    TRANSPARANSI DATA
                  </p>
                  <p className="font-body text-body-sm text-on-primary">
                    Hanya destinasi berstatus terbit yang ditampilkan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Suspense fallback={<div className="p-12 text-center">Memuat...</div>}>
          <DirectoryClient
            initialItems={result.items}
            initialTotal={result.total}
            initialPage={result.page}
            initialTotalPages={result.totalPages}
            categories={categories}
            regions={regions}
            initialQuery={{ q, category, region, sort }}
          />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}
