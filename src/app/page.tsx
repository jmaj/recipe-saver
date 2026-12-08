import { getCurrentUser } from "@/lib/auth";
import { signOut } from "./sign-in/actions";

export default async function BookPage() {
  const user = await getCurrentUser();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">Recipe book</h1>
          <p className="text-sm text-muted">Signed in as {user.email}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="h-11 px-2 text-sm text-muted underline">
            Sign out
          </button>
        </form>
      </header>
      <p className="rounded-2xl border border-line bg-surface p-6 text-center text-muted">
        Your book is empty.
      </p>
    </main>
  );
}
