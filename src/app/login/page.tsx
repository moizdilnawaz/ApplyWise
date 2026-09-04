"use client";

import {Suspense, useEffect, useState} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
import {buildAuthCallbackUrl, safeInternalRedirect} from "@/lib/auth";
import {Badge, GlassCard, MaterialIcon} from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextParam = searchParams.get("next");
  const errorParam = searchParams.get("error");
  const messageParam = searchParams.get("message");
  const isSignUpParam =
    searchParams.get("mode") === "signup" ||
    searchParams.get("tab") === "signup" ||
    searchParams.get("signup") === "true";

  const [isSignUp, setIsSignUp] = useState(isSignUpParam);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(errorParam || "");
  const [message, setMessage] = useState(messageParam || "");

  useEffect(() => {
    if (errorParam) setError(errorParam);
  }, [errorParam]);

  useEffect(() => {
    if (messageParam) setMessage(messageParam);
  }, [messageParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const supabase = createClient();

    try {
      if (isSignUp) {
        if (process.env.NEXT_PUBLIC_DEMO_MODE === "false") {
          const {error: signUpError} = await supabase.auth.signUp({
            email,
            password,
            options: {data: {full_name: fullName}},
          });
          if (signUpError) throw signUpError;
        }
        setMessage("Account created successfully! Redirecting...");
        const target = safeInternalRedirect(nextParam, "/onboarding");
        setTimeout(() => router.push(target), 1000);
      } else {
        if (process.env.NEXT_PUBLIC_DEMO_MODE === "false") {
          const {error: signInError} = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (signInError) throw signInError;
        }
        const next = safeInternalRedirect(nextParam, "/dashboard");
        router.push(next);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setError("");
    setMessage("");

    const fallbackDestination = isSignUp ? "/onboarding" : "/dashboard";
    const targetDestination = safeInternalRedirect(nextParam, fallbackDestination);

    try {
      if (process.env.NEXT_PUBLIC_DEMO_MODE === "false") {
        const supabase = createClient();
        const callbackUrl = buildAuthCallbackUrl(
          window.location.origin,
          targetDestination,
          fallbackDestination,
        );

        const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: callbackUrl,
            queryParams: {
              access_type: "offline",
              prompt: "consent",
            },
          },
        });

        if (oauthError) throw oauthError;

        if (data?.url) {
          window.location.href = data.url;
        }
      } else {
        router.push(targetDestination);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in could not be initiated. Please try again.");
      setGoogleLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      {/* Left Feature Column (Hidden on mobile) */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-surface-container-low p-12 lg:p-16 border-r border-outline-variant relative overflow-hidden">
        {/* Background Subtle Gradient */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-tertiary-container/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-on-primary font-headline font-bold text-xl shadow-xs">
            A
          </div>
          <div>
            <h2 className="font-headline font-bold text-xl text-primary leading-tight">ApplyWise</h2>
            <p className="font-label text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Truthful AI Career Platform
            </p>
          </div>
        </div>

        {/* Main Pitch */}
        <div className="space-y-6 max-w-lg my-auto py-12">
          <Badge tone="primary" className="font-semibold text-xs py-1 px-3">
            Zero Hallucinations Guarantee
          </Badge>

          <h1 className="font-display text-4xl xl:text-5xl font-bold tracking-tight text-on-surface leading-tight">
            Land your dream role with truthful AI precision.
          </h1>

          <p className="font-body text-base text-on-surface-variant leading-relaxed">
            Stop sending generic applications. ApplyWise matches and tailors your resume based strictly on verified achievements.
          </p>

          <div className="space-y-4 pt-4">
            {[
              {title: "Truth Guard™ Engine", desc: "Every bullet is tied to real evidence."},
              {title: "99%+ ATS Score Optimization", desc: "Pass enterprise screening systems effortlessly."},
              {title: "Full Application Kits", desc: "Tailored resumes, cover letters, and recruiter outreach in seconds."},
            ].map((feat, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-tertiary-container/15 text-tertiary-container flex items-center justify-center shrink-0 mt-0.5">
                  <MaterialIcon name="check" size={16} />
                </div>
                <div>
                  <h4 className="font-headline font-semibold text-sm text-on-surface">{feat.title}</h4>
                  <p className="font-body text-xs text-on-surface-variant">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer info */}
        <div className="text-xs font-body text-outline flex items-center gap-2">
          <MaterialIcon name="lock" size={14} />
          <span>256-bit AES encrypted • Confidential & private</span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 lg:p-16">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Header */}
          <div className="text-center lg:hidden space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center text-on-primary font-headline font-bold text-xl mx-auto shadow-xs">
              A
            </div>
            <h2 className="font-headline font-bold text-2xl text-on-surface">ApplyWise</h2>
          </div>

          <GlassCard className="p-6 md:p-8 space-y-6 shadow-md border-outline-variant/80">
            {/* Tab Switcher */}
            <div className="flex border-b border-outline-variant/60">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(false);
                  setError("");
                }}
                className={`flex-1 font-label text-sm font-semibold pb-3 text-center transition-colors border-b-2 ${
                  !isSignUp
                    ? "border-primary text-primary font-bold"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(true);
                  setError("");
                }}
                className={`flex-1 font-label text-sm font-semibold pb-3 text-center transition-colors border-b-2 ${
                  isSignUp
                    ? "border-primary text-primary font-bold"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="p-3 bg-error-container/40 border border-error-container text-on-error-container text-xs rounded-xl font-semibold">
                {error}
              </div>
            )}

            {message && (
              <div className="p-3 bg-tertiary-container/15 border border-tertiary-container text-tertiary-container text-xs rounded-xl font-semibold">
                {message}
              </div>
            )}

            {/* Google Social Login */}
            <button
              onClick={handleGoogleSignIn}
              type="button"
              disabled={loading || googleLoading}
              className="btn-secondary w-full py-2.5 flex items-center justify-center gap-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {googleLoading ? (
                <>
                  <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <span>Connecting to Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-outline-variant/60" />
              <span className="font-label text-[11px] uppercase tracking-wider text-outline">or email</span>
              <div className="flex-1 h-px bg-outline-variant/60" />
            </div>

            {/* Email Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Muhammad Ali"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-base text-xs md:text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block font-label text-xs font-semibold text-on-surface-variant mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-base text-xs md:text-sm"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-label text-xs font-semibold text-on-surface-variant">
                    Password
                  </label>
                  {!isSignUp && (
                    <Link
                      href="/reset-password"
                      className="font-label text-xs font-semibold text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-base text-xs md:text-sm pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                  >
                    <MaterialIcon name={showPassword ? "visibility_off" : "visibility"} size={18} />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 text-xs md:text-sm font-semibold mt-2"
              >
                {loading ? "Authenticating..." : isSignUp ? "Create Free Account" : "Sign In to ApplyWise"}
              </button>
            </form>
          </GlassCard>

          <p className="text-center font-body text-xs text-on-surface-variant">
            By continuing, you agree to ApplyWise&apos;s{" "}
            <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link> and{" "}
            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginForm />
    </Suspense>
  );
}
