import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const {data}=await supabase.auth.getClaims();
  const authenticated=Boolean(data?.claims?.sub);
  const productPrefixes=["/dashboard","/onboarding","/profile","/jobs","/applications","/resumes","/settings"];
  const protectedPath=productPrefixes.some(prefix=>request.nextUrl.pathname===prefix||request.nextUrl.pathname.startsWith(`${prefix}/`));
  if(process.env.NEXT_PUBLIC_DEMO_MODE==="false"&&protectedPath&&!authenticated){const destination=request.nextUrl.clone();destination.pathname="/login";destination.searchParams.set("next",`${request.nextUrl.pathname}${request.nextUrl.search}`);const redirect=NextResponse.redirect(destination);response.cookies.getAll().forEach(cookie=>redirect.cookies.set(cookie));return redirect}
  if(process.env.NEXT_PUBLIC_DEMO_MODE==="false"&&request.nextUrl.pathname==="/login"&&authenticated){const destination=request.nextUrl.clone();destination.pathname="/dashboard";destination.search="";return NextResponse.redirect(destination)}
  return response;
}
