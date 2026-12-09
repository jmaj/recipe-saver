"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { CloseIcon } from "@/components/icons";

// Full screen on a phone; a centred 640px dialog over the book on a desktop.
// Escape or the close button goes back to the book.
export function DialogPanel({
  title,
  closeHref = "/",
  footer,
  children,
}: {
  title: string;
  closeHref?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") router.push(closeHref);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router, closeHref]);

  return (
    <div className="fixed inset-0 z-40 flex bg-canvas lg:items-center lg:justify-center lg:bg-ink/40 lg:p-8 lg:backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="flex h-full w-full flex-col bg-canvas lg:h-auto lg:max-h-[calc(100dvh-4rem)] lg:max-w-[640px] lg:rounded-xl lg:border lg:border-line lg:shadow-[0_24px_48px_rgb(15_23_42/0.18)]"
      >
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line pr-2 pl-4 lg:pl-6">
          <h1 id="dialog-title" className="truncate text-[17px] font-semibold tracking-[-0.01em]">
            {title}
          </h1>
          <Link
            href={closeHref}
            aria-label="Close"
            className="flex size-11 items-center justify-center rounded-lg text-text-2 hover:bg-subtle hover:text-ink"
          >
            <CloseIcon />
          </Link>
        </header>
        <div className="flex-1 overflow-y-auto px-4 py-5 lg:px-6">{children}</div>
        {footer ? (
          <footer className="shrink-0 border-t border-line bg-canvas px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:px-6 lg:pb-3">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}
