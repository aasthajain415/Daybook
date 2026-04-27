"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setStatus("error");
      setErrorMsg(error.message);
    } else {
      setStatus("sent");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-5">
      <div className="w-full max-w-sm">
        {/* Handwritten wordmark */}
        <div className="text-center mb-6">
          <h1 className="font-logo text-6xl text-walnut-900 leading-none">
            Daybook
          </h1>
        </div>

        <div className="glass rounded-[28px] border border-white/70 shadow-soft px-7 py-8">
          <h2 className="font-display italic text-4xl text-walnut-900 text-center">
            Welcome back
          </h2>
          <p className="text-sm text-taupe-500 text-center mt-2 mb-7">
            Your days, softly kept. Sign in with a magic link.
          </p>

          {status === "sent" ? (
            <div className="rounded-2xl border border-sage-500/60 bg-sage-300/30 px-4 py-4 text-sm text-walnut-800 text-center">
              <div className="mb-1">✿</div>
              Check your inbox at{" "}
              <span className="font-display">{email}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl bg-white/60 border border-cream-400/70 px-4 py-3.5 text-walnut-800 placeholder:text-taupe-400 outline-none transition focus:border-sage-500 focus:ring-4 focus:ring-sage-300/40 focus:bg-white"
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-2xl bg-gradient-to-br from-sage-400 via-sage-500 to-sage-700 hover:from-sage-300 hover:to-sage-600 disabled:opacity-50 disabled:cursor-not-allowed py-3.5 font-medium text-walnut-900 transition shadow-blush ring-1 ring-white/50"
              >
                {status === "sending" ? "Sending…" : "Send magic link"}
              </button>
              {status === "error" && (
                <p className="text-sm text-clay-700 text-center pt-1">
                  {errorMsg}
                </p>
              )}
            </form>
          )}
        </div>

        <p className="text-[11px] uppercase tracking-[0.2em] text-taupe-400 text-center mt-6">
          A soft place to keep your days
        </p>
      </div>
    </main>
  );
}
