"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import TextToSpeech from "./TextToSpeech";
import { htmlToText, looksLikeHTML } from "@/lib/html";

const EntryEditor = dynamic(() => import("./EntryEditor"), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl border border-white/70 glass shadow-soft px-5 py-8 text-center text-taupe-500 text-sm">
      Loading editor…
    </div>
  ),
});

type ExistingImage = { path: string; url: string };

type Props = {
  entryId: string;
  title: string;
  body: string;
  images: ExistingImage[];
  createdAt: string;
};

export default function ArticleView({
  entryId,
  title,
  body,
  images,
  createdAt,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this entry?")) return;
    setDeleting(true);
    const supabase = createClient();
    if (images.length) {
      await supabase.storage
        .from("entry-images")
        .remove(images.map((i) => i.path));
    }
    await supabase.from("entries").delete().eq("id", entryId);
    router.push("/");
    router.refresh();
  }

  if (editing) {
    return (
      <EntryEditor
        entryId={entryId}
        initialTitle={title}
        initialBody={body}
        initialImages={images}
        createdAt={createdAt}
      />
    );
  }

  const ttsText = [title, htmlToText(body)].filter(Boolean).join(". ");
  const bodyIsHTML = looksLikeHTML(body);
  const d = new Date(createdAt);
  const dateStr = d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const timeStr = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <article className="space-y-8">
      <header className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-taupe-500 hover:text-walnut-800 transition"
        >
          <span aria-hidden>←</span> Back
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <button
            onClick={() => setEditing(true)}
            className="text-taupe-600 hover:text-walnut-800 transition"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-taupe-500 hover:text-clay-700 disabled:opacity-50 transition"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </header>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-sage-500" />
          <p className="text-[11px] uppercase tracking-[0.22em] text-taupe-500">
            {dateStr} · {timeStr}
          </p>
        </div>
        {title && (
          <h1 className="font-display text-5xl md:text-6xl font-medium tracking-tight text-walnut-900 leading-[1.05]">
            {title}
          </h1>
        )}
      </div>

      {ttsText && (
        <div className="glass rounded-2xl border border-white/70 shadow-soft px-4 py-3">
          <TextToSpeech text={ttsText} />
        </div>
      )}

      {body && (
        bodyIsHTML ? (
          <div
            className="rt-content text-walnut-800 text-lg leading-[1.8]"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        ) : (
          <div className="whitespace-pre-wrap text-walnut-800 text-lg leading-[1.8]">
            {body}
          </div>
        )
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {images.map((img) => (
            <div
              key={img.path}
              className="relative aspect-[4/3] rounded-2xl overflow-hidden ring-1 ring-white/60 shadow-soft"
            >
              <Image
                src={img.url}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 pt-4">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-mauve-300/70 to-transparent" />
        <span className="font-display text-sage-700 text-sm">✿</span>
        <div className="h-px flex-1 bg-gradient-to-r from-mauve-300/70 via-transparent to-transparent" />
      </div>
    </article>
  );
}
