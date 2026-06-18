import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";

async function HeaderWithUser() {
  try {
    const user = await getCurrentUser();
    const profileName = user?.name || user?.email?.split("@")[0] || null;
    return <SiteHeader profileName={profileName} />;
  } catch {
    return <SiteHeader profileName={null} />;
  }
}

export function SiteHeaderShell() {
  return (
    <Suspense fallback={<SiteHeader profileName={null} />}>
      <HeaderWithUser />
    </Suspense>
  );
}
