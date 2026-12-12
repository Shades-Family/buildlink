"use client";

import { useEffect, useState } from "react";
import { defaultSiteContent, mergeSiteContent, type SiteContent } from "@/app/lib/site-content";
import { getSupabaseBrowserClient } from "@/app/lib/supabase-browser";

type EditableValue = string | EditableValue[] | { [key: string]: EditableValue };
type PathPart = string | number;
type ContentFieldsProps = {
  value: EditableValue;
  path: PathPart[];
  onChange: (path: PathPart[], value: EditableValue) => void;
};

export function SiteSettingsEditor() {
  const [content, setContent] = useState<SiteContent>(defaultSiteContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadContent() {
      const { data, error } = await getSupabaseBrowserClient()
        .from("site_content")
        .select("content")
        .eq("id", "main")
        .single();
      if (!active) return;
      if (error) setMessage(error.message);
      else if (data) setContent(mergeSiteContent(data.content));
      setLoading(false);
    }
    void loadContent().catch((loadError: unknown) => {
      if (!active) return;
      setMessage(loadError instanceof Error ? loadError.message : "Unable to load site settings.");
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  function changeField(path: PathPart[], value: EditableValue) {
    setContent((current) => updateAtPath(current as unknown as EditableValue, path, value) as unknown as SiteContent);
    setMessage("Unsaved changes.");
  }

  async function saveContent() {
    setSaving(true);
    setMessage("");
    const { error } = await getSupabaseBrowserClient()
      .from("site_content")
      .update({ content, updated_at: new Date().toISOString() })
      .eq("id", "main");
    setSaving(false);
    setMessage(error ? error.message : "Site content published.");
  }

  return (
    <section aria-label="Site content settings">
      <div className="settings-toolbar">
        <p>Edit public wording, service details, links, form labels and page metadata.</p>
        <div>
          <button className="btn secondary" type="button" onClick={() => { setContent(defaultSiteContent); setMessage("Starter content restored in this draft."); }}>Restore starter content</button>
          <button className="btn primary" type="button" onClick={() => void saveContent()} disabled={loading || saving}>{saving ? "Publishing..." : "Publish changes"}</button>
        </div>
      </div>
      {message && <p className={message.includes("error") || message.includes("permission") ? "admin-error" : "admin-notice"} role="status">{message}</p>}
      {loading ? <p className="admin-loading">Loading site content...</p> : (
        <div className="settings-groups">
          <ContentFields value={content as unknown as EditableValue} path={[]} onChange={changeField} />
        </div>
      )}
    </section>
  );
}

function ContentFields({ value, path, onChange }: ContentFieldsProps) {
  const label = labelForPath(path);
  if (typeof value === "string") {
    if (/^#[0-9a-f]{6}$/i.test(value)) {
      return (
        <label className="settings-field">
          <span>{label}</span>
          <input type="color" value={value} onChange={(event) => onChange(path, event.target.value)} />
        </label>
      );
    }
    if (path.at(-1) === "icon") {
      return (
        <label className="settings-field">
          <span>{label}</span>
          <select value={value} onChange={(event) => onChange(path, event.target.value)}>
            <option value="engineering">Engineering</option>
            <option value="process">Process</option>
            <option value="project">Project</option>
            <option value="construction">Construction</option>
            <option value="electrical">Electrical</option>
            <option value="procurement">Procurement</option>
            <option value="facility">Facilities</option>
          </select>
        </label>
      );
    }
    const multiline = value.length > 78 || path.at(-1) === "description";
    return (
      <label className="settings-field">
        <span>{label}</span>
        {multiline
          ? <textarea value={value} onChange={(event) => onChange(path, event.target.value)} maxLength={3000} />
          : <input value={value} onChange={(event) => onChange(path, event.target.value)} maxLength={500} />}
      </label>
    );
  }

  if (Array.isArray(value)) {
    return (
      <fieldset className="settings-array">
        <legend>{label}</legend>
        {value.map((item, index) => (
          <div className="settings-repeat-item" key={`${path.join(".")}-${index}`}>
            <div className="settings-repeat-heading">
              <span>{recordTitle(item) || `Item ${index + 1}`}</span>
              <button type="button" onClick={() => onChange(path, value.filter((_entry, entryIndex) => entryIndex !== index))}>Remove</button>
            </div>
            <ContentFields value={item} path={[...path, index]} onChange={onChange} />
          </div>
        ))}
        <button className="btn secondary settings-add" type="button" onClick={() => onChange(path, [...value, newArrayItem(path, value)])}>Add item</button>
      </fieldset>
    );
  }

  if (isRecord(value)) {
    return (
      <fieldset className={`settings-group${path.length === 0 ? " settings-root-group" : ""}`}>
        {path.length > 0 && <legend>{label}</legend>}
        <div className="settings-fields">
          {Object.entries(value).map(([key, child]) => <ContentFields key={[...path, key].join(".")} value={child} path={[...path, key]} onChange={onChange} />)}
        </div>
      </fieldset>
    );
  }
  return null;
}

function updateAtPath(value: EditableValue, path: PathPart[], nextValue: EditableValue): EditableValue {
  if (path.length === 0) return nextValue;
  const [head, ...tail] = path;
  if (Array.isArray(value) && typeof head === "number") {
    return value.map((item, index) => index === head ? updateAtPath(item, tail, nextValue) : item);
  }
  if (isRecord(value) && typeof head === "string") {
    return { ...value, [head]: updateAtPath(value[head], tail, nextValue) };
  }
  return value;
}

function newArrayItem(path: PathPart[], currentItems: EditableValue[]) {
  const currentTemplate = currentItems[0];
  const defaultTemplate = readAtPath(defaultSiteContent as unknown as EditableValue, path);
  const template = currentTemplate ?? (Array.isArray(defaultTemplate) ? defaultTemplate[0] : undefined);
  return template === undefined ? "" : blankValue(template);
}

function readAtPath(value: EditableValue, path: PathPart[]): EditableValue | undefined {
  let current: EditableValue | undefined = value;
  for (const part of path) {
    if (Array.isArray(current) && typeof part === "number") current = current[part];
    else if (isRecord(current) && typeof part === "string") current = current[part];
    else return undefined;
  }
  return current;
}

function blankValue(value: EditableValue, key = ""): EditableValue {
  if (Array.isArray(value)) return [];
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([childKey, child]) => [childKey, blankValue(child, childKey)]));
  if (key === "icon") return "engineering";
  return "";
}

function isRecord(value: EditableValue): value is { [key: string]: EditableValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function recordTitle(value: EditableValue) {
  return isRecord(value) && typeof value.title === "string" ? value.title : "";
}

function labelForPath(path: PathPart[]) {
  const part = path.at(-1);
  if (typeof part === "number") return `Item ${part + 1}`;
  if (!part) return "Site content";
  return part.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").replace(/^./, (letter) => letter.toUpperCase());
}