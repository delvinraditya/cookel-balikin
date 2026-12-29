// Uang: lembar uang mendatar. Barang: kotak paket. Bentuknya beda, bukan cuma warnanya.
export function TypeIcon({ type }: { type: "uang" | "barang" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {type === "uang" ? (
        <>
          <rect x="2" y="6" width="20" height="12" rx="1.5" />
          <circle cx="12" cy="12" r="2.75" />
          <path d="M5.5 9.5v5M18.5 9.5v5" />
        </>
      ) : (
        <>
          <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z" />
          <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
        </>
      )}
    </svg>
  );
}
