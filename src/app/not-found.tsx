import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-4">
      <div className="text-6xl">🔍</div>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">
        The page you are looking for does not exist.
      </p>
      <Button asChild>
        <Link href="/">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to dashboard
        </Link>
      </Button>
    </div>
  );
}
