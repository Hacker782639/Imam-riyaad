"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, GraduationCap, Inbox, LogOut, Users, Settings, ShieldCheck, Bell } from "lucide-react";
import { logout } from "@/app/actions";
import { Logo } from "./ui";
import type { Role } from "@/lib/auth";

const links = {
  student: [
    { href: "/student", label: "Assignments", icon: BookOpen },
    { href: "/student/courses", label: "My courses", icon: GraduationCap },
    { href: "/student/results", label: "My results", icon: GraduationCap },
    { href: "/student/notifications", label: "Notifications", icon: Bell },
    { href: "/student/profile", label: "My profile", icon: Settings },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: ShieldCheck },
    { href: "/admin/students", label: "Students & staff", icon: Users },
    { href: "/admin/academics", label: "Classes & courses", icon: BookOpen },
    { href: "/admin/terms", label: "Academic terms", icon: GraduationCap },
    { href: "/admin/audit", label: "Audit log", icon: Inbox },
  ],
  teacher: [
    { href: "/teacher", label: "Submissions", icon: Inbox },
    { href: "/teacher/assignments", label: "Assignments", icon: BookOpen },
    { href: "/teacher/students", label: "Students", icon: Users },
  ],
};

export function Shell({ role, name, children }: { role: Role; name: string; children: React.ReactNode }) {
  const path = usePathname();
  const items = links[role];
  const active = (href: string) =>
    href === `/${role}`
      ? path === href || (role === "student" ? path.startsWith("/student/assignments") : role === "teacher" ? path.startsWith("/teacher/submissions") : false)
      : path.startsWith(href);

  return (
    <div className="min-h-dvh pb-24 md:pb-0 md:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-brand-900 p-5 md:flex">
        <Logo light />
        <nav aria-label="Main" className="mt-10 flex flex-col gap-1">
          {items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-semibold ${active(href) ? "bg-gold-400 text-ink" : "text-white/85 hover:bg-white/10"}`}>
              <Icon aria-hidden className="size-5" />{label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/15 pt-4">
          <p className="truncate text-sm font-bold text-white">{name}</p>
          <p className="text-xs capitalize text-white/70">{role}</p>
          <form action={logout}>
            <button className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-gold-300">
              <LogOut aria-hidden className="size-4" />Log out
            </button>
          </form>
        </div>
      </aside>

      <header className="flex items-center justify-between bg-brand-900 px-4 py-3 md:hidden">
        <Logo light />
        <form action={logout}>
          <button aria-label="Log out" className="grid size-11 cursor-pointer place-items-center rounded-xl text-gold-300">
            <LogOut aria-hidden className="size-5" />
          </button>
        </form>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-10">{children}</main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex items-stretch border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {items.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0 py-2 text-[10px] font-semibold leading-tight ${active(href) ? "text-brand-700" : "text-stone-500"}`}>
            <span className={`grid size-9 shrink-0 place-items-center rounded-full ${active(href) ? "bg-brand-100" : ""}`}><Icon aria-hidden className="size-5" /></span>
            <span className="block w-full break-words px-0.5 text-center">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
