import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "solid-dark";
  className?: string;
  external?: boolean;
};

const styles = {
  solid: "bg-amber text-ink hover:bg-amber-hi",
  "solid-dark": "bg-ink text-paper hover:bg-graphite",
  outline: "border border-line text-paper hover:border-paper",
};

/** Rectangular call to action. Square corners by design. */
export function Action({ href, children, variant = "solid", className = "", external }: Props) {
  const cls = `inline-flex h-12 items-center justify-center px-6 text-[0.9375rem] font-medium tracking-[-0.01em] transition-colors duration-300 ${styles[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/** Text link with an underline that thickens on hover. */
export function TextLink({
  href,
  children,
  className = "",
  external,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
}) {
  const cls = `underline decoration-current/35 decoration-1 underline-offset-[0.3em] transition-[text-decoration-color] duration-300 hover:decoration-current ${className}`;
  if (external || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
