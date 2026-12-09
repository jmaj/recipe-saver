"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { moveGuestRecipes } from "@/app/create-account/actions";
import { listGuestRecipes, removeGuestRecipes } from "@/lib/recipes/guest-store";
import { MOVE_BATCH } from "@/lib/recipes/move";
import { useGuestBook } from "./recipe-actions";
import { buttonSecondary } from "./ui";

// Sends the guest book in batches; each batch leaves this device only once
// it's safely in the account, so a failure halfway loses nothing.
export async function moveAllGuestRecipes(): Promise<number> {
  let moved = 0;
  const recipes = listGuestRecipes();
  for (let i = 0; i < recipes.length; i += MOVE_BATCH) {
    const { movedIds } = await moveGuestRecipes(recipes.slice(i, i + MOVE_BATCH));
    removeGuestRecipes(movedIds);
    moved += movedIds.length;
  }
  return moved;
}

// For a signed-in book: recipes still on this device, say because a move was
// interrupted or someone saved as a guest before signing in.
export function LeftoverGuestRecipes() {
  const left = useGuestBook()?.length ?? 0;
  const [state, setState] = useState<"idle" | "moving" | "failed">("idle");
  const router = useRouter();
  if (left === 0) return null;

  async function move() {
    setState("moving");
    try {
      const moved = await moveAllGuestRecipes();
      setState("idle");
      router.push(`/?moved=${moved}`);
      router.refresh();
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-subtle px-3.5 py-2.5 text-sm">
      <p>
        {state === "failed"
          ? "Those recipes couldn't be moved. They're still on this device; try again later."
          : `${left} ${left === 1 ? "recipe is" : "recipes are"} saved on this device but not in your account.`}
      </p>
      <button type="button" onClick={move} disabled={state === "moving"} className={`${buttonSecondary} h-9`}>
        {state === "moving" ? "Moving…" : "Move to my account"}
      </button>
    </div>
  );
}
