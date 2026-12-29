import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server only: the secret key bypasses row level security.
const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

let client: SupabaseClient | undefined;

/** The database, or null when it hasn't been configured yet. */
export function db() {
  if (!url || !key) return null;
  return (client ??= createClient(url, key, { auth: { persistSession: false } }));
}

export const isMissingTable = (error: { code?: string }) =>
  error.code === "PGRST205" || error.code === "42P01";
