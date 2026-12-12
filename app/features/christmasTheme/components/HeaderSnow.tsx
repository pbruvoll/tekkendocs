// Fixed values so server and client render the same flakes
const flakes = [
  { left: 4, size: 0.5, duration: 6, delay: 0 },
  { left: 11, size: 0.7, duration: 8, delay: -3 },
  { left: 19, size: 0.45, duration: 5.5, delay: -1 },
  { left: 27, size: 0.6, duration: 7, delay: -5 },
  { left: 35, size: 0.5, duration: 6.5, delay: -2 },
  { left: 43, size: 0.75, duration: 9, delay: -6 },
  { left: 51, size: 0.45, duration: 5, delay: -4 },
  { left: 58, size: 0.6, duration: 7.5, delay: -1.5 },
  { left: 66, size: 0.5, duration: 6, delay: -3.5 },
  { left: 74, size: 0.7, duration: 8.5, delay: -7 },
  { left: 82, size: 0.45, duration: 5.5, delay: -2.5 },
  { left: 90, size: 0.6, duration: 7, delay: -4.5 },
  { left: 96, size: 0.5, duration: 6.5, delay: -0.5 },
];

/** Light snow that falls inside the header only. */
export const HeaderSnow = () => (
  <div
    aria-hidden="true"
    className="christmas-only christmas-header-snow pointer-events-none absolute inset-0 overflow-hidden"
  >
    {flakes.map((flake) => (
      <span
        key={flake.left}
        style={{
          left: `${flake.left}%`,
          fontSize: `${flake.size}rem`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
        }}
      >
        ❄
      </span>
    ))}
  </div>
);
