"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }
  return (
    <button
      onClick={handleSignOut}
      className="text-xs uppercase tracking-[0.2em] text-taupe-400 hover:text-walnut-800 transition"
    >
      Sign out
    </button>
  );
}
