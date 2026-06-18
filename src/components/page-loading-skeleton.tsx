function Pulse({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-white/10 ${className ?? ""}`} />;
}

export function PageLoadingSkeleton({ title = true }: { title?: boolean }) {
  return (
    <main className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-6xl space-y-8">
        {title && (
          <header className="space-y-3">
            <Pulse className="h-4 w-16" />
            <Pulse className="h-10 w-64" />
            <Pulse className="h-5 w-96 max-w-full" />
          </header>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Pulse className="h-40" />
          <Pulse className="h-40" />
          <Pulse className="h-40" />
        </div>
      </div>
    </main>
  );
}

export function FicheLoadingSkeleton() {
  return (
    <main className="relative min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="relative mx-auto max-w-6xl space-y-8">
        <div className="animate-pulse rounded-3xl border border-foreground/10 bg-white/[0.03] p-8">
          <div className="h-4 w-16 rounded bg-white/10" />
          <div className="mt-6 h-16 w-3/4 max-w-xl rounded bg-white/10" />
          <div className="mt-4 h-5 w-full max-w-2xl rounded bg-white/10" />
        </div>
        <div className="animate-pulse rounded-3xl border border-foreground/10 bg-white/[0.03] p-8">
          <div className="h-40 rounded-xl bg-white/10" />
        </div>
        <div className="space-y-6">
          <div className="h-8 w-40 rounded bg-white/10" />
          <div className="overflow-hidden rounded-[2rem] border border-foreground/10 bg-white/[0.03]">
            <div className="h-32 border-b border-foreground/10 bg-white/[0.04]" />
            <div className="h-72 bg-white/[0.02]" />
          </div>
        </div>
      </div>
    </main>
  );
}
