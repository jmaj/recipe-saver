import { GuestBook } from "@/app/guest-pages";
import { AppShell } from "@/components/shell/app-shell";
import { getSessionUser } from "@/lib/auth";
import { countCategories } from "@/lib/recipes/book";
import { listRecipes } from "@/lib/recipes/data";
import { isCategory } from "@/lib/recipes/types";
import { BookView, type Flash } from "./book-view";

// The one-line message after an action, carried in the address.
function readFlash(params: Record<string, string | string[] | undefined>): Flash {
  if (typeof params.saved === "string" && isCategory(params.saved)) return { kind: "saved", category: params.saved };
  if (params.deleted === "1") return { kind: "deleted" };
  const moved = Number(params.moved);
  if (typeof params.moved === "string" && Number.isInteger(moved) && moved > 0) return { kind: "moved", count: moved };
  if (params.welcome === "1") return { kind: "welcome" };
  if (params["account-deleted"] === "1") return { kind: "account-deleted" };
  return null;
}

export default async function BookPage({ searchParams }: PageProps<"/">) {
  const [user, params] = await Promise.all([getSessionUser(), searchParams]);
  const active = typeof params.category === "string" && isCategory(params.category) ? params.category : null;
  const flash = readFlash(params);
  if (!user) return <GuestBook active={active} flash={flash} />;

  const recipes = await listRecipes();
  const counts = countCategories(recipes.map((r) => r.category));

  return (
    <AppShell counts={counts} active={active}>
      <BookView recipes={recipes} counts={counts} active={active} flash={flash} />
    </AppShell>
  );
}
