"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  OAUTH_FLOW_STORAGE_KEY,
  safeInternalRedirect,
} from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  useEffect(() => {
    let active = true;

    async function completeSignIn() {
      const url = new URL(window.location.href);
      const next = safeInternalRedirect(url.searchParams.get("next"));
      const code = url.searchParams.get("code");

      const hash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash;
      const hashParams = new URLSearchParams(hash);

      const providerError =
        url.searchParams.get("error_description") ||
        url.searchParams.get("error") ||
        hashParams.get("error_description") ||
        hashParams.get("error");

      const flowId =
        url.searchParams.get("sb_flow_id") ??
        window.sessionStorage.getItem(OAUTH_FLOW_STORAGE_KEY);

      if (providerError) {
        window.sessionStorage.removeItem(OAUTH_FLOW_STORAGE_KEY);
        redirectToLogin(
          providerError.replace(/\+/g, " "),
          next,
        );
        return;
      }

      if (process.env.NEXT_PUBLIC_DEMO_MODE !== "false") {
        if (active) {
          window.location.replace(next);
        }
        return;
      }

      try {
        const supabase = createClient();

        // 1. If code is present (PKCE Flow)
        if (code) {
          const { data: authData, error } = await supabase.auth.exchangeCodeForSession(
            code,
            flowId ? { flowId } : undefined,
          );

          window.sessionStorage.removeItem(OAUTH_FLOW_STORAGE_KEY);

          if (error) {
            throw error;
          }

          if (authData?.user) {
            const googleName = (
              authData.user.user_metadata?.full_name ||
              authData.user.user_metadata?.name ||
              ""
            ).trim();

            if (googleName) {
              try {
                const { data: profile } = await supabase
                  .from("profiles")
                  .select("full_name")
                  .eq("user_id", authData.user.id)
                  .single();

                if (profile && !profile.full_name) {
                  await supabase
                    .from("profiles")
                    .update({
                      full_name: googleName,
                      updated_at: new Date().toISOString(),
                    })
                    .eq("user_id", authData.user.id);
                }
              } catch {
                // Non-fatal if metadata sync is not permitted
              }
            }
          }

          if (active) {
            window.location.replace(next);
          }
          return;
        }

        // 2. If tokens are in URL hash (Implicit Flow)
        const hashAccessToken = hashParams.get("access_token");
        const hashRefreshToken = hashParams.get("refresh_token");

        if (hashAccessToken && hashRefreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: hashAccessToken,
            refresh_token: hashRefreshToken,
          });

          window.sessionStorage.removeItem(OAUTH_FLOW_STORAGE_KEY);

          if (error) {
            throw error;
          }

          if (active) {
            window.location.replace(next);
          }
          return;
        }

        // 3. If session already exists
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session) {
          window.sessionStorage.removeItem(OAUTH_FLOW_STORAGE_KEY);
          if (active) {
            window.location.replace(next);
          }
          return;
        }

        // 4. Incomplete response
        window.sessionStorage.removeItem(OAUTH_FLOW_STORAGE_KEY);
        redirectToLogin("Authentication response was incomplete", next);
      } catch (error) {
        window.sessionStorage.removeItem(OAUTH_FLOW_STORAGE_KEY);
        console.error("OAuth code exchange failed", safeAuthError(error));

        if (active) {
          redirectToLogin(
            error instanceof Error
              ? error.message
              : "Google sign-in could not be completed. Please start a new sign-in attempt.",
            next,
          );
        }
      }
    }

    void completeSignIn();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 text-on-surface">
      <section className="w-full max-w-md rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-lg">
        <div
          className="mx-auto size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary"
          aria-hidden="true"
        />
        <p className="font-label text-xs uppercase tracking-wider text-primary font-semibold mt-6">
          Secure Authentication
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-on-surface">
          Completing Google sign-in
        </h1>
        <p className="mt-3 text-sm leading-6 text-on-surface-variant" aria-live="polite">
          Please wait while we verify your account. You will be redirected automatically.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-bold text-primary hover:underline"
        >
          Back to sign in
        </Link>
      </section>
    </main>
  );
}

function redirectToLogin(message: string, next: string) {
  const destination = new URL("/login", window.location.origin);
  destination.searchParams.set("error", message);
  destination.searchParams.set("next", next);
  window.location.replace(destination);
}

function safeAuthError(error: unknown) {
  if (!(error instanceof Error)) return { name: "UnknownAuthError" };
  return { name: error.name, message: error.message };
}

