"use client";
import { ImagePlus, Loader2, Mic, Music, Send, Square, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Item = { id: string; kind: "image" | "audio"; file: File; url: string };

const MAX_BYTES = 10 * 1024 * 1024;
const AUDIO_TYPES: Record<string, string> = {
  mp3: "audio/mpeg", m4a: "audio/mp4", mp4: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg",
  opus: "audio/ogg", wav: "audio/wav", webm: "audio/webm", amr: "audio/amr", "3gp": "audio/3gpp",
};

/** Shrinks phone photos so they upload faster and use less storage. */
async function compress(file: File) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width * scale;
    canvas.height = bitmap.height * scale;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export function SubmitWork({ assignmentId, userId, again }: { assignmentId: string; userId: string; again: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);

  // Stop the microphone if the student leaves the page while recording.
  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), []);

  function add(kind: Item["kind"], files: File[]) {
    setError("");
    setDone(false);
    const ok = files.filter((f) => f.size <= MAX_BYTES);
    if (ok.length < files.length) setError("Each file must be under 10 MB. Try a shorter recording.");
    setItems((old) => [...old, ...ok.map((file) => ({ id: crypto.randomUUID(), kind, file, url: URL.createObjectURL(file) }))].slice(0, 8));
  }

  async function record() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { audioBitsPerSecond: 48000 });
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = rec.mimeType.split(";")[0] || "audio/webm";
        add("audio", [new File(chunks, `recitation.${type.includes("mp4") ? "m4a" : "webm"}`, { type: type.replace("video/", "audio/") })]);
        setRecording(false);
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setError("Could not use the microphone. Allow access in your browser, or attach an audio file instead.");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() && !items.length) return setError("Add a written answer, a photo or a recording first.");
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const paths: string[] = [];
      for (const item of items) {
        const file = item.kind === "image" ? await compress(item.file) : item.file;
        const ext = file.name.split(".").pop()!.toLowerCase();
        const type = item.kind === "audio" ? AUDIO_TYPES[ext] ?? file.type : file.type;
        const path = `${userId}/${assignmentId}/${item.kind}-${item.id}.${ext}`;
        const { error } = await supabase.storage.from("submissions").upload(path, file, { contentType: type });
        // A retry may find files that were uploaded the first time.
        if (error && !/exists/i.test(error.message)) throw error;
        paths.push(path);
      }
      const { error } = await supabase.from("submissions").insert({ assignment_id: assignmentId, student_id: userId, text_answer: text.trim(), files: paths });
      if (error) throw error;
      setText("");
      setItems([]);
      setDone(true);
      router.refresh();
    } catch (err) {
      setError(`Not submitted: ${(err as Error).message}. Check your network and try again.`);
    } finally {
      setBusy(false);
    }
  }

  const picker = "btn-ghost has-focus-visible:outline-3 has-focus-visible:outline-accent";

  return (
    <form onSubmit={submit} className="card space-y-4">
      <h2 className="text-lg font-extrabold text-brand-900">{again ? "Submit again" : "Your submission"}</h2>
      <div>
        <label htmlFor="answer" className="label">Written answer</label>
        <textarea id="answer" dir="auto" rows={5} maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} className="input" />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className={picker}>
          <ImagePlus aria-hidden className="size-4" />Add photos
          <input type="file" accept="image/*" multiple className="sr-only"
            onChange={(e) => { add("image", [...(e.target.files ?? [])]); e.target.value = ""; }} />
        </label>
        <button type="button" onClick={recording ? () => recorder.current?.stop() : record}
          className={recording ? "btn bg-red-700 text-white" : "btn-ghost"}>
          {recording ? <><Square aria-hidden className="size-4" />Stop recording</> : <><Mic aria-hidden className="size-4" />Record recitation</>}
        </button>
        <label className={picker}>
          <Music aria-hidden className="size-4" />Audio file
          <input type="file" accept="audio/*" className="sr-only"
            onChange={(e) => { add("audio", [...(e.target.files ?? [])]); e.target.value = ""; }} />
        </label>
      </div>
      {recording && <p role="status" className="text-sm font-semibold text-red-700">Recording... tap Stop when you finish.</p>}
      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-xl bg-stone-50 p-2">
              {item.kind === "audio" ? (
                <audio controls src={item.url} className="min-w-0 flex-1" />
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt="" className="size-14 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 truncate text-sm">{item.file.name}</span>
                </>
              )}
              <button type="button" aria-label={`Remove ${item.file.name}`} onClick={() => setItems(items.filter((x) => x.id !== item.id))}
                className="grid size-11 cursor-pointer place-items-center text-stone-600"><X aria-hidden className="size-5" /></button>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
      {done && <p role="status" className="text-sm font-semibold text-brand-700">Submitted. May Allah bless your effort.</p>}
      <button disabled={busy || recording} className="btn-primary w-full">
        {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Send aria-hidden className="size-4" />}
        {busy ? "Uploading..." : "Submit work"}
      </button>
    </form>
  );
}
