import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./components/SignOutButton";
import { htmlToText } from "@/lib/html";

type Entry = {
  id: string;
  title: string | null;
  body: string;
  created_at: string;
};

function formatDay(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function HomePage() {
  const supabase = createClient();
  const { data: entries } = await supabase
    .from("entries")
    .select("id, title, body, created_at")
    .order("created_at", { ascending: false });

  // Group entries by day
  const groups = new Map<string, Entry[]>();
  (entries ?? []).forEach((e: Entry) => {
    const key = formatDay(new Date(e.created_at));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(e);
  });

  const today = formatDay(new Date());

  return (
    <main className="max-w-2xl mx-auto px-5 pt-10 pb-28">
      <header className="flex items-end justify-between mb-10">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-taupe-400 mb-1">
            {today}
          </p>
          <h1 className="font-logo text-[4.5rem] text-walnut-900 leading-[0.85]">
            Daybook
          </h1>
        </div>
        <SignOutButton />
      </header>

      {(!entries || entries.length === 0) && (
        <div className="glass rounded-3xl border border-white/60 shadow-soft px-6 py-10 text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-gradient-to-br from-sage-500 to-sage-700 shadow-blush flex items-center justify-center text-xl">
            ✿
          </div>
          <p className="font-display text-3xl text-walnut-800 mb-1">
            A blank page.
          </p>
          <p className="text-sm text-taupe-500">
            Tap the blush button to write your first entry.
          </p>
        </div>
      )}

      <div className="space-y-8">
        {Array.from(groups.entries()).map(([day, items]) => (
          <section key={day}>
            <div className="flex items-center gap-3 mb-3 px-1">
              <span className="h-1.5 w-1.5 rounded-full bg-sage-500" />
              <h2 className="text-xs uppercase tracking-[0.2em] text-taupe-500">
                {day === today ? "Today" : day}
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r from-mauve-300/80 to-transparent" />
            </div>
            <ul className="space-y-2.5">
              {items.map((e) => {
                const preview =
                  e.title || htmlToText(e.body).slice(0, 80) || "Untitled";
                const time = formatTime(new Date(e.created_at));
                return (
                  <li key={e.id}>
                    <Link
                      href={`/entries/${e.id}`}
                      className="group relative block rounded-2xl border border-white/70 glass shadow-soft px-5 py-4 transition hover:-translate-y-0.5 hover:shadow-blush"
                    >
                      <div className="flex items-baseline justify-between gap-4 mb-1">
                        <span className="font-display text-[11px] uppercase tracking-[0.18em] text-taupe-400">
                          {time}
                        </span>
                        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-mauve-300/60 to-transparent" />
                        <span className="text-xs text-sage-700 opacity-0 group-hover:opacity-100 transition">
                          Open →
                        </span>
                      </div>
                      <div className="text-lg font-medium text-walnut-900 leading-snug tracking-tight">
                        {preview}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <Link
        href="/entries/new"
        className="fixed bottom-7 right-7 h-16 w-16 rounded-full bg-gradient-to-br from-sage-400 via-sage-500 to-sage-700 hover:from-sage-300 hover:to-sage-600 text-walnut-900 flex items-center justify-center shadow-blush ring-1 ring-white/60 transition hover:scale-105"
        aria-label="New entry"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </Link>
    </main>
  );
}
