import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ArticleView from "@/app/components/ArticleView";

export default async function EntryPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: entry } = await supabase
    .from("entries")
    .select("id, title, body, created_at")
    .eq("id", params.id)
    .single();

  if (!entry) notFound();

  const { data: imgRows } = await supabase
    .from("entry_images")
    .select("path")
    .eq("entry_id", entry.id)
    .order("created_at", { ascending: true });

  const images = await Promise.all(
    (imgRows ?? []).map(async (r) => {
      const { data } = await supabase.storage
        .from("entry-images")
        .createSignedUrl(r.path, 60 * 60);
      return { path: r.path, url: data?.signedUrl || "" };
    })
  );

  return (
    <main className="max-w-2xl mx-auto px-4 pt-8 pb-24">
      <ArticleView
        entryId={entry.id}
        title={entry.title ?? ""}
        body={entry.body}
        images={images}
        createdAt={entry.created_at}
      />
    </main>
  );
}
