import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";

export function createClient() {
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Supabase is not configured. Enable demo mode or provide public Supabase variables.");
  }
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        // ApplyWise owns the OAuth callback and performs exactly one explicit
        // code exchange. This prevents auth-js from racing that exchange while
        // the callback page hydrates.
        detectSessionInUrl: false,
      },
    },
  );
}

/**
 * Synchronize an SSR auth cookie before making a state-changing API request.
 * Supabase refresh tokens are single-use, so letting several route handlers
 * race to refresh the same expired cookie can make an otherwise valid write
 * appear unauthorized.
 */
export async function authenticatedFetch(input: RequestInfo | URL, init?: RequestInit) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "false") {
    const { data, error } = await createClient().auth.getSession();
    if (error || !data.session?.access_token) {
      throw new Error("Your session expired. Please sign in again.");
    }
  }
  return fetch(input, {...init, credentials: "same-origin"});
}
