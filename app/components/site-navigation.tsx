"use client";

import { useState } from "react";
import { Brand } from "@/app/components/brand";
import type { SiteContent } from "@/app/lib/site-content";

const linkTargets = ["home", "services", "about", "approach", "contact"] as const;

export function SiteNavigation({ content, brand }: { content: SiteContent["navigation"]; brand: SiteContent["brand"] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = linkTargets.map((target) => [content[target], `#${target}`] as const);

  return (
    <header className="header">
      <div className="wrap">
        <nav className="nav" aria-label={content.ariaLabel}>
          <Brand brand={brand} />
          <div className="navlinks">
            {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </div>
          <a className="btn primary nav-cta" href="#contact">{content.start} <Arrow /></a>
          <button
            className="menu"
            type="button"
            aria-label={menuOpen ? content.closeMenu : content.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobileNav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              {menuOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </nav>
        {menuOpen && (
          <div className="nav-mobile" id="mobileNav">
            {links.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
            <a className="btn primary" href="#contact" onClick={() => setMenuOpen(false)}>{content.start} <Arrow /></a>
          </div>
        )}
      </div>
    </header>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}