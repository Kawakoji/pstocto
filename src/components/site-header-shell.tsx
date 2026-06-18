import { getCurrentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";

export async function SiteHeaderShell() {
  const user = await getCurrentUser();
  const profileName = user?.name || user?.email?.split("@")[0] || null;
  return <SiteHeader profileName={profileName} />;
}
