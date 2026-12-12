import { createClient } from "@supabase/supabase-js";
import { defaultSiteContent, mergeSiteContent } from "@/app/lib/site-content";

export async function getSiteContent() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) return defaultSiteContent;

  const supabase = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("id", "main")
    .maybeSingle();

  if (error || !data) return defaultSiteContent;
  return mergeSiteContent(data.content);
}