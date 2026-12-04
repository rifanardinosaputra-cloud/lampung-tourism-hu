import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import type { PortalNavItem } from "@/components/PortalShell";
import type { User, UserRole } from "@/lib/types";

export async function requirePortalUser(
  allowedRoles: UserRole[]
): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!allowedRoles.includes(user.role)) {
    redirect("/direktori");
  }
  return user;
}

export function getManagerNav(activePath: string): PortalNavItem[] {
  return [
    {
      href: "/pengelola",
      label: "Dashboard",
      icon: "dashboard",
      active: activePath === "/pengelola",
    },
    {
      href: "/pengelola/destinasi",
      label: "Destinasi Saya",
      icon: "place",
      active: activePath === "/pengelola/destinasi",
    },
    {
      href: "/pengelola/ajukan",
      label: "Ajukan Pembaruan",
      icon: "edit_document",
      active: activePath === "/pengelola/ajukan",
    },
    {
      href: "/pengelola/riwayat",
      label: "Riwayat Pengajuan",
      icon: "history",
      active: activePath === "/pengelola/riwayat",
    },
  ];
}

export function getAdminNav(
  activePath: string,
  pendingCount: number
): PortalNavItem[] {
  return [
    {
      href: "/admin",
      label: "Dashboard",
      icon: "dashboard",
      active: activePath === "/admin",
    },
    {
      href: "/admin/destinasi",
      label: "Data Destinasi",
      icon: "travel_explore",
      active: activePath === "/admin/destinasi",
    },
    {
      href: "/admin/moderasi",
      label: "Antrean Verifikasi",
      icon: "fact_check",
      active: activePath === "/admin/moderasi",
      badge: pendingCount,
    },
    {
      href: "/admin/pengguna",
      label: "Pengguna",
      icon: "group",
      active: activePath === "/admin/pengguna",
    },
    {
      href: "/admin/aktivitas",
      label: "Riwayat Aktivitas",
      icon: "receipt_long",
      active: activePath === "/admin/aktivitas",
    },
  ];
}
