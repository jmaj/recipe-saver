"use client";

import Link from "next/link";
import { signOut } from "@/app/sign-in/actions";
import { BookIcon, PlusIcon, SignOutIcon } from "@/components/icons";
import { useRecipeActions } from "@/components/recipe-actions";
import { buttonPrimary } from "@/components/ui";
import type { CategoryCounts } from "@/lib/recipes/book";
import { CATEGORIES, type Category } from "@/lib/recipes/types";

// Desktop gets a sidebar with the book's categories; phones get the main area only,
// and each page brings its own phone header.
export function AppShell({
  counts,
  active,
  children,
}: {
  counts: CategoryCounts;
  /** The category being shown in the book: null for all, undefined when not on the book. */
  active?: Category | null;
  children: React.ReactNode;
}) {
  const { guest } = useRecipeActions();
  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-subtle lg:flex">
        <Link href="/" className="flex h-16 items-center gap-2.5 px-5 font-bold tracking-tight">
          <span className="flex size-8 items-center justify-center rounded-lg bg-ink text-on-ink">
            <BookIcon className="size-[18px]" />
          </span>
          Recipe Saver
        </Link>
        <div className="px-4 pb-4">
          <Link href="/save" className={`${buttonPrimary} w-full`}>
            <PlusIcon className="size-[18px]" /> Save a recipe
          </Link>
        </div>
        <nav aria-label="Categories" className="flex-1 overflow-y-auto px-3 pb-4">
          <p className="px-2 pt-2 pb-1.5 text-xs font-semibold tracking-[0.08em] text-muted uppercase">Your book</p>
          <ul className="flex flex-col gap-0.5">
            <SidebarLink href="/" label="All recipes" count={counts.total} selected={active === null} />
            {CATEGORIES.map((c) => (
              <SidebarLink
                key={c}
                href={`/?category=${c}`}
                label={c}
                count={counts.byCategory[c]}
                selected={active === c}
              />
            ))}
          </ul>
        </nav>
        <Link href="/what-we-store" className="mx-3 mb-2 flex h-9 items-center rounded-lg px-2 text-sm text-muted hover:bg-canvas hover:text-ink">
          What we store
        </Link>
        {guest ? (
          <div className="flex flex-col gap-1 border-t border-line p-3">
            <p className="px-2 pb-1 text-xs text-muted">Saved on this device only.</p>
            <Link
              href="/create-account"
              className="flex h-10 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-semibold text-ink hover:bg-canvas"
            >
              <PlusIcon className="size-[18px]" /> Create an account
            </Link>
            <Link
              href="/sign-in"
              className="flex h-10 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-text-2 hover:bg-canvas hover:text-ink"
            >
              <SignOutIcon className="size-[18px] rotate-180" /> Sign in
            </Link>
          </div>
        ) : (
          <form action={signOut} className="flex flex-col gap-1 border-t border-line p-3">
            <Link
              href="/account"
              className="flex h-10 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-text-2 hover:bg-canvas hover:text-ink"
            >
              <BookIcon className="size-[18px]" /> Your account
            </Link>
            <button
              type="submit"
              className="flex h-10 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-text-2 hover:bg-canvas hover:text-ink"
            >
              <SignOutIcon className="size-[18px]" /> Sign out
            </button>
          </form>
        )}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

function SidebarLink({ href, label, count, selected }: { href: string; label: string; count: number; selected: boolean }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={selected ? "page" : undefined}
        className={`flex h-9 items-center justify-between rounded-lg px-2 text-sm transition-colors ${
          selected ? "bg-canvas font-semibold text-ink shadow-[0_0_0_1px_var(--line)]" : "text-text-2 hover:bg-canvas hover:text-ink"
        } ${count === 0 && !selected ? "text-muted" : ""}`}
      >
        {label}
        <span className="tabular text-xs text-muted">{count}</span>
      </Link>
    </li>
  );
}
