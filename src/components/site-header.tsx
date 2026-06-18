"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Decks", href: "/decks" },
  { label: "Fiches", href: "/fiche" },
  { label: "Pronote", href: "/pronote" },
  { label: "Professeur", href: "/professeur" },
  { label: "Statistiques", href: "/statistics" },
  { label: "À propos", href: "/a-propos" },
];

type SiteHeaderProps = {
  profileName: string | null;
};

export function SiteHeader({ profileName }: SiteHeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <>
      <header
        className={cn(
          "fixed top-0 z-50 w-full border-b px-6 py-4 md:px-8",
          isHome
            ? "border-white/10 bg-black/25 backdrop-blur-md"
            : "border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6">
          <Link
            href="/"
            className="shrink-0 transition-transform duration-200 ease-out hover:scale-105"
            aria-label="Retour à l'accueil Octo Learn"
          >
            <img src="/logoocto.png" alt="Octo Learn" className="h-12 w-auto object-contain md:h-14" />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigation principale">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "nav-link text-base font-semibold md:text-lg",
                    isHome
                      ? active
                        ? "text-white"
                        : "text-white/85 hover:text-white"
                      : active
                        ? "text-foreground"
                        : "text-foreground/75 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Button
            asChild
            variant={isHome ? "heroSecondary" : "outline"}
            size="sm"
            className="shrink-0 rounded-full px-4"
          >
            <Link href={profileName ? "/profile" : "/login"}>{profileName || "Se connecter"}</Link>
          </Button>
        </div>
      </header>
      {!isHome && <div aria-hidden className="h-[73px] md:h-[81px]" />}
    </>
  );
}
