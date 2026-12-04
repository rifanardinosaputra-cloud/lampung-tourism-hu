import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lampung Tourism Hub — Platform Informasi Pariwisata Provinsi Lampung",
  description:
    "Temukan pesona wisata Lampung, mulai dari pantai eksotis, pulau tropis, keindahan alam, hingga kekayaan budaya dalam satu platform terintegrasi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
