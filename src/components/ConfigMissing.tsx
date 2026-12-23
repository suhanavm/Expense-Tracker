export function ConfigMissing() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">
          Supabase is not configured
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Copy <code className="rounded bg-slate-100 px-1">.env.example</code> to{' '}
          <code className="rounded bg-slate-100 px-1">.env</code> and set{' '}
          <code className="rounded bg-slate-100 px-1">VITE_SUPABASE_URL</code>{' '}
          and{' '}
          <code className="rounded bg-slate-100 px-1">
            VITE_SUPABASE_ANON_KEY
          </code>
          , then restart the dev server.
        </p>
      </section>
    </main>
  );
}
