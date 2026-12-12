"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-extrabold">Something went wrong</h1>
        <p className="mb-5 mt-2 text-stone-600">Check your network and try again.</p>
        <button onClick={reset} className="btn-primary">Try again</button>
      </div>
    </main>
  );
}
