/**
 * The rule + label that opens every section: hairline, two slashes in the
 * van's amber and white, section name left, a fact right.
 */
export function SectionHeader({
  label,
  meta,
  tone = "dark",
}: {
  label: string;
  meta?: string;
  tone?: "dark" | "light" | "paint";
}) {
  const tones = {
    dark: "border-line text-silver",
    light: "border-ink/30 text-ink/70",
    paint: "border-paper/20 text-paper/70",
  };
  return (
    <div className={`flex items-baseline justify-between gap-6 border-t pt-4 ${tones[tone]}`}>
      <p className="label flex items-center">
        <span aria-hidden className="mr-3 flex -skew-x-[24deg] gap-[3px]">
          <span className="h-3 w-[5px] bg-amber" />
          <span className={`h-3 w-[2px] ${tone === "light" ? "bg-ink" : "bg-paper"}`} />
        </span>
        {label}
      </p>
      {meta && <p className="label text-right">{meta}</p>}
    </div>
  );
}
