"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DestinationCard } from "./DestinationCard";
import type { Category, Destination, Region } from "@/lib/types";

interface DirectoryClientProps {
  initialItems: Destination[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
  categories: Category[];
  regions: Region[];
  initialQuery: {
    q: string;
    category: string;
    region: string;
    sort: "az" | "newest";
  };
}

export function DirectoryClient({
  initialItems,
  initialTotal,
  initialPage,
  initialTotalPages,
  categories,
  regions,
  initialQuery,
}: DirectoryClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<Destination[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState(initialQuery.q);
  const [category, setCategory] = useState(initialQuery.category);
  const [region, setRegion] = useState(initialQuery.region);
  const [sort, setSort] = useState<"az" | "newest">(initialQuery.sort);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  async function fetchDirectory(next: {
    q: string;
    category: string;
    region: string;
    sort: "az" | "newest";
    page: number;
  }) {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (next.q.trim()) qs.set("q", next.q.trim());
      if (next.category !== "all") qs.set("category", next.category);
      if (next.region !== "all") qs.set("region", next.region);
      if (next.sort !== "az") qs.set("sort", next.sort);
      if (next.page > 1) qs.set("page", String(next.page));

      const urlStr = qs.toString();
      router.replace(urlStr ? `/direktori?${urlStr}` : "/direktori", {
        scroll: false,
      });

      qs.set("limit", "9");
      const res = await fetch(`/api/v1/destinations?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items);
        setTotal(data.total);
        setPage(data.page);
        setTotalPages(data.totalPages);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const paramCat = searchParams.get("category") || "all";
    const paramReg = searchParams.get("region") || "all";
    const paramQ = searchParams.get("q") || "";
    if (paramCat !== category || paramReg !== region || paramQ !== q) {
      setCategory(paramCat);
      setRegion(paramReg);
      setQ(paramQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  function handleSearchChange(val: string) {
    setQ(val);
    fetchDirectory({ q: val, category, region, sort, page: 1 });
  }

  function handleClear() {
    setQ("");
    setCategory("all");
    setRegion("all");
    setSort("az");
    fetchDirectory({ q: "", category: "all", region: "all", sort: "az", page: 1 });
  }

  return (
    <>
      {/* SEARCH & FILTER TOOLBAR */}
      <section className="bg-surface-container-lowest border-b border-outline-variant py-6 sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5">
              <label className="relative flex items-center">
                <span className="sr-only">Cari destinasi wisata di Lampung</span>
                <span
                  className="material-symbols-outlined absolute left-3.5 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={q}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Cari destinasi wisata di Lampung..."
                  className="w-full pl-11 pr-4 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="region-filter" className="sr-only">
                Filter Kabupaten/Kota
              </label>
              <select
                id="region-filter"
                value={region}
                onChange={(e) => {
                  const val = e.target.value;
                  setRegion(val);
                  fetchDirectory({ q, category, region: val, sort, page: 1 });
                }}
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">Semua Wilayah (Kab./Kota)</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="sort-select" className="sr-only">
                Urutkan destinasi
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => {
                  const val = e.target.value === "newest" ? "newest" : "az";
                  setSort(val);
                  fetchDirectory({ q, category, region, sort: val, page: 1 });
                }}
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="az">Nama A–Z</option>
                <option value="newest">Pembaruan Terbaru</option>
              </select>
            </div>

            <div className="md:col-span-2 flex items-center justify-end gap-2">
              <div
                className="inline-flex rounded bg-surface border border-outline-variant p-1"
                role="group"
                aria-label="Mode tampilan"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "grid"}
                  aria-label="Tampilan Grid"
                  onClick={() => setViewMode("grid")}
                  className={`inline-flex items-center justify-center px-3 py-1.5 rounded-sm transition-colors duration-state-change ${
                    viewMode === "grid"
                      ? "bg-primary text-on-primary"
                      : "text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    grid_view
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "list"}
                  aria-label="Tampilan Daftar"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center justify-center px-3 py-1.5 rounded-sm transition-colors duration-state-change ${
                    viewMode === "list"
                      ? "bg-primary text-on-primary"
                      : "text-on-surface hover:bg-surface-container"
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    view_list
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={category === "all"}
              onClick={() => {
                setCategory("all");
                fetchDirectory({ q, category: "all", region, sort, page: 1 });
              }}
              className={`px-3.5 py-1.5 rounded-full border font-body text-body-sm transition-colors duration-state-change ${
                category === "all"
                  ? "bg-primary text-on-primary border-primary font-medium"
                  : "bg-surface text-on-surface border-outline-variant hover:bg-surface-container"
              }`}
            >
              Semua Kategori
            </button>
            {categories.map((c) => {
              const active = category === c.slug || category === c.name;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(c.slug);
                    fetchDirectory({
                      q,
                      category: c.slug,
                      region,
                      sort,
                      page: 1,
                    });
                  }}
                  className={`px-3.5 py-1.5 rounded-full border font-body text-body-sm transition-colors duration-state-change ${
                    active
                      ? "bg-primary text-on-primary border-primary font-medium"
                      : "bg-surface text-on-surface border-outline-variant hover:bg-surface-container"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RESULTS SECTION */}
      <section id="hasil-direktori" className="py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <p className="font-body text-body-md text-on-surface-variant">
              {loading ? (
                <span>Memuat destinasi...</span>
              ) : (
                <>
                  Menampilkan{" "}
                  <strong className="text-on-surface font-semibold tabular-nums">
                    {total}
                  </strong>{" "}
                  destinasi wisata terbitan
                </>
              )}
            </p>
            {(q || category !== "all" || region !== "all") && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 font-body text-label-lg text-primary hover:text-tertiary transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-body-lg"
                  aria-hidden="true"
                >
                  restart_alt
                </span>
                <span>Hapus Semua Filter</span>
              </button>
            )}
          </div>

          {items.length > 0 ? (
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
                  : "flex flex-col gap-4"
              }
            >
              {items.map((dest) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  view={viewMode}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-md bg-surface-container-lowest border border-outline-variant p-12 text-center flex flex-col items-center gap-4">
              <span className="w-14 h-14 rounded-full bg-surface-container text-primary inline-flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-headline-lg"
                  aria-hidden="true"
                >
                  search_off
                </span>
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Tidak ada destinasi yang ditemukan
              </h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-md">
                Tidak ada destinasi wisata yang sesuai dengan kata kunci atau
                kombinasi filter yang Anda pilih. Coba ubah kata kunci atau
                hapus seluruh filter.
              </p>
              <button
                type="button"
                onClick={handleClear}
                className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg transition-colors duration-state-change"
              >
                <span>Hapus Semua Filter</span>
              </button>
            </div>
          )}

          {/* Pagination */}
          {items.length > 0 && (
            <nav
              aria-label="Navigasi halaman direktori"
              className="mt-12 pt-8 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <p className="font-body text-body-sm text-on-surface-variant">
                Halaman {page} dari {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() =>
                    fetchDirectory({
                      q,
                      category,
                      region,
                      sort,
                      page: page - 1,
                    })
                  }
                  className="px-3.5 py-2 rounded bg-surface-container border border-outline-variant text-on-surface disabled:text-on-surface-variant disabled:cursor-not-allowed font-body text-body-sm"
                >
                  Sebelumnya
                </button>
                <span className="px-3.5 py-2 rounded bg-primary text-on-primary font-body text-body-sm font-medium">
                  {page}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() =>
                    fetchDirectory({
                      q,
                      category,
                      region,
                      sort,
                      page: page + 1,
                    })
                  }
                  className="px-3.5 py-2 rounded bg-surface-container border border-outline-variant text-on-surface disabled:text-on-surface-variant disabled:cursor-not-allowed font-body text-body-sm"
                >
                  Berikutnya
                </button>
              </div>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
