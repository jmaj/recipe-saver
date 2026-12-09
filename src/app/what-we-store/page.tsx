import type { Metadata } from "next";
import Link from "next/link";
import { BackIcon } from "@/components/icons";

export const metadata: Metadata = { title: "What we store · Recipe Saver" };

// Story 13. The wording is the founder's to approve: keep it matching what the
// app really does, and update it whenever that changes.
export default function WhatWeStorePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 pt-3 pb-16 lg:pt-10">
      <Link href="/" className="-ml-2 flex h-11 w-fit items-center gap-1 rounded-lg px-2 font-medium text-text-2 hover:text-ink">
        <BackIcon /> Your book
      </Link>

      <header className="flex flex-col gap-2">
        <h1 className="text-[32px] font-bold">What we store</h1>
        <p className="text-text-2">
          Recipe Saver is a demo project. It keeps as little as it can, and shows no ads. Please don&apos;t save anything
          private in it.
        </p>
      </header>

      <Section title="Without an account">
        <p>
          Your recipes are saved in this browser, on this device. They aren&apos;t sent to us. If you clear your
          browser&apos;s data, or open Recipe Saver in another browser or on another device, you won&apos;t see them.
        </p>
      </Section>

      <Section title="With an account">
        <p>
          We store your email address, your password and your recipes with Supabase, the database service this app
          uses. Your password is stored scrambled, so it can&apos;t be read back, not even by us.
        </p>
        <p>
          You stay signed in with a cookie. A second cookie notes when you last used the app, so you&apos;re signed out
          after 30 days away.
        </p>
        <p>You can delete your account from the menu. That removes your email address and every recipe in it.</p>
      </Section>

      <Section title="When you save a recipe">
        <p>
          The link you paste or share goes to our server, which opens the recipe page and reads it. The recipe site
          sees our server, not you. We don&apos;t keep the link or the page unless you save the recipe.
        </p>
        <p>
          Photos on your cards load straight from the recipe site, so that site can see your browser loading them, the
          way it would if you visited.
        </p>
      </Section>

      <Section title="Fair use">
        <p>
          To stop anyone overusing the recipe reader, each visitor can read 30 pages an hour. To count them, we keep a
          scrambled code made from your internet address, never the address itself, and we delete it after an hour.
        </p>
      </Section>

      <Section title="Not used">
        <p>No ads, no analytics, no tracking cookies, and nothing is sold or shared.</p>
      </Section>

      <p className="text-sm text-muted">
        Recipe Saver is hosted by Vercel. Like any web host, it handles each visit to the site.
      </p>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="flex flex-col gap-3 text-[16px] leading-[1.65] text-text-2">{children}</div>
    </section>
  );
}
