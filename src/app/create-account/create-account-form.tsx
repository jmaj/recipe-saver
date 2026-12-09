"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { AlertIcon } from "@/components/icons";
import { buttonPrimary, field, label } from "@/components/ui";
import { listGuestRecipes, removeGuestRecipes } from "@/lib/recipes/guest-store";
import { MOVE_BATCH } from "@/lib/recipes/move";
import { createAccount, moveGuestRecipes, type CreateAccountState } from "./actions";

const initialState: CreateAccountState = { error: null, email: "", created: false };

export function CreateAccountForm() {
  const [state, formAction, pending] = useActionState(createAccount, initialState);
  const [moveError, setMoveError] = useState<string | null>(null);
  const router = useRouter();
  const started = useRef(false);

  // Once the account exists, move this device's guest recipes into it.
  useEffect(() => {
    if (!state.created || started.current) return;
    started.current = true;
    void moveAll().then(
      (moved) => router.push(moved > 0 ? `/?moved=${moved}` : "/?welcome=1"),
      () => setMoveError("Your account is ready, but your recipes couldn't be moved yet. They're still on this device."),
    );
  }, [state.created, router]);

  async function retry() {
    setMoveError(null);
    try {
      const moved = await moveAll();
      router.push(`/?moved=${moved}`);
    } catch {
      setMoveError("Your recipes still couldn't be moved. They're safe on this device; try again later.");
    }
  }

  if (state.created) {
    return moveError ? (
      <div className="flex flex-col gap-4">
        <p role="alert" className="flex gap-2 rounded-lg border border-warn-line bg-warn-soft px-3 py-2.5 text-sm text-warn">
          <AlertIcon className="mt-0.5 size-4 shrink-0" /> {moveError}
        </p>
        <button type="button" onClick={retry} className={`${buttonPrimary} w-full`}>
          Try moving them again
        </button>
      </div>
    ) : (
      <p role="status" className="text-text-2">Setting up your book…</p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5">
        <span className={label}>Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          key={state.email}
          defaultValue={state.email}
          required
          className={`${field} h-11`}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={label}>Password</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} required className={`${field} h-11`} />
        <span className="text-sm text-muted">At least 8 characters. There&apos;s no password reset, so keep it somewhere safe.</span>
      </label>
      {state.error ? (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm text-danger">
          <AlertIcon className="size-4 shrink-0" /> {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={`${buttonPrimary} mt-1 w-full`}>
        {pending ? "Creating your account…" : "Create account"}
      </button>
      <p className="text-sm text-muted">
        Recipes already saved on this device move into your account.{" "}
        <Link href="/what-we-store" className="text-text-2 underline underline-offset-4">
          What we store
        </Link>
      </p>
    </form>
  );
}

// Sends the guest book in batches; each batch leaves this device only once
// it's safely in the account, so a failure halfway loses nothing.
async function moveAll(): Promise<number> {
  let moved = 0;
  const recipes = listGuestRecipes();
  for (let i = 0; i < recipes.length; i += MOVE_BATCH) {
    const { movedIds } = await moveGuestRecipes(recipes.slice(i, i + MOVE_BATCH));
    removeGuestRecipes(movedIds);
    moved += movedIds.length;
  }
  return moved;
}
