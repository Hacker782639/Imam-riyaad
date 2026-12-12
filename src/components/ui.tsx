import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Clock, CircleDashed, type LucideIcon } from "lucide-react";
import { percent } from "@/lib/format";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <Image src={light ? "/logo-white.png" : "/logo.png"} alt="" width={44} height={44} className="h-11 w-auto" />
      <span className="leading-tight">
        <span className={`block text-sm font-extrabold ${light ? "text-white" : "text-brand-600"}`}>IMAM RIYAAD</span>
        <span className={`block text-[11px] font-semibold ${light ? "text-white/80" : "text-ink"}`}>ISLAMIC FOUNDATION</span>
      </span>
    </Link>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-stone-600">{subtitle}</p>}
    </header>
  );
}

export function Stat({ label, value, icon: Icon }: { label: string; value: string | number; icon: LucideIcon }) {
  return (
    <div className="card flex flex-col gap-2 !p-4">
      <Icon aria-hidden className="size-5 text-gold-600" />
      <span className="text-2xl font-extrabold tabular-nums text-brand-900">{value}</span>
      <span className="text-xs font-semibold text-stone-600">{label}</span>
    </div>
  );
}

export function Status({ score, max, submitted = true }: { score: number | null; max: number; submitted?: boolean }) {
  if (!submitted)
    return <span className="badge bg-stone-100 text-stone-700"><CircleDashed aria-hidden className="size-3.5" />Not submitted</span>;
  if (score === null)
    return <span className="badge bg-amber-100 text-amber-900"><Clock aria-hidden className="size-3.5" />Awaiting mark</span>;
  return (
    <span className="badge bg-brand-100 text-brand-900">
      <CheckCircle2 aria-hidden className="size-3.5" />{score}/{max} ({percent(score, max)}%)
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border-2 border-dashed border-brand-700/20 p-8 text-center text-stone-600">{children}</p>;
}

export function Notice({ error, message }: { error?: string; message?: string }) {
  if (error) return <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>;
  if (message) return <p role="status" className="mb-4 rounded-xl bg-brand-100 p-3 text-sm font-semibold text-brand-900">{message}</p>;
  return null;
}
