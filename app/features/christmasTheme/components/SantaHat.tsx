/** A Santa hat that sits on the corner of the header logo. */
export const SantaHat = () => (
  <svg
    viewBox="0 0 40 32"
    aria-hidden="true"
    className="christmas-only pointer-events-none absolute -top-2 -left-1.5 h-5 w-auto -rotate-20"
  >
    <path
      d="M6 24 C9 10 18 3 28 5 C33 6 36 11 37 17 L30 15 C27 12 23 13 20 17 L34 24 Z"
      fill="#d42a2a"
    />
    <path
      d="M28 5 C33 6 36 11 37 17 L33 16 C32 12 30 8 28 5 Z"
      fill="#a51d1d"
    />
    <rect x="3" y="22" width="33" height="7" rx="3.5" fill="#f5f5f5" />
    <circle cx="37" cy="18" r="3" fill="#f5f5f5" />
  </svg>
);
