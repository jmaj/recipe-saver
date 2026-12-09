import Link from "next/link";
import { StatusPage } from "@/components/status-page";
import { buttonPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <StatusPage
      title="This page isn't here"
      body="The recipe may have been deleted, or the link is wrong. Everything you've saved is still in your book."
    >
      <Link href="/" className={buttonPrimary}>
        Go to your book
      </Link>
    </StatusPage>
  );
}
