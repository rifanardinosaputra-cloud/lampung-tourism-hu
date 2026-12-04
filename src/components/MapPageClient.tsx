"use client";

import { useMemo, useState } from "react";
import { InteractiveMap } from "./InteractiveMap";
import type { Category, Destination, Region } from "@/lib/types";

export function MapPageClient({
  destinations,
  categories,
  regions,
}: {
  destinations: Destination[];
  categories: Category[];
  regions: Region[];
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [region, setRegion] = useState("all");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return destinations.filter((d) => {
      const matchQ =
        !term ||
        d.name.toLowerCase().includes(term) ||
        (d.region_name || "").toLowerCase().includes(term) ||
        d.address.toLowerCase().includes(term);
      const matchCat =
        cat === "all" || d.category_slug === cat || d.category_name === cat;
      const matchReg = region === "all" || d.region_name === region;
      return matchQ && matchCat && matchReg;
    });
  }, [destinations, q, cat, region]);

  return (
    <main className="min-h-screen flex flex-col">
      {/* MAP FILTER BAR */}
      <section className="bg-surface-container-lowest border-b border-outline-variant py-4">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5">
            <label className="relative flex items-center">
              <span className="sr-only">Cari destinasi di peta</span>
              <span
                className="material-symbols-outlined absolute left-3.5 text-on-surface-variant pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari destinasi di peta..."
                className="w-full pl-11 pr-4 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="map-cat" className="sr-only">
              Filter kategori
            </label>
            <select
              id="map-cat"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              className="w-full px-3.5 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="map-region" className="sr-only">
              Filter wilayah
            </label>
            <select
              id="map-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full px-3.5 py-2 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="all">Semua Wilayah</option>
              {regions.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-end">
            {(q || cat !== "all" || region !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setCat("all");
                  setRegion("all");
                }}
                className="px-3 py-2 rounded border border-outline-variant text-body-sm text-primary hover:bg-surface-container"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="flex-1 py-6 px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <InteractiveMap
          destinations={filtered}
          heightClass="h-[620px] lg:h-[680px]"
        />
      </section>
    </main>
  );
}
