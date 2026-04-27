"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import SpeechToText from "./SpeechToText";
import TextToSpeech from "./TextToSpeech";
import RichTextEditor, { type RichTextEditorHandle } from "./RichTextEditor";
import { htmlToText } from "@/lib/html";
import { resizeImage } from "@/lib/image";

type ExistingImage = { path: string; url: string };

type Props = {
  entryId?: string;
  initialTitle?: string;
  initialBody?: string;
  initialImages?: ExistingImage[];
  createdAt?: string;
};

export default function EntryEditor({
  entryId,
  initialTitle = "",
  initialBody = "",
  initialImages = [],
  createdAt,
}: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [existingImages, setExistingImages] =
    useState<ExistingImage[]>(initialImages);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const editorRef = useRef<RichTextEditorHandle>(null);

  function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const arr = Array.from(fileList);
    console.log("[EntryEditor] files selected:", arr.map((f) => f.name));
    setNewFiles((prev) => [...prev, ...arr]);
  }

  function removeExisting(path: string) {
    setExistingImages((prev) => prev.filter((i) => i.path !== path));
  }

  function appendBody(chunk: string) {
    editorRef.current?.appendText(chunk);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");

      let id = entryId;
      if (!id) {
        const { data, error: insErr } = await supabase
          .from("entries")
          .insert({ user_id: user.id, title: title || null, body })
          .select("id")
          .single();
        if (insErr) throw insErr;
        id = data.id;
      } else {
        const { error: updErr } = await supabase
          .from("entries")
          .update({ title: title || null, body })
          .eq("id", id);
        if (updErr) throw updErr;
      }

      for (const file of newFiles) {
        const resized = await resizeImage(file);
        const ext = resized.name.split(".").pop() || "jpg";
        const path = `${user.id}/${id}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("entry-images")
          .upload(path, resized, { cacheControl: "3600", upsert: false });
        if (upErr) throw upErr;
        await supabase.from("entry_images").insert({
          entry_id: id,
          user_id: user.id,
          path,
        });
      }

      const keptPaths = new Set(existingImages.map((i) => i.path));
      const removed = initialImages.filter((i) => !keptPaths.has(i.path));
      for (const img of removed) {
        await supabase.storage.from("entry-images").remove([img.path]);
        await supabase
          .from("entry_images")
          .delete()
          .eq("entry_id", id)
          .eq("path", img.path);
      }

      router.push("/");
      router.refresh();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      setError(msg);
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!entryId) return;
    if (!confirm("Delete this entry?")) return;
    setDeleting(true);
    const supabase = createClient();
    if (initialImages.length) {
      await supabase.storage
        .from("entry-images")
        .remove(initialImages.map((i) => i.path));
    }
    await supabase.from("entries").delete().eq("id", entryId);
    router.push("/");
    router.refresh();
  }

  const ttsText = [title, htmlToText(body)].filter(Boolean).join(". ");
  const isEditing = Boolean(entryId);
  const hasContent = body.replace(/<[^>]*>/g, "").trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-taupe-500 hover:text-walnut-800 transition"
        >
          <span aria-hidden>←</span> Back
        </Link>
        <div className="flex items-center gap-4">
          {isEditing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting || saving}
              className="text-sm text-taupe-500 hover:text-clay-700 disabled:opacity-50 transition"
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={
              saving ||
              deleting ||
              (!hasContent && !title && newFiles.length === 0)
            }
            className="rounded-full bg-gradient-to-br from-sage-400 via-sage-500 to-sage-700 hover:from-sage-300 hover:to-sage-600 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-2 text-sm font-medium text-walnut-900 shadow-blush ring-1 ring-white/60 transition"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {createdAt && (
        <div className="text-[11px] uppercase tracking-[0.2em] text-taupe-400">
          {new Date(createdAt).toLocaleString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </div>
      )}

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Give it a name…"
        className="w-full bg-transparent font-display text-4xl md:text-5xl font-medium tracking-tight outline-none text-walnut-900 placeholder:text-taupe-300 leading-[1.05]"
      />

      {isEditing && ttsText && (
        <div>
          <TextToSpeech text={ttsText} />
        </div>
      )}

      <RichTextEditor
        ref={editorRef}
        initialHTML={initialBody}
        onChange={setBody}
        placeholder="What happened today? Or tap the mic to speak it."
      />

      <SpeechToText onAppend={appendBody} />

      {(existingImages.length > 0 || newFiles.length > 0) && (
        <div className="grid grid-cols-3 gap-3">
          {existingImages.map((img) => (
            <div
              key={img.path}
              className="group relative aspect-square overflow-hidden rounded-2xl ring-1 ring-white/60 shadow-soft"
            >
              <Image
                src={img.url}
                alt=""
                fill
                className="object-cover"
              />
              <button
                onClick={() => removeExisting(img.path)}
                aria-label="Remove photo"
                className="absolute top-2 right-2 h-7 w-7 rounded-full glass border border-white/60 text-walnut-800 text-sm opacity-0 group-hover:opacity-100 transition"
              >
                ×
              </button>
            </div>
          ))}
          {newFiles.map((f, i) => (
            <div
              key={i}
              className="group relative aspect-square overflow-hidden rounded-2xl ring-1 ring-white/60 shadow-soft"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={URL.createObjectURL(f)}
                alt=""
                className="object-cover w-full h-full"
              />
              <button
                onClick={() =>
                  setNewFiles((prev) => prev.filter((_, j) => j !== i))
                }
                aria-label="Remove photo"
                className="absolute top-2 right-2 h-7 w-7 rounded-full glass border border-white/60 text-walnut-800 text-sm opacity-0 group-hover:opacity-100 transition"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        <label className="relative inline-flex items-center gap-2 text-sm text-walnut-700 glass border border-white/70 rounded-full px-5 py-2.5 hover:bg-white/80 shadow-soft cursor-pointer select-none transition">
          <span aria-hidden>🌸</span> Add your memories
          <input
            type="file"
            accept="image/*"
            multiple
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        {(newFiles.length > 0 || existingImages.length > 0) && (
          <span className="text-xs text-taupe-500">
            {existingImages.length + newFiles.length} photo
            {existingImages.length + newFiles.length === 1 ? "" : "s"} attached
            {newFiles.length > 0 ? ` (${newFiles.length} new)` : ""}
          </span>
        )}
      </div>

      {error && (
        <p className="text-sm text-clay-700 rounded-xl border border-sage-500/60 bg-sage-300/30 px-4 py-2.5">
          {error}
        </p>
      )}
    </div>
  );
}
