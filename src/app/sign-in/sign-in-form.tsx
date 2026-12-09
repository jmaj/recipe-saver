"use client";

import { useActionState } from "react";
import { AlertIcon } from "@/components/icons";
import { buttonPrimary, field, label } from "@/components/ui";
import { signIn, type SignInState } from "./actions";

const initialState: SignInState = { error: null, email: "" };

export function SignInForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />
      <label className="flex flex-col gap-1.5">
        <span className={label}>Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          // React resets the form after each attempt; keep what was typed.
          key={state.email}
          defaultValue={state.email}
          required
          className={`${field} h-11`}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={label}>Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={`${field} h-11`}
        />
      </label>
      {state.error ? (
        <p role="alert" className="flex items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm text-danger">
          <AlertIcon className="size-4" /> {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className={`${buttonPrimary} mt-1 w-full`}
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
