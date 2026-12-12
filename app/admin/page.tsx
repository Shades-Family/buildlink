"use client";

import { FormEvent, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { Brand } from "@/app/components/brand";
import { EnquiryInbox } from "@/app/admin/enquiry-inbox";
import { SiteSettingsEditor } from "@/app/admin/site-settings-editor";
import { defaultSiteContent } from "@/app/lib/site-content";
import { getSupabaseBrowserClient } from "@/app/lib/supabase-browser";

type AdminTab = "enquiries" | "settings";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<AdminTab>("enquiries");

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    void Promise.resolve().then(async () => {
      const supabase = getSupabaseBrowserClient();
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        setUser(session?.user ?? null);
        setCheckingSession(false);
      });
      unsubscribe = () => subscription.unsubscribe();
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (!active) return;
      setUser(data.session?.user ?? null);
      if (sessionError) setError(sessionError.message);
      setCheckingSession(false);
    }).catch((sessionError: unknown) => {
      if (!active) return;
      setError(sessionError instanceof Error ? sessionError.message : "Supabase is not configured.");
      setCheckingSession(false);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      const role = data.user?.app_metadata.role;
      if (role !== "admin") {
        await supabase.auth.signOut();
        const roleDescription = typeof role === "string" ? `role is \"${role}\"` : "the admin role is missing";
        throw new Error(`Signed in, but ${roleDescription} in this Supabase project. Verify the auth user in the project configured by NEXT_PUBLIC_SUPABASE_URL, set app_metadata.role to admin, then sign out and sign in again.`);
      }
      setUser(data.user);
      setPassword("");
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await getSupabaseBrowserClient().auth.signOut();
      setUser(null);
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Unable to sign out.");
    }
  }

  if (checkingSession) {
    return <main className="admin-auth-wrap"><p className="admin-loading">Checking administrator session...</p></main>;
  }

  if (!user || user.app_metadata.role !== "admin") {
    return (
      <main className="admin-auth-wrap">
        <section className="admin-auth">
          <Brand brand={defaultSiteContent.brand} />
          <h1>Administrator sign in</h1>
          <p>Use your authorized BuildLink administrator account.</p>
          <form onSubmit={signIn}>
            <div className="field">
              <label htmlFor="admin-email">Email address</label>
              <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
          </form>
          {error && <p className="admin-error" role="alert">{error}</p>}
          {user && user.app_metadata.role !== "admin" && (
            <div className="admin-error" role="alert">
              <p>This account does not have administrator access.</p>
              <button className="btn secondary" type="button" onClick={signOut}>Sign out</button>
            </div>
          )}
          <Link className="admin-back-link" href="/">Back to website</Link>
        </section>
      </main>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="wrap admin-header-inner">
          <Brand brand={defaultSiteContent.brand} />
          <div className="admin-header-actions">
            <p>{user.email}</p>
            <button className="btn secondary" type="button" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="admin-main">
        <div className="admin-page-title">
          <div><h1>Website administration</h1><p>Manage project enquiries and published site content.</p></div>
          <Link className="btn secondary" href="/">View website</Link>
        </div>
        <div className="admin-tabs" role="tablist" aria-label="Administration sections">
          <button className="admin-tab" type="button" role="tab" aria-selected={tab === "enquiries"} onClick={() => setTab("enquiries")}>Enquiries</button>
          <button className="admin-tab" type="button" role="tab" aria-selected={tab === "settings"} onClick={() => setTab("settings")}>Site settings</button>
        </div>
        {tab === "enquiries" ? <EnquiryInbox /> : <SiteSettingsEditor />}
      </main>
    </div>
  );
}