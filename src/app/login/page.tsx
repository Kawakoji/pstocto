import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { logoutAction } from "@/lib/actions/auth-actions";

export default async function LoginPage() {
  const user = await getCurrentUser();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-10 text-foreground">
      <div className="grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[1fr_420px]">
        <section>
          <h1 className="font-general-sans text-4xl font-semibold tracking-tight md:text-5xl">
            Connecte-toi à Octo Learn
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
            Retrouve tes decks, suis tes statistiques et continue tes revisions depuis ton compte.
          </p>
        </section>

        {user ? (
          <Card>
            <CardHeader>
              <CardTitle>Tu es connecté</CardTitle>
              <CardDescription>
                Connecté avec {user.email}. Tu peux accéder à tes decks ou te déconnecter.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button asChild>
                <Link href="/decks">Aller à mes decks</Link>
              </Button>
              <form action={logoutAction}>
                <Button type="submit" variant="outline" className="w-full">
                  Se déconnecter
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <AuthForm />
        )}
      </div>
    </main>
  );
}
