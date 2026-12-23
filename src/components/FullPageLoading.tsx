interface FullPageLoadingProps {
  label?: string;
}

export function FullPageLoading({
  label = 'Loading...',
}: FullPageLoadingProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div role="status" aria-live="polite" className="text-center">
        <div
          className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm text-slate-600">{label}</p>
      </div>
    </main>
  );
}
