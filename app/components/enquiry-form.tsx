"use client";

import { FormEvent, useEffect, useState } from "react";
import { Arrow } from "@/app/components/site-navigation";
import type { SiteContent } from "@/app/lib/site-content";

type FormState = "idle" | "sending" | "success" | "error";

export function EnquiryForm({ content, services }: { content: SiteContent["form"]; services: string[] }) {
  const [service, setService] = useState("");
  const [state, setState] = useState<FormState>("idle");

  useEffect(() => {
    function selectService(event: Event) {
      const selectedService = (event as CustomEvent<string>).detail;
      if (services.includes(selectedService)) setService(selectedService);
    }
    window.addEventListener("buildlink:select-service", selectService);
    return () => window.removeEventListener("buildlink:select-service", selectService);
  }, [services]);

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Enquiry could not be submitted");
      form.reset();
      setService("");
      setState("success");
    } catch {
      setState("error");
    }
  }

  return (
    <form className="form" onSubmit={submitEnquiry}>
      <h3>{content.title}</h3>
      <p>{content.description}</p>
      <div className="fields">
        <div className="field">
          <label htmlFor="name">{content.nameLabel}</label>
          <input id="name" name="name" autoComplete="name" required maxLength={120} placeholder={content.namePlaceholder} />
        </div>
        <div className="field">
          <label htmlFor="company">{content.companyLabel}</label>
          <input id="company" name="company" autoComplete="organization" maxLength={150} placeholder={content.companyPlaceholder} />
        </div>
        <div className="field">
          <label htmlFor="email">{content.emailLabel}</label>
          <input id="email" name="email" type="email" autoComplete="email" required maxLength={180} placeholder={content.emailPlaceholder} />
        </div>
        <div className="field">
          <label htmlFor="phone">{content.phoneLabel}</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={60} placeholder={content.phonePlaceholder} />
        </div>
        <div className="field full">
          <label htmlFor="service">{content.serviceLabel}</label>
          <select id="service" name="service" value={service} onChange={(event) => setService(event.target.value)} required>
            <option value="">{content.servicePlaceholder}</option>
            {services.map((option) => <option value={option} key={option}>{option}</option>)}
          </select>
        </div>
        <div className="field full">
          <label htmlFor="details">{content.detailsLabel}</label>
          <textarea id="details" name="details" required maxLength={3000} placeholder={content.detailsPlaceholder} />
        </div>
      </div>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="btn primary" disabled={state === "sending"}>
        {state === "sending" ? content.sending : content.submit} <Arrow />
      </button>
      <p className="notice" role="status" aria-live="polite">
        {state === "success" && content.success}
        {state === "error" && content.error}
        {state === "idle" && content.notice}
      </p>
    </form>
  );
}