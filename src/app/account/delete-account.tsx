"use client";

import { useState, useTransition } from "react";
import { AlertIcon } from "@/components/icons";
import { buttonSecondary } from "@/components/ui";
import { deleteAccount } from "./actions";

export function DeleteAccount({ recipeCount }: { recipeCount: number }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const recipes = `${recipeCount} ${recipeCount === 1 ? "recipe" : "recipes"}`;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-danger/40 p-5">
      <h2 className="font-semibold">Delete my account</h2>
      <p className="text-sm text-text-2">
        Removes your email address and all {recipes} in your book. This can&apos;t be undone.
      </p>
      {error ? (
        <p role="alert" className="flex items-center gap-2 text-sm text-danger">
          <AlertIcon className="size-4 shrink-0" /> {error}
        </p>
      ) : null}
      {confirming ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="w-full text-sm font-semibold">Delete your account and {recipes} for good?</p>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await deleteAccount();
                if (result?.error) setError(result.error);
              })
            }
            className="inline-flex h-11 items-center rounded-lg bg-danger px-4 text-[15px] font-semibold text-on-ink hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "Deleting…" : "Yes, delete everything"}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className={buttonSecondary}>
            Keep my account
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex h-11 w-fit items-center rounded-lg border border-danger/40 px-4 text-[15px] font-semibold text-danger hover:bg-danger/5"
        >
          Delete my account
        </button>
      )}
    </section>
  );
}
