import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import type { Submission } from "@/lib/types";

const isAudio = (path: string) => path.includes("/audio-");

export async function SubmissionView({ sub }: { sub: Submission }) {
  const supabase = await createClient();
  // Private files: links expire after one hour.
  const { data } = sub.files.length
    ? await supabase.storage.from("submissions").createSignedUrls(sub.files, 3600)
    : { data: [] };

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-stone-500">Submitted {formatDate(sub.created_at)}</p>
      {sub.text_answer && <p dir="auto" className="whitespace-pre-wrap rounded-xl bg-stone-50 p-4 wrap-anywhere">{sub.text_answer}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {data?.map((file, i) =>
          !file.signedUrl ? (
            <p key={i} className="text-sm text-red-700">A file could not be loaded.</p>
          ) : isAudio(sub.files[i]) ? (
            <audio key={i} controls preload="none" src={file.signedUrl} className="w-full sm:col-span-2" />
          ) : (
            <a key={i} href={file.signedUrl} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-stone-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={file.signedUrl} alt={`Submitted page ${i + 1}, opens full size`} loading="lazy" className="aspect-4/3 w-full object-cover" />
            </a>
          ),
        )}
      </div>
      {sub.marked_at && (
        <div className="space-y-2 border-t border-stone-200 pt-3">
          {sub.corrections && (
            <div className="rounded-xl border-l-4 border-accent bg-orange-50 p-3">
              <p className="text-xs font-bold uppercase">Corrections</p>
              <p dir="auto" className="whitespace-pre-wrap wrap-anywhere">{sub.corrections}</p>
            </div>
          )}
          {sub.feedback && (
            <div className="rounded-xl border-l-4 border-brand-600 bg-brand-50 p-3">
              <p className="text-xs font-bold uppercase">Teacher&apos;s feedback</p>
              <p dir="auto" className="whitespace-pre-wrap wrap-anywhere">{sub.feedback}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
