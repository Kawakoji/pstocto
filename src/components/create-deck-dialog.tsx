"use client";

import { useState } from "react";
import { createDeck } from "@/lib/actions/deck-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";

export function CreateDeckDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      await createDeck(formData);
      setOpen(false);
    } catch {
      alert("Error while creating the deck");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-1" />
          Nouveau deck
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Créer un deck</DialogTitle>
            <DialogDescription>
              Organise tes cartes par matière et chapitre.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nom du deck</Label>
              <Input id="name" name="name" placeholder="Ex : Vocabulaire SVT" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe what this deck contains..."
                rows={3}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="subject">Matière</Label>
                <Input id="subject" name="subject" placeholder="SVT" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="level">Niveau</Label>
                <Input id="level" name="level" placeholder="Seconde" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="chapter">Chapitre</Label>
                <Input id="chapter" name="chapter" placeholder="Ch. 3" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Création..." : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
