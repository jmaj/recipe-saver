import { SignInForm } from "./sign-in-form";

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next } = await searchParams;
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-4 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl">Recipe Saver</h1>
        <p className="text-muted">Sign in to your recipe book.</p>
      </div>
      <SignInForm next={typeof next === "string" ? next : "/"} />
    </main>
  );
}
