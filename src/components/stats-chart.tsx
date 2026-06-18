"use client";

export function StatsChart({
  data,
}: {
  data: { date: string; count: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="flex h-40 items-end gap-2">
      {data.map((point) => (
        <div key={point.date} className="flex flex-1 flex-col items-center gap-2">
          <div
            className="w-full rounded-sm bg-primary/80"
            style={{ height: `${(point.count / max) * 100}%`, minHeight: point.count > 0 ? 8 : 2 }}
            title={`${point.count} révisions`}
          />
          <span className="text-[10px] text-muted-foreground">
            {point.date.slice(8)}
          </span>
        </div>
      ))}
    </div>
  );
}
