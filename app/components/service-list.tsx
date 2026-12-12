"use client";

import { useRef, useState } from "react";
import { Arrow } from "@/app/components/site-navigation";
import type { SiteContent } from "@/app/lib/site-content";

export function ServiceList({ content }: { content: SiteContent["services"] }) {
  const [selected, setSelected] = useState<SiteContent["services"]["items"][number] | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openService(service: SiteContent["services"]["items"][number]) {
    setSelected(service);
    dialogRef.current?.showModal();
  }

  function enquireAboutService() {
    if (!selected) return;
    window.dispatchEvent(new CustomEvent("buildlink:select-service", { detail: selected.title }));
    dialogRef.current?.close();
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <div className="services">
        {content.items.map((service) => (
          <button className="service" type="button" key={service.title} onClick={() => openService(service)}>
            <span className="service-icon"><ServiceIcon name={service.icon} /></span>
            <h3>{service.title}</h3>
            <p>{service.summary}</p>
            <span className="more">{content.explore} <Arrow /></span>
          </button>
        ))}
        <div className="service-cta">
          <div className="eyebrow">{content.ctaEyebrow}</div>
          <h3>{content.ctaTitle}</h3>
          <p>{content.ctaDescription}</p>
          <a className="btn secondary" href="#contact">{content.ctaAction} <Arrow /></a>
        </div>
      </div>
      <dialog
        className="service-dialog"
        ref={dialogRef}
        aria-labelledby="serviceTitle"
        onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}
        onClose={() => setSelected(null)}
      >
        <button className="close" type="button" aria-label={content.dialogClose} onClick={() => dialogRef.current?.close()}>×</button>
        <div className="eyebrow">{content.dialogEyebrow}</div>
        <h2 id="serviceTitle">{selected?.title}</h2>
        <p>{selected?.summary}</p>
        <ul>{selected?.scope.map((item) => <li key={item}>{item}</li>)}</ul>
        <div className="dialog-actions">
          <button className="btn primary" type="button" onClick={enquireAboutService}>{content.dialogAction} <Arrow /></button>
        </div>
      </dialog>
    </>
  );
}

function ServiceIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    engineering: <path d="M3 20 20 3v17H3zM10 17l7-7v7h-7zM6 17l2 2m1-5 2 2m1-5 2 2" />,
    process: <><rect x="3" y="3" width="7" height="5" rx="1" /><rect x="14" y="16" width="7" height="5" rx="1" /><path d="M10 5.5h5a3 3 0 0 1 3 3V16m-4 2.5H9a3 3 0 0 1-3-3V8m9 4 3 3 3-3" /></>,
    project: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M8 2v4m8-4v4M4 9h16m-12 5 2 2 5-5" /></>,
    construction: <path d="M3 21h18M5 21V9l7-6 7 6v12M9 21v-7h6v7M3 11l9-8 9 8" />,
    electrical: <path d="m13 2-9 12h7l-1 8 10-13h-7l1-7z" />,
    procurement: <path d="m3 7 9-4 9 4v10l-9 4-9-4V7zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4" />,
    facility: <path d="M3 21h18M5 21V4h10v17m0-10h4v10M8 8h4m-4 4h4m-4 4h4" />,
  };

  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}