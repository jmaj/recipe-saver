"use client"; // Error pages must run in the browser.

import Link from "next/link";
import { useEffect } from "react";
import { StatusPage } from "@/components/status-page";
import { buttonPrimary, buttonSecondary } from "@/components/ui";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      title="Something went wrong"
      body="Recipe Saver couldn't load this page. Your recipes are safe. Try again, or go back to your book."
    >
      <button type="button" onClick={() => retry()} className={buttonPrimary}>
        Try again
      </button>
      <Link href="/" className={buttonSecondary}>
        Go to your book
      </Link>
    </StatusPage>
  );
}
