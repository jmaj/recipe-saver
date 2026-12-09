import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertIcon, BackIcon, EditIcon, ExternalIcon, PotIcon } from "@/components/icons";
import { AppShell } from "@/components/shell/app-shell";
import { buttonPrimary, buttonSecondary, sectionTitle } from "@/components/ui";
import { getCategoryCounts, getRecipe } from "@/lib/recipes/data";
import { hostOf } from "@/lib/recipes/host";
import { countItems, type Section } from "@/lib/recipes/types";

export default async function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  const { id } = await params;
  const [recipe, counts] = await Promise.all([getRecipe(id), getCategoryCounts()]);
  if (!recipe) notFound();

  const host = hostOf(recipe.sourceUrl);
  const ingredientCount = countItems(recipe.ingredients);
  const stepCount = countItems(recipe.steps);
  const canCook = ingredientCount > 0 || stepCount > 0;
  const title = recipe.title ?? host;

  return (
    <AppShell counts={counts}>
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-6 px-4 pt-3 pb-28 lg:px-8 lg:pt-6 lg:pb-12">
        {/* Phone top bar */}
        <nav className="flex items-center justify-between lg:hidden">
          <Link href={`/?category=${recipe.category}`} className="-ml-2 flex h-11 items-center gap-1 rounded-lg px-2 font-medium text-text-2 hover:text-ink">
            <BackIcon /> Your book
          </Link>
          <Link href={`/recipes/${recipe.id}/edit`} className="flex h-11 items-center gap-1.5 rounded-lg px-3 font-semibold hover:bg-subtle">
            <EditIcon className="size-[18px]" /> Edit
          </Link>
        </nav>

        {/* Desktop header */}
        <header className="hidden flex-col gap-4 lg:flex">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
            <Link href="/" className="hover:text-ink">Your book</Link>
            <span aria-hidden>/</span>
            <Link href={`/?category=${recipe.category}`} className="hover:text-ink">{recipe.category}</Link>
          </nav>
          <div className="flex items-start justify-between gap-6">
            <div className="flex flex-col gap-3">
              <h1 className="text-[32px] font-bold">{title}</h1>
              <Meta category={recipe.category} tags={recipe.tags} ingredientCount={ingredientCount} stepCount={stepCount} />
            </div>
            <div className="flex shrink-0 gap-2">
              <Link href={`/recipes/${recipe.id}/edit`} className={buttonSecondary}>
                <EditIcon className="size-[18px]" /> Edit
              </Link>
              {canCook ? (
                <Link href={`/recipes/${recipe.id}/cook`} className={buttonPrimary}>
                  <PotIcon className="size-[18px]" /> Start cooking
                </Link>
              ) : null}
            </div>
          </div>
        </header>

        {recipe.incomplete ? (
          <div className="flex flex-col gap-3 rounded-xl border border-warn-line bg-warn-soft p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex gap-2.5 text-sm text-warn">
              <AlertIcon className="mt-0.5 size-4" />
              <span>
                <strong>Missing {missingText(ingredientCount, stepCount, !!recipe.title)}.</strong> Add{" "}
                {ingredientCount + stepCount === 0 ? "them" : "it"} from the original page whenever you&apos;re ready.
              </span>
            </p>
            <Link href={`/recipes/${recipe.id}/edit`} className={`${buttonSecondary} h-10 shrink-0 bg-canvas`}>
              Add them now
            </Link>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] lg:gap-10">
          {/* Left: photo and ingredients (sticky on desktop) */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
            {recipe.photoUrl ? (
              // Linked from the recipe site, not copied.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={recipe.photoUrl} alt="" referrerPolicy="no-referrer" className="aspect-[4/3] w-full rounded-xl border border-line bg-subtle object-cover" />
            ) : null}

            <div className="flex flex-col gap-3 lg:hidden">
              <h1 className="text-[28px] font-bold">{title}</h1>
              <Meta category={recipe.category} tags={recipe.tags} ingredientCount={ingredientCount} stepCount={stepCount} />
            </div>

            {recipe.note ? (
              <p className="rounded-xl border border-line p-4 whitespace-pre-line text-text-2">{recipe.note}</p>
            ) : null}

            {ingredientCount > 0 ? (
              <section className="flex flex-col gap-3 rounded-xl border border-line bg-subtle p-5">
                <h2 className={sectionTitle}>Ingredients · <span className="tabular">{ingredientCount}</span></h2>
                <IngredientList sections={recipe.ingredients} />
              </section>
            ) : null}
          </div>

          {/* Right: steps */}
          <div className="flex flex-col gap-6">
            {stepCount > 0 ? (
              <section className="flex flex-col gap-4">
                <h2 className={sectionTitle}>Steps · <span className="tabular">{stepCount}</span></h2>
                <StepList sections={recipe.steps} />
              </section>
            ) : null}
            <a
              href={recipe.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="flex min-h-11 w-fit items-center gap-2 text-sm text-muted hover:text-ink"
            >
              From <span className="font-medium text-text-2">{host}</span> <ExternalIcon className="size-4" />
            </a>
          </div>
        </div>

        {canCook ? (
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-canvas/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
            <Link href={`/recipes/${recipe.id}/cook`} className={`${buttonPrimary} h-12 w-full`}>
              <PotIcon className="size-[18px]" /> Start cooking
            </Link>
          </div>
        ) : null}
      </main>
    </AppShell>
  );
}

function missingText(ingredients: number, steps: number, hasTitle: boolean) {
  const parts = [!hasTitle && "a title", ingredients === 0 && "ingredients", steps === 0 && "steps"].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : (parts[0] ?? "some details");
}

function Meta({ category, tags, ingredientCount, stepCount }: { category: string; tags: string[]; ingredientCount: number; stepCount: number }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-on-ink">{category}</span>
      {tags.map((tag) => (
        <span key={tag} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-text-2">{tag}</span>
      ))}
      {ingredientCount + stepCount > 0 ? (
        <span className="tabular ml-1 text-xs text-muted">{ingredientCount} ingredients · {stepCount} steps</span>
      ) : null}
    </div>
  );
}

function IngredientList({ sections }: { sections: Section[] }) {
  return (
    <div className="flex flex-col gap-4">
      {sections.map((s, i) => (
        <div key={i} className="flex flex-col gap-1">
          {s.section ? <h3 className="pt-1 text-sm font-semibold">{s.section}</h3> : null}
          <ul className="flex flex-col divide-y divide-line">
            {s.items.map((item, j) => (
              <li key={j} className="py-2 text-[15px]">{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function StepList({ sections }: { sections: Section[] }) {
  // Step numbers carry on across headings.
  const first = sections.map((_, i) => 1 + countItems(sections.slice(0, i)));
  return (
    <div className="flex flex-col gap-6">
      {sections.map((s, i) => (
        <div key={i} className="flex flex-col gap-4">
          {s.section ? <h3 className="font-semibold">{s.section}</h3> : null}
          <ol className="flex flex-col gap-5">
            {s.items.map((item, j) => (
              <li key={j} className="flex gap-4">
                <span className="tabular flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-sm font-semibold">
                  {first[i] + j}
                </span>
                <p className="pt-0.5 text-[16px] leading-[1.65]">{item}</p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
