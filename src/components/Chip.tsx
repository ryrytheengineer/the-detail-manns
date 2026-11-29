/** A paint chip: the colour of the car in view, as a small swatch and a name. */
export function Chip({ name, hex, className = "" }: { name: string; hex: string; className?: string }) {
  return (
    <span className={`label inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden className="h-2.5 w-2.5 shrink-0 border border-current/40" style={{ background: hex }} />
      {name}
    </span>
  );
}
