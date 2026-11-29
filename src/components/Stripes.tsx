/**
 * The van's striping: a fine white line over a broader amber one, raked.
 * Used twice on the site, under the opening film and above the footer, and
 * nowhere else.
 */
export function Stripes({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none block h-[clamp(2.25rem,6.2vw,5.5rem)] w-full ${className}`}
    >
      <polygon points="100,0 58,37.8 58,39.6 100,1.8" fill="#f2efe9" />
      <polygon points="100,14 36,71.6 36,81.6 100,24" fill="#f0a31f" />
      <polygon points="33.5,73.85 28.5,78.35 28.5,88.35 33.5,83.85" fill="#f0a31f" />
      <polygon points="26.5,80.15 24,82.4 24,92.4 26.5,90.15" fill="#f0a31f" />
    </svg>
  );
}
