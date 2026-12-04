"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import type { User } from "@/lib/types";

export interface PortalNavItem {
  href: string;
  label: string;
  icon: string;
  active?: boolean;
  badge?: number;
}

interface PortalShellProps {
  portalLabel: string;
  pageTitle: string;
  user: User;
  navItems: PortalNavItem[];
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export function PortalShell({
  portalLabel,
  pageTitle,
  user,
  navItems,
  headerRight,
  children,
}: PortalShellProps) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = user.full_name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleLogout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 bg-primary text-on-primary flex-col justify-between border-r border-on-primary/15 min-h-screen sticky top-0 h-screen">
        <div>
          <div className="h-16 px-5 flex items-center gap-3 border-b border-on-primary/15">
            <BrandLogo variant="compact" />
            <div>
              <p className="font-headline text-title-md text-on-primary leading-tight">
                Lampung Hub
              </p>
              <p className="font-label text-label-sm text-lime-accent uppercase">
                {portalLabel}
              </p>
            </div>
          </div>

          <nav className="p-4 flex flex-col gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded font-body text-label-lg transition-colors duration-state-change ${
                  item.active
                    ? "bg-lime-accent text-on-lime-accent"
                    : "text-on-primary/90 hover:bg-primary-container"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-body-lg"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums ${
                      item.active
                        ? "bg-primary text-lime-accent"
                        : "bg-lime-accent text-on-lime-accent"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-on-primary/15 flex flex-col gap-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2 rounded text-surface-container hover:bg-primary-container font-body text-body-sm"
          >
            <span
              className="material-symbols-outlined text-body-lg"
              aria-hidden="true"
            >
              public
            </span>
            <span>Lihat Situs Publik</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2 rounded text-surface-container hover:bg-primary-container font-body text-body-sm text-left"
          >
            <span
              className="material-symbols-outlined text-body-lg"
              aria-hidden="true"
            >
              logout
            </span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen((p) => !p)}
              aria-label="Buka menu samping"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {drawerOpen ? "close" : "menu"}
              </span>
            </button>
            <h1 className="font-headline text-title-lg text-on-surface truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {headerRight}
            <div className="flex items-center gap-2.5 pl-3 border-l border-outline-variant">
              <span className="w-8 h-8 rounded-full bg-primary text-lime-accent font-headline text-body-sm font-semibold inline-flex items-center justify-center">
                {initials}
              </span>
              <div className="hidden sm:block">
                <p className="font-body text-body-sm font-medium text-on-surface leading-tight">
                  {user.full_name}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant leading-tight capitalize">
                  {user.role === "admin" ? "Administrator" : "Pengelola Destinasi"}
                </p>
              </div>
            </div>
          </div>
        </header>

        {drawerOpen && (
          <div className="lg:hidden bg-primary text-on-primary px-6 py-4 border-b border-on-primary/15">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`py-1.5 font-body text-body-md ${
                    item.active ? "text-lime-accent" : "text-on-primary"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/"
                className="py-1.5 font-body text-body-md text-surface-container"
              >
                Lihat Situs Publik
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="py-1.5 font-body text-body-md text-surface-container text-left"
              >
                Logout
              </button>
            </nav>
          </div>
        )}

        <main className="p-6 lg:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
