import { Logo, Notice } from "./ui";

export function AuthCard({ title, subtitle, error, message, children }: {
  title: string; subtitle: string; error?: string; message?: string; children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-linear-to-b from-brand-900 to-brand-600 p-12 text-white lg:flex">
        <Logo light />
        <div>
          <p className="text-4xl font-extrabold leading-tight">Learn the Qur&apos;an,<br /><span className="text-gold-400">wherever you are.</span></p>
          <p className="mt-4 max-w-sm text-white/85">Receive assignments, submit your work and read your teacher&apos;s corrections in one place.</p>
        </div>
        <p className="font-semibold text-gold-300">Knowledge · Compassion · Service</p>
      </aside>
      <main className="flex flex-col items-center justify-center px-4 py-10">
        <div className="mb-8 lg:hidden"><Logo /></div>
        <div className="card w-full max-w-md !p-7">
          <h1 className="text-2xl font-extrabold text-brand-900">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-stone-600">{subtitle}</p>
          <Notice error={error} message={message} />
          {children}
        </div>
      </main>
    </div>
  );
}
