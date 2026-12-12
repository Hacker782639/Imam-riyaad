import Image from "next/image";
import Link from "next/link";
import { BookOpen, CalendarHeart, Eye, HandHeart, Megaphone, MessageSquareText, Mic, Target, Users } from "lucide-react";
import { Logo } from "@/components/ui";

const focus = [
  { icon: BookOpen, title: "Islamic Education and Propagation" },
  { icon: HandHeart, title: "Humanitarian Services and Sadaqah" },
  { icon: Users, title: "Community Outreach" },
  { icon: CalendarHeart, title: "Islamic Programmes and Engagement" },
];

const academy = [
  { icon: BookOpen, title: "Get assignments", body: "Every student has a personal account with all tasks in one place." },
  { icon: Mic, title: "Submit your way", body: "Type an answer, snap your written work or record your recitation." },
  { icon: MessageSquareText, title: "See feedback", body: "Check marks, corrections and your full submission history." },
];

export default function Home() {
  return (
    <>
      <div className="bg-linear-to-b from-brand-900 to-brand-600 text-white">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <Logo light />
          <Link href="/login" className="btn-gold">Log in</Link>
        </header>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-24 pt-10 md:grid-cols-[1.4fr_1fr] md:pt-16">
          <div>
            <p className="font-bold tracking-wide text-gold-400">Knowledge · Compassion · Service</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">Imam Riyaad Islamic Foundation</h1>
            <p className="mt-5 max-w-xl text-lg text-white/90">
              An Islamic and humanitarian initiative committed to promoting authentic Islamic knowledge, supporting those in need and creating meaningful impact within the Muslim community.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-gold">Join the Qur&apos;an Academy</Link>
              <a href="#about" className="btn border border-white/40 text-white hover:bg-white/10">About IRIF</a>
            </div>
          </div>
          <Image src="/logo-white.png" alt="IRIF emblem" width={360} height={360} priority className="mx-auto hidden h-auto w-72 md:block" />
        </section>
        <svg aria-hidden viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-14 w-full">
          <path fill="#fff" d="M0 20C240 70 480 70 720 35s480-30 720 15v40H0Z" />
          <path fill="#fafbf7" d="M0 45C240 95 480 90 720 58s480-28 720 12v20H0Z" />
        </svg>
      </div>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-extrabold text-brand-900">The Qur&apos;an Academy</h2>
          <p className="mt-2 text-stone-600">Learning and assessment for students and teachers, wherever they are.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {academy.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card">
                <span className="grid size-12 place-items-center rounded-xl bg-brand-100 text-brand-700"><Icon aria-hidden /></span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-stone-600">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="bg-gold-400">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-16 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-7">
              <Eye aria-hidden className="size-8 text-accent" />
              <h2 className="mt-3 text-2xl font-extrabold">Our Vision</h2>
              <p className="mt-2">To build a community strengthened by Islamic knowledge, compassion, unity and selfless service.</p>
            </div>
            <div className="rounded-2xl bg-ink p-7 text-white">
              <Target aria-hidden className="size-8 text-gold-400" />
              <h2 className="mt-3 text-2xl font-extrabold">Our Mission</h2>
              <p className="mt-2">To promote Islamic teachings, provide humanitarian support and encourage meaningful community engagement in accordance with the Qur&apos;an and Sunnah.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-extrabold text-brand-900">Our Areas of Focus</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {focus.map(({ icon: Icon, title }) => (
              <li key={title} className="card border-t-4 !border-t-accent">
                <Icon aria-hidden className="size-7 text-brand-700" />
                <p className="mt-3 font-bold">{title}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="bg-ink px-4 py-12 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:justify-between">
          <p className="text-xl font-extrabold uppercase leading-relaxed">Our foundation.<br />Our responsibility.<br />Our collective impact.</p>
          <div>
            <p className="flex items-center gap-2 font-bold text-gold-400"><Megaphone aria-hidden className="size-5" />Follow us: Imam Riyaad</p>
            <p className="mt-2 text-white/80">TikTok · Facebook · YouTube · Instagram</p>
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-6xl border-t border-white/15 pt-5 font-semibold text-gold-300">Serving the Ummah, one initiative at a time.</p>
      </footer>
    </>
  );
}
