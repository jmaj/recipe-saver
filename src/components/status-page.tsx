import { BookIcon } from "@/components/icons";

// A centred message with a way back, for "not found" and "something went wrong".
export function StatusPage({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-subtle px-4 py-16">
      <div className="flex w-full max-w-[420px] flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-ink text-on-ink">
          <BookIcon />
        </span>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-text-2">{body}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>
      </div>
    </main>
  );
}
