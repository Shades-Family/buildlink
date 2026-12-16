import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Brand } from "@/app/components/brand";
import { EnquiryForm } from "@/app/components/enquiry-form";
import { Arrow, SiteNavigation } from "@/app/components/site-navigation";
import { ServiceList } from "@/app/components/service-list";
import { getSiteContent } from "@/app/lib/site-content.server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent();
  return {
    title: content.metadata.title,
    description: content.metadata.description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title: content.metadata.socialTitle,
      description: content.metadata.socialDescription,
      url: "https://buildlinksolutions.org",
      type: "website",
      locale: "en_JM",
    },
  };
}

export default async function Home() {
  const content = await getSiteContent();
  const themeStyle = {
    "--ink": content.theme.ink,
    "--muted": content.theme.muted,
    "--paper": content.theme.paper,
    "--accent": content.theme.accent,
    "--accent-dark": content.theme.accentDark,
    "--sage": content.theme.sage,
    "--dark": content.theme.dark,
  } as CSSProperties;
  return (
    <div className="public-site" style={themeStyle}>
      <a href="#main" className="skip">Skip to content</a>
      <SiteNavigation content={content.navigation} brand={content.brand} />
      <main id="main">
        <section className="hero" id="home">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <div className="eyebrow">{content.hero.eyebrow}</div>
              <h1>{content.hero.headingLead}<br />{content.hero.headingConnector} <span>{content.hero.headingAccent}</span></h1>
              <p>{content.hero.description}</p>
              <div className="actions">
                <a className="btn primary" href="#contact">{content.hero.primaryAction} <Arrow /></a>
                <a className="btn secondary" href="#services">{content.hero.secondaryAction}</a>
              </div>
            </div>
            <div className="hero-art" role="img" aria-label={content.hero.artworkAlt}>
              <ArchitectureArtwork />
              <div className="art-caption"><span>{content.hero.captionLead}</span><span>{content.hero.captionEnd}</span></div>
            </div>
          </div>
        </section>

        <section className="strip" aria-label={content.focus.ariaLabel}>
          <div className="wrap">
            {content.focus.items.map((item, index) => <Pillar key={`${item.title}-${index}`} number={String(index + 1).padStart(2, "0")} title={item.title} text={item.description} />)}
          </div>
        </section>

        <section id="services" className="section">
          <div className="wrap">
            <div className="section-head">
              <div><div className="eyebrow">{content.services.eyebrow}</div><h2>{content.services.title}</h2></div>
              <p>{content.services.description}</p>
            </div>
            <ServiceList content={content.services} />
          </div>
        </section>

        <section id="about" className="section about">
          <div className="wrap about-grid">
            <div>
              <div className="eyebrow">{content.about.eyebrow}</div>
              <h2>{content.about.headingLead}<br />{content.about.headingEnd}</h2>
              {content.about.paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph}`}>{paragraph}</p>)}
              <a className="btn secondary about-link" href="#approach">{content.about.action} <Arrow /></a>
            </div>
            <div className="principles">
              {content.principles.map((principle, index) => <Principle key={`${principle.title}-${index}`} number={principle.number} title={principle.title}>{principle.description}</Principle>)}
            </div>
          </div>
        </section>

        <section id="approach" className="section">
          <div className="wrap">
            <div className="section-head">
              <div><div className="eyebrow">{content.approach.eyebrow}</div><h2>{content.approach.title}</h2></div>
              <p>{content.approach.description}</p>
            </div>
            <div className="process">
              {content.approach.steps.map((step, index) => <Step key={`${step.title}-${index}`} number={step.number} title={step.title}>{step.description}</Step>)}
            </div>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap contact-grid">
            <div>
              <div className="eyebrow">{content.contact.eyebrow}</div>
              <h2>{content.contact.title}</h2>
              <p>{content.contact.description}</p>
              <div className="contact-info">
                <strong>{content.contact.company}</strong>
                <p>{content.contact.location}</p>
                {content.contact.email && <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>}
                {content.contact.phone && <a href={`tel:${content.contact.phone.replace(/[^\d+]/g, "")}`}>{content.contact.phone}</a>}
              </div>
            </div>
            <EnquiryForm content={content.form} services={[...content.services.items.map((service) => service.title), content.services.otherOption]} />
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap">
          <Brand brand={content.brand} compact />
          <div><p>© {new Date().getFullYear()} {content.footer.copyright}</p><p className="demo-note">{content.footer.note}</p></div>
          <div className="footer-links"><a href="#services">{content.footer.services}</a><a href="#about">{content.footer.about}</a><a href="#contact">{content.footer.contact}</a></div>
        </div>
      </footer>
    </div>
  );
}

function Pillar({ number, title, text }: { number: string; title: string; text: string }) {
  return <div className="pillar"><span className="num">{number}</span><div><b>{title}</b><small>{text}</small></div></div>;
}

function Principle({ number, title, children }: { number: string; title: string; children: string }) {
  return <div className="principle"><span className="num">{number}</span><div><h3>{title}</h3><p>{children}</p></div></div>;
}

function Step({ number, title, children }: { number: string; title: string; children: string }) {
  return <article className="step"><span className="num">STEP {number}</span><h3>{title}</h3><p>{children}</p></article>;
}

function ArchitectureArtwork() {
  return (
    <svg viewBox="0 0 560 540" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#dce5d4" strokeOpacity=".09" /></pattern>
        <linearGradient id="art-bg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#23332a" /><stop offset="1" stopColor="#596451" /></linearGradient>
        <linearGradient id="art-wall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e1c4a0" /><stop offset="1" stopColor="#a87958" /></linearGradient>
        <linearGradient id="art-side"><stop stopColor="#a96545" /><stop offset="1" stopColor="#81503c" /></linearGradient>
        <pattern id="slats" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M0 0v15" stroke="#342d25" strokeOpacity=".35" strokeWidth="3" /></pattern>
      </defs>
      <rect width="560" height="540" fill="url(#art-bg)" />
      <rect width="560" height="540" fill="url(#grid)" />
      <circle cx="403" cy="119" r="79" fill="#d6b792" opacity=".16" />
      <path d="M-40 434 276 255 610 402 294 580Z" fill="#a9a58d" opacity=".35" />
      <path d="M70 410 277 293 502 410 296 526Z" fill="#1e2d24" opacity=".55" />
      <path d="M110 237 289 133 463 223 284 328Z" fill="#e3c9a8" />
      <path d="M110 237 284 328 284 469 110 378Z" fill="url(#art-wall)" />
      <path d="M284 328 463 223 463 365 284 469Z" fill="url(#art-side)" />
      <path d="M131 263 263 331 263 433 131 365Z" fill="#32423a" />
      <path d="M131 263 263 331 263 433 131 365Z" fill="url(#slats)" />
      <path d="M306 338 439 261 439 345 306 422Z" fill="#25382e" />
      <path d="M326 326v85m40-108v85m40-108v85" stroke="#bd9c78" strokeWidth="4" />
      <path d="M110 237 289 133 463 223M93 225 288 112 483 213 288 327Z" fill="none" stroke="#eee1c8" strokeWidth="2" />
      <path d="M93 225v164l195 101 195-113V213M288 327v163" stroke="#ddd4b9" strokeWidth="1.6" fill="none" />
    </svg>
  );
}