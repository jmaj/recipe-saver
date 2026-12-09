import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/sign-in/actions";
import { BackIcon, SignOutIcon } from "@/components/icons";
import { AppShell } from "@/components/shell/app-shell";
import { buttonSecondary } from "@/components/ui";
import { getSessionUser } from "@/lib/auth";
import { getBookCounts } from "@/lib/recipes/data";
import { DeleteAccount } from "./delete-account";

export const metadata: Metadata = { title: "Your account · Recipe Saver" };

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/account");
  const counts = (await getBookCounts()).counts;

  return (
    <AppShell counts={counts}>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 pt-3 pb-16 lg:px-8 lg:pt-10">
        <Link href="/" className="-ml-2 flex h-11 w-fit items-center gap-1 rounded-lg px-2 font-medium text-text-2 hover:text-ink">
          <BackIcon /> Your book
        </Link>
        <header className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold">Your account</h1>
          <p className="text-text-2">{user.email}</p>
        </header>
        <form action={signOut}>
          <button type="submit" className={buttonSecondary}>
            <SignOutIcon className="size-[18px]" /> Sign out
          </button>
        </form>
        <DeleteAccount recipeCount={counts.total} />
        <Link href="/what-we-store" className="inline-flex min-h-11 w-fit items-center text-sm text-muted underline-offset-4 hover:underline">
          What we store
        </Link>
      </main>
    </AppShell>
  );
}
