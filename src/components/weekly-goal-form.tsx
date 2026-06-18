"use client";

import { useState, useTransition } from "react";
import { updateWeeklyGoalAction } from "@/lib/actions/badge-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function WeeklyGoalForm({ initialGoal }: { initialGoal: number }) {
  const [goal, setGoal] = useState(initialGoal);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(() => updateWeeklyGoalAction(goal));
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="weeklyGoal">Objectif hebdomadaire (cartes)</Label>
        <Input
          id="weeklyGoal"
          type="number"
          min={5}
          max={200}
          value={goal}
          onChange={(e) => setGoal(Number(e.target.value))}
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "..." : "Enregistrer"}
      </Button>
    </form>
  );
}
