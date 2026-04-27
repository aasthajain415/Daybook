export default function Loading() {
  return (
    <main className="max-w-2xl mx-auto px-4 pt-8 pb-24">
      <div className="space-y-8 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 w-12 rounded bg-mauve-300/60" />
          <div className="flex gap-4">
            <div className="h-4 w-8 rounded bg-mauve-300/60" />
            <div className="h-4 w-12 rounded bg-mauve-300/60" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-3 w-48 rounded bg-mauve-300/60" />
          <div className="h-12 w-3/4 rounded-xl bg-mauve-300/50" />
        </div>
        <div className="h-12 w-full rounded-2xl bg-white/40 border border-white/60 shadow-soft" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded bg-mauve-300/40" />
          <div className="h-4 w-11/12 rounded bg-mauve-300/40" />
          <div className="h-4 w-10/12 rounded bg-mauve-300/40" />
          <div className="h-4 w-9/12 rounded bg-mauve-300/40" />
        </div>
      </div>
    </main>
  );
}
