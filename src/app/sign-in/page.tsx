import Link from "next/link";
import { BookIcon } from "@/components/icons";
import { SignInForm } from "./sign-in-form";

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next, away } = await searchParams;
  return (
    <main className="flex flex-1 items-center justify-center bg-subtle px-4 py-12">
      <div className="flex w-full max-w-[400px] flex-col gap-6">
        <div className="flex items-center gap-2.5 font-bold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-ink text-on-ink">
            <BookIcon className="size-[18px]" />
          </span>
          Recipe Saver
        </div>
        <div className="flex flex-col gap-6 rounded-xl border border-line bg-canvas p-6 shadow-lift sm:p-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold">Sign in</h1>
            <p className="text-text-2">to your recipe book.</p>
          </div>
          {away ? (
            <p role="status" className="rounded-lg border border-line bg-subtle px-3.5 py-3 text-sm text-text-2">
              You were signed out after 30 days away. Your recipes are all still here.
            </p>
          ) : null}
          <SignInForm next={typeof next === "string" ? next : "/"} />
        </div>
        <p className="text-center text-sm text-muted">
          New here?{" "}
          <Link href="/create-account" className="inline-flex min-h-11 items-center font-semibold text-text-2 underline-offset-4 hover:underline">
            Create an account
          </Link>{" "}
          or{" "}
          <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-text-2 underline-offset-4 hover:underline">
            use it without one
          </Link>
          .
        </p>
        <Link href="/what-we-store" className="mx-auto inline-flex min-h-11 items-center text-sm text-muted underline-offset-4 hover:underline">
          What we store
        </Link>
      </div>
    </main>
  );
}
