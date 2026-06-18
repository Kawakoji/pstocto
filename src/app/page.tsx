import { HomeHero } from "@/components/home-hero";
import { MobileHome } from "@/components/mobile-home";
import { getCurrentUser } from "@/lib/auth";
import { getDueSummary, getWeeklyProgress } from "@/lib/learning";

export default async function HomePage() {
  const user = await getCurrentUser();
  const profileName = user?.name || user?.email?.split("@")[0] || null;

  const [due, weekly] = await Promise.all([
    getDueSummary(user?.id ?? null),
    user ? getWeeklyProgress(user.id) : Promise.resolve({ goal: 30, reviewsThisWeek: 0, percent: 0 }),
  ]);

  const props = {
    profileName,
    dueCount: due.dueCount,
    weeklyProgress: weekly.percent,
    weeklyGoal: weekly.goal,
  };

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <MobileHome {...props} />
      </div>
      {/* Desktop */}
      <div className="hidden lg:block">
        <HomeHero {...props} />
      </div>
    </>
  );
}
