import type { Metadata, Viewport } from "next";
import { SiteHeaderShell } from "@/components/site-header-shell";
import { MobileNav } from "@/components/mobile-nav";
import { VisualPreferencesApplier } from "@/components/visual-preferences-applier";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  title: "Octo Learn — Révision intelligente",
  description:
    "Fiches IA, flashcards OCTO Cards, import Pronote et répétition espacée pour le lycée.",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "Octo Learn" },
};

export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <VisualPreferencesApplier />
        <PwaRegister />
        <div className="hidden lg:block">
          <SiteHeaderShell />
        </div>
        <main className="pb-16 lg:pb-0">
          {children}
        </main>
        <MobileNav />
      </body>
    </html>
  );
}
