"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/app/lib/supabase-browser";

type EnquiryStatus = "new" | "in_progress" | "closed";
type Enquiry = {
  id: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  service: string;
  details: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
};

const statusLabels: Record<EnquiryStatus, string> = {
  new: "New",
  in_progress: "In progress",
  closed: "Closed",
};

export function EnquiryInbox() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadEnquiries() {
      setLoading(true);
      setMessage("");
      try {
        const { data, error } = await getSupabaseBrowserClient()
          .from("enquiries")
          .select("id, name, company, email, phone, service, details, status, admin_notes, created_at")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!active) return;
        const records = (data ?? []) as Enquiry[];
        setEnquiries(records);
        setSelectedId((current) => records.some((item) => item.id === current) ? current : records[0]?.id ?? null);
      } catch (loadError) {
        if (active) setMessage(loadError instanceof Error ? loadError.message : "Unable to load enquiries.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadEnquiries();
    return () => { active = false; };
  }, [reloadKey]);

  const selected = enquiries.find((item) => item.id === selectedId) ?? null;

  const filtered = enquiries.filter((item) => {
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [item.name, item.email, item.service, item.company ?? ""].some((value) => value.toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  async function updateEnquiry(changes: Partial<Pick<Enquiry, "status" | "admin_notes">>, successMessage: string) {
    if (!selected) return;
    setSaving(true);
    setMessage("");
    const { error } = await getSupabaseBrowserClient().from("enquiries").update(changes).eq("id", selected.id);
    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setEnquiries((current) => current.map((item) => item.id === selected.id ? { ...item, ...changes } : item));
    setMessage(successMessage);
  }

  async function deleteEnquiry() {
    if (!selected || !window.confirm(`Delete the enquiry from ${selected.name}? This cannot be undone.`)) return;
    setSaving(true);
    const { error } = await getSupabaseBrowserClient().from("enquiries").delete().eq("id", selected.id);
    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setEnquiries((current) => current.filter((item) => item.id !== selected.id));
    setSelectedId(null);
    setMessage("Enquiry deleted.");
  }

  return (
    <section aria-label="Enquiry inbox">
      <div className="admin-inbox-toolbar">
        <p>{enquiries.length} {enquiries.length === 1 ? "enquiry" : "enquiries"}</p>
        <div className="admin-inbox-filters">
          <input type="search" aria-label="Search enquiries" placeholder="Search name, email or service" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <button className="btn secondary" type="button" onClick={() => setReloadKey((key) => key + 1)}>Refresh</button>
        </div>
      </div>
      {message && <p className={message.includes("Unable") || message.includes("permission") ? "admin-error" : "admin-notice"} role="status">{message}</p>}
      {loading ? <p className="admin-loading">Loading enquiries...</p> : (
        <div className="admin-inbox-layout">
          <div className="enquiry-list" aria-label="Enquiry results">
            {filtered.map((item) => (
              <button className="enquiry-row" type="button" key={item.id} aria-current={selectedId === item.id ? "true" : undefined} onClick={() => setSelectedId(item.id)}>
                <strong>{item.name}</strong>
                <span>{item.service}</span>
                <time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString()}</time>
                <span className={`status-label status-${item.status}`}>{statusLabels[item.status]}</span>
              </button>
            ))}
            {filtered.length === 0 && <div className="admin-empty"><p>No enquiries match this view.</p></div>}
          </div>
          {selected ? (
            <article className="enquiry-detail">
              <h2>{selected.name}</h2>
              <p>{new Date(selected.created_at).toLocaleString()}</p>
              <div className="enquiry-meta">
                <div><span>Email</span><a href={`mailto:${selected.email}`}>{selected.email}</a></div>
                <div><span>Company</span><strong>{selected.company || "Not provided"}</strong></div>
                <div><span>Phone</span><strong>{selected.phone || "Not provided"}</strong></div>
                <div><span>Service</span><strong>{selected.service}</strong></div>
              </div>
              <div className="enquiry-message"><h3>Project requirements</h3><p>{selected.details}</p></div>
              <div className="enquiry-controls">
                <div className="field">
                  <label htmlFor="enquiry-status">Status</label>
                  <select id="enquiry-status" value={selected.status} onChange={(event) => void updateEnquiry({ status: event.target.value as EnquiryStatus }, "Status updated.")} disabled={saving}>
                    {Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                  </select>
                </div>
                <button className="btn secondary danger" type="button" onClick={() => void deleteEnquiry()} disabled={saving}>Delete enquiry</button>
              </div>
              <div className="enquiry-notes">
                <h3>Internal notes</h3>
                <textarea aria-label="Internal notes" value={notesById[selected.id] ?? selected.admin_notes} onChange={(event) => setNotesById((current) => ({ ...current, [selected.id]: event.target.value }))} maxLength={4000} placeholder="Notes for your team. These are not shown to the customer." />
                <button className="btn primary" type="button" onClick={() => void updateEnquiry({ admin_notes: notesById[selected.id] ?? selected.admin_notes }, "Notes saved.")} disabled={saving}>{saving ? "Saving..." : "Save notes"}</button>
              </div>
            </article>
          ) : (
            <div className="admin-empty"><p>{loading ? "Loading..." : "Select an enquiry to view its details."}</p></div>
          )}
        </div>
      )}
    </section>
  );
}