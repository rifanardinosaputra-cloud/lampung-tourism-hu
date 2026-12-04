"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";
import type { User } from "@/lib/types";

interface NavbarProps {
  active?: "home" | "direktori" | "peta";
  transparentHero?: boolean;
  user?: User | null;
}

export function Navbar({
  active = "home",
  transparentHero = false,
  user = null,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!transparentHero) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparentHero]);

  const portalHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "manager"
        ? "/pengelola"
        : "/login";

  const portalLabel =
    user?.role === "admin"
      ? "Admin Dashboard"
      : user?.role === "manager"
        ? "Portal Pengelola"
        : "Portal Pengelola";

  const headerClasses = transparentHero
    ? `fixed top-0 inset-x-0 z-50 transition-colors duration-state-change border-b border-on-primary/15 ${
        scrolled ? "bg-primary" : "bg-primary/85 backdrop-blur-md"
      }`
    : "sticky top-0 inset-x-0 z-50 bg-primary border-b border-on-primary/15";

  return (
    <header className={headerClasses}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 text-on-primary shrink-0"
        >
          <BrandLogo />
          <span className="font-headline text-title-lg tracking-tight shrink-0">
            Lampung Tourism Hub
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-6 shrink-0"
        >
          <Link
            href="/"
            className={`font-body text-label-lg transition-colors duration-state-change shrink-0 ${
              active === "home"
                ? "text-lime-accent"
                : "text-on-primary/90 hover:text-lime-accent"
            }`}
          >
            Home
          </Link>
          <Link
            href="/direktori"
            className={`font-body text-label-lg transition-colors duration-state-change shrink-0 ${
              active === "direktori"
                ? "text-lime-accent"
                : "text-on-primary/90 hover:text-lime-accent"
            }`}
          >
            Jelajahi Wisata
          </Link>
          <Link
            href="/#kategori-wisata"
            className="font-body text-label-lg text-on-primary/90 hover:text-lime-accent transition-colors duration-state-change shrink-0"
          >
            Kategori
          </Link>
          <Link
            href="/peta"
            className={`font-body text-label-lg transition-colors duration-state-change shrink-0 ${
              active === "peta"
                ? "text-lime-accent"
                : "text-on-primary/90 hover:text-lime-accent"
            }`}
          >
            Peta Wisata
          </Link>
          <Link
            href="/#tentang-kami"
            className="font-body text-label-lg text-on-primary/90 hover:text-lime-accent transition-colors duration-state-change shrink-0"
          >
            Tentang Kami
          </Link>
          <Link
            href={portalHref}
            className="font-body text-label-lg text-on-primary/90 hover:text-lime-accent transition-colors duration-state-change shrink-0"
          >
            {portalLabel}
          </Link>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/direktori"
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-lime-accent text-on-lime-accent hover:bg-lime-accent-hover transition-colors duration-state-change shrink-0"
          >
            <span className="font-body text-label-lg">Jelajahi Sekarang</span>
            <span
              className="material-symbols-outlined text-body-lg"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-on-primary/10 text-on-primary border border-on-primary/20"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-primary border-t border-on-primary/15 px-6 py-5">
          <nav className="flex flex-col gap-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`font-body text-body-lg ${
                active === "home" ? "text-lime-accent" : "text-on-primary"
              }`}
            >
              Home
            </Link>
            <Link
              href="/direktori"
              onClick={() => setMobileOpen(false)}
              className={`font-body text-body-lg ${
                active === "direktori" ? "text-lime-accent" : "text-on-primary"
              }`}
            >
              Jelajahi Wisata
            </Link>
            <Link
              href="/#kategori-wisata"
              onClick={() => setMobileOpen(false)}
              className="font-body text-body-lg text-on-primary"
            >
              Kategori
            </Link>
            <Link
              href="/peta"
              onClick={() => setMobileOpen(false)}
              className={`font-body text-body-lg ${
                active === "peta" ? "text-lime-accent" : "text-on-primary"
              }`}
            >
              Peta Wisata
            </Link>
            <Link
              href="/#tentang-kami"
              onClick={() => setMobileOpen(false)}
              className="font-body text-body-lg text-on-primary"
            >
              Tentang Kami
            </Link>
            <Link
              href={portalHref}
              onClick={() => setMobileOpen(false)}
              className="font-body text-body-lg text-on-primary"
            >
              Login / {portalLabel}
            </Link>
            <Link
              href="/direktori"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-lime-accent text-on-lime-accent font-body text-label-lg"
            >
              <span>Jelajahi Sekarang</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
