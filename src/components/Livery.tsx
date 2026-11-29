/**
 * The van's striping, redrawn as vector shapes: a long amber band, a darker
 * gold band beneath it, and a thin white line, all raked at the same angle
 * and broken into segments the way the wrap breaks around the wheel arches.
 *
 * `Swoosh` is the cluster (hero, footer). `SpeedLine` is the full-width
 * divider between sections. Both are decoration: hidden from screen readers.
 */

const AMBER = "#f0a31f";
const GOLD = "#8f7413";
const WHITE = "#f3f3ef";
const RAKE = 0.62; // horizontal run per unit of height (about 32 degrees off vertical)

/** A raked bar. `tail` stretches the trailing (left) end into a point. */
function bar(x1: number, x2: number, y: number, h: number, tail = 0) {
  const dx = h * RAKE;
  return `${x1 - tail},${y + h} ${x1 + dx},${y} ${x2 + dx},${y} ${x2},${y + h}`;
}

export function Swoosh({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 640 120"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      preserveAspectRatio="xMaxYMid meet"
    >
      {/* amber: long band with a pointed tail, then two broken segments */}
      <polygon points={bar(150, 430, 18, 40, 150)} fill={AMBER} />
      <polygon points={bar(446, 520, 18, 40)} fill={AMBER} />
      <polygon points={bar(536, 566, 18, 40)} fill={AMBER} />
      {/* darker gold, tucked under and trailing further back */}
      <polygon points={bar(90, 330, 66, 18, 90)} fill={GOLD} />
      {/* white pinstripe */}
      <polygon points={bar(210, 600, 92, 7, 60)} fill={WHITE} />
      <polygon points={bar(612, 632, 92, 7)} fill={WHITE} />
    </svg>
  );
}

export function SpeedLine({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`gutter overflow-hidden ${className}`}>
      <svg viewBox="0 0 1200 22" className="block h-[14px] w-full md:h-[18px]" preserveAspectRatio="none">
        <polygon points={bar(0, 700, 0, 22)} fill={AMBER} />
        <polygon points={bar(716, 760, 0, 22)} fill={AMBER} />
        <polygon points={bar(776, 796, 0, 22)} fill={AMBER} />
        <polygon points={bar(830, 1010, 8, 6)} fill={WHITE} />
        <polygon points={bar(1030, 1186, 0, 22)} fill={GOLD} />
      </svg>
    </div>
  );
}
