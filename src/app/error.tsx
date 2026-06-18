"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold text-[#ff7eb0]">Server error</h1>
      <p className="max-w-lg text-sm text-muted-foreground">
        {error.message || "An unexpected error occurred."}
      </p>
      {error.digest && (
        <p className="text-xs text-muted-foreground font-mono">Ref. {error.digest}</p>
      )}
      <div className="flex gap-2">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <Button type="button" variant="outline" asChild>
          <a href="/">Home</a>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-4">
        After an update, delete the <code className="text-primary">.next</code> folder and restart{" "}
        <code className="text-primary">npm run dev</code>. Also check that the SQLite database exists (
        <code className="text-primary">npx prisma db push</code>
        ).
      </p>
    </div>
  );
}
