export function BrandLogo({ variant = "dark" }: { variant?: "dark" | "compact" }) {
  return (
    <svg
      className={variant === "compact" ? "w-7 h-7 shrink-0" : "w-8 h-8 shrink-0"}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect
        width="32"
        height="32"
        rx="8"
        fill={variant === "compact" ? "#234B35" : "#10291A"}
        stroke="#C6F35C"
        strokeOpacity="0.4"
      />
      <path d="M7 20L13.5 11L18.5 17L21.5 13L25 20H7Z" fill="#C6F35C" />
      <path
        d="M6 23.5C9.5 21.5 13 25.5 16.5 23.5C20 21.5 23.5 24.5 26 23"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
