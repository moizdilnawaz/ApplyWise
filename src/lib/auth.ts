export function safeInternalRedirect(value:string|null,fallback="/dashboard"){return value?.startsWith("/")&&!value.startsWith("//")&&!value.includes("\\")?value:fallback}

export const OAUTH_FLOW_STORAGE_KEY = "applywise:oauth-flow-id";

export function buildAuthCallbackUrl(origin: string, next: string | null, fallback = "/dashboard") {
  const callback = new URL("/auth/callback", origin);
  callback.searchParams.set("next", safeInternalRedirect(next, fallback));
  return callback.toString();
}

