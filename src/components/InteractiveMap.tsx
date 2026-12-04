"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SafeImage } from "./SafeImage";
import type { Destination } from "@/lib/types";

interface InteractiveMapProps {
  destinations: Destination[];
  heightClass?: string;
  initialSelectedId?: string;
  showListToggle?: boolean;
  singlePinMode?: boolean;
}

export function InteractiveMap({
  destinations,
  heightClass = "h-[480px]",
  initialSelectedId,
  showListToggle = true,
  singlePinMode = false,
}: InteractiveMapProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<import("leaflet").Map | null>(null);
  const markersLayerRef = useRef<import("leaflet").LayerGroup | null>(null);

  const validDestinations = destinations.filter(
    (d) =>
      typeof d.latitude === "number" &&
      typeof d.longitude === "number" &&
      Number.isFinite(d.latitude) &&
      Number.isFinite(d.longitude)
  );

  const [selected, setSelected] = useState<Destination | null>(
    validDestinations.find((d) => d.id === initialSelectedId) ||
      validDestinations[0] ||
      null
  );
  const [showFallbackList, setShowFallbackList] = useState(false);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    if (!selected || !validDestinations.some((d) => d.id === selected.id)) {
      setSelected(validDestinations[0] || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinations]);

  useEffect(() => {
    let active = true;

    async function initMap() {
      if (!mapElRef.current || showFallbackList) return;
      const L = (await import("leaflet")).default;
      if (!active || !mapElRef.current) return;

      if (!leafletMapRef.current) {
        const centerLat = validDestinations[0]?.latitude ?? -5.4292;
        const centerLng = validDestinations[0]?.longitude ?? 105.261;

        const map = L.map(mapElRef.current, {
          center: [centerLat, centerLng],
          zoom: singlePinMode ? 12 : 8,
          zoomControl: false,
          attributionControl: false,
        });

        const tileLayer = L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            maxZoom: 18,
          }
        );

        let errorCount = 0;
        tileLayer.on("tileerror", () => {
          errorCount += 1;
          if (errorCount >= 3 && active) {
            setTileError(true);
          }
        });
        tileLayer.addTo(map);

        leafletMapRef.current = map;
        markersLayerRef.current = L.layerGroup().addTo(map);
      }

      const map = leafletMapRef.current;
      const layer = markersLayerRef.current;
      if (!map || !layer) return;

      layer.clearLayers();

      const bounds: [number, number][] = [];
      for (const dest of validDestinations) {
        if (dest.latitude === null || dest.longitude === null) continue;
        const isCurrent = selected?.id === dest.id;
        bounds.push([dest.latitude, dest.longitude]);

        const icon = L.divIcon({
          className: "custom-lth-marker",
          html: `<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:9999px;font-family:Inter,sans-serif;font-size:12px;font-weight:600;white-space:nowrap;box-shadow:0 4px 12px rgba(16,41,26,0.2);cursor:pointer;transform:translate(-50%,-50%);background:${
            isCurrent ? "#10291A" : "#FFFFFF"
          };color:${isCurrent ? "#C6F35C" : "#10291A"};border:2px solid ${
            isCurrent ? "#C6F35C" : "#10291A"
          };">${dest.name}</div>`,
          iconSize: [0, 0],
        });

        const marker = L.marker([dest.latitude, dest.longitude], { icon });
        marker.on("click", () => {
          setSelected(dest);
        });
        marker.addTo(layer);
      }

      if (bounds.length > 1 && !singlePinMode) {
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 11 });
      } else if (bounds.length === 1) {
        map.setView(bounds[0], singlePinMode ? 12 : 10);
      }
    }

    initMap();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinations, selected?.id, showFallbackList, singlePinMode]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        markersLayerRef.current = null;
      }
    };
  }, []);

  function handleZoomIn() {
    leafletMapRef.current?.zoomIn();
  }

  function handleZoomOut() {
    leafletMapRef.current?.zoomOut();
  }

  function handleReset() {
    const map = leafletMapRef.current;
    if (!map) return;
    if (validDestinations.length > 1 && !singlePinMode) {
      const bounds = validDestinations.map(
        (d) => [d.latitude as number, d.longitude as number] as [number, number]
      );
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 11 });
    } else if (validDestinations[0]) {
      map.setView(
        [
          validDestinations[0].latitude as number,
          validDestinations[0].longitude as number,
        ],
        12
      );
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {showListToggle && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {tileError ? (
            <p className="font-body text-body-sm text-warning bg-warning-container px-3 py-1.5 rounded-sm">
              Tile peta OpenStreetMap tidak dapat dimuat penuh. Gunakan daftar
              lokasi alternatif di samping jika diperlukan.
            </p>
          ) : (
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {validDestinations.length} DESTINASI DENGAN KOORDINAT VALID
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowFallbackList((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container font-body text-label-lg transition-colors duration-state-change shrink-0"
          >
            <span
              className="material-symbols-outlined text-body-lg"
              aria-hidden="true"
            >
              {showFallbackList ? "map" : "list"}
            </span>
            <span>
              {showFallbackList
                ? "Tampilkan Peta Interaktif"
                : "Tampilkan Daftar Alternatif"}
            </span>
          </button>
        </div>
      )}

      {!showFallbackList ? (
        <div
          className={`relative rounded-lg overflow-hidden border border-outline-variant bg-surface-container ${heightClass}`}
        >
          <div ref={mapElRef} className="w-full h-full z-0" />

          {/* Zoom Controls */}
          <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Perbesar peta"
              className="w-10 h-10 rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container shadow flex items-center justify-center"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                add
              </span>
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Perkecil peta"
              className="w-10 h-10 rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container shadow flex items-center justify-center"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                remove
              </span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Atur ulang posisi peta"
              className="w-10 h-10 rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container shadow flex items-center justify-center"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                my_location
              </span>
            </button>
          </div>

          {/* Selected Destination Preview Card */}
          {selected && !singlePinMode && (
            <aside className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 z-[400] w-[calc(100%-2rem)] sm:w-96 rounded-md bg-surface-container-lowest border border-outline-variant p-4 shadow-xl">
              <div className="flex items-start gap-3">
                <SafeImage
                  src={selected.primary_image}
                  alt={selected.name}
                  className="w-16 h-16 rounded object-cover shrink-0 bg-surface-container"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-sm uppercase">
                      {selected.category_name}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase truncate">
                      {selected.region_name}
                    </span>
                  </div>
                  <h3 className="font-headline text-title-md text-on-surface mt-1 truncate">
                    {selected.name}
                  </h3>
                  <p className="font-label text-label-sm text-on-surface-variant mt-0.5">
                    {selected.latitude?.toFixed(4)},{" "}
                    {selected.longitude?.toFixed(4)}
                  </p>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant mt-2.5 line-clamp-2">
                {selected.short_description}
              </p>
              <div className="mt-3 pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
                <Link
                  href={`/destinasi/${selected.slug}`}
                  className="inline-flex items-center gap-1 font-body text-label-lg text-primary hover:text-tertiary"
                >
                  <span>Lihat Detail</span>
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </Link>
                <a
                  href={`https://maps.google.com/?q=${selected.latitude},${selected.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium transition-colors duration-state-change"
                >
                  <span>Buka Navigasi</span>
                  <span
                    className="material-symbols-outlined text-body-sm"
                    aria-hidden="true"
                  >
                    open_in_new
                  </span>
                </a>
              </div>
            </aside>
          )}

          {singlePinMode && selected && (
            <div className="absolute left-3 bottom-3 z-[400] px-3 py-1.5 rounded bg-surface-container-lowest/95 border border-outline-variant font-label text-label-sm text-on-surface">
              KOORDINAT: {selected.latitude?.toFixed(4)},{" "}
              {selected.longitude?.toFixed(4)}
            </div>
          )}

          <div className="hidden sm:block absolute right-4 bottom-4 z-[400] px-3 py-1 rounded bg-surface-container-lowest/95 border border-outline-variant font-label text-label-sm text-on-surface-variant">
            © Kontributor OpenStreetMap · Tautan navigasi eksternal
          </div>
        </div>
      ) : (
        <div className="rounded-md bg-surface-container-lowest border border-outline-variant p-6">
          <h3 className="font-headline text-headline-md text-on-surface mb-1">
            Daftar Lokasi Destinasi
          </h3>
          <p className="font-body text-body-md text-on-surface-variant mb-5">
            Tampilan alternatif daftar destinasi beserta alamat dan tautan
            navigasi eksternal (PRD FR-05).
          </p>
          {validDestinations.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant py-6 text-center">
              Tidak ada destinasi dengan koordinat valid yang sesuai filter.
            </p>
          ) : (
            <div className="divide-y divide-outline-variant">
              {validDestinations.map((dest) => (
                <div
                  key={dest.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-sm uppercase">
                        {dest.category_name}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant uppercase">
                        {dest.region_name}
                      </span>
                    </div>
                    <h4 className="font-headline text-title-md text-on-surface mt-1">
                      {dest.name}
                    </h4>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {dest.address} ·{" "}
                      <span className="font-label">
                        {dest.latitude?.toFixed(4)}, {dest.longitude?.toFixed(4)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      href={`/destinasi/${dest.slug}`}
                      className="font-body text-label-lg text-primary hover:text-tertiary"
                    >
                      Lihat Detail
                    </Link>
                    <a
                      href={`https://maps.google.com/?q=${dest.latitude},${dest.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium"
                    >
                      <span>Google Maps</span>
                      <span
                        className="material-symbols-outlined text-body-sm"
                        aria-hidden="true"
                      >
                        open_in_new
                      </span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
