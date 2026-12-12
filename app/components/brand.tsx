import Link from "next/link";
import type { SiteContent } from "@/app/lib/site-content";

export function Brand({ brand, compact = false }: { brand: SiteContent["brand"]; compact?: boolean }) {
  return (
    <Link className={`brand${compact ? " brand-compact" : ""}`} href="/#home" aria-label={brand.ariaLabel}>
      <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M3 22 24 4 45 22v21H28V31h8v-5L24 15 12 26v9h8v8H3z" /><path fill="#aa623b" d="M18 24h12v8H18zM20 35h8v8h-8z" /></svg>
      <span className="brand-copy"><strong>{brand.name}<i>.</i></strong><small>{brand.descriptor}</small></span>
    </Link>
  );
}