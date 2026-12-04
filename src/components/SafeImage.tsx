"use client";

import { useState } from "react";

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

export function SafeImage({ src, alt, className = "" }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-surface-container text-on-surface-variant p-4 text-center ${className}`}
      >
        <span
          className="material-symbols-outlined text-3xl text-tertiary mb-1"
          aria-hidden="true"
        >
          landscape
        </span>
        <span className="font-label text-label-sm uppercase tracking-wider">
          Foto belum tersedia
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
