import type { Metadata } from "next";
import Link from "next/link";
import { BookIcon } from "@/components/icons";
import { CreateAccountForm } from "./create-account-form";

export const metadata: Metadata = { title: "Create an account · Recipe Saver" };

// Not redirected when signed in: creating the account signs you in, and the
// form still has to move your recipes before it leaves this page.
export default function CreateAccountPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-subtle px-4 py-12">
      <div className="flex w-full max-w-[400px] flex-col gap-6">
        <Link href="/" className="flex w-fit items-center gap-2.5 font-bold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-ink text-on-ink">
            <BookIcon className="size-[18px]" />
          </span>
          Recipe Saver
        </Link>
        <div className="flex flex-col gap-6 rounded-xl border border-line bg-canvas p-6 shadow-lift sm:p-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">Create an account</h1>
            <p className="text-text-2">to keep your recipes on any device.</p>
          </div>
          <CreateAccountForm />
        </div>
        <p className="text-center text-sm text-muted">
          Already have one?{" "}
          <Link href="/sign-in" className="inline-flex min-h-11 items-center font-semibold text-text-2 underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
