import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl rounded-3xl border border-slate-800 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/40">
        <div className="mb-10">
          <p className="text-sm uppercase tracking-[0.25em] text-sky-400">Instagram Content Intelligence</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">ICIP Dashboard</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Analytics and AI recommendations for Instagram content teams. Connect accounts, review performance, and discover strategy insights.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/dashboard" className="rounded-2xl bg-slate-800 p-6 transition hover:border-sky-400 hover:text-sky-300 border border-slate-700">
            <h2 className="text-xl font-semibold">Dashboard</h2>
            <p className="mt-2 text-sm text-slate-400">View account summaries, top posts, and engagement insights.</p>
          </Link>
          <Link href="/api/health" className="rounded-2xl bg-slate-800 p-6 transition hover:border-sky-400 hover:text-sky-300 border border-slate-700">
            <h2 className="text-xl font-semibold">API Health</h2>
            <p className="mt-2 text-sm text-slate-400">Verify the backend connection for development.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
