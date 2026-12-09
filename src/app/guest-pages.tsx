"use client";

import Link from "next/link";
import { BookView, type Flash } from "@/app/book-view";
import { EditForm } from "@/app/recipes/[id]/edit/edit-form";
import { toEditable } from "@/lib/recipes/editable";
import { CookView } from "@/app/recipes/[id]/cook/cook-view";
import { SaveFlow } from "@/app/save/save-flow";
import { GuestActions, useGuestBook } from "@/components/recipe-actions";
import { RecipeDetail } from "@/components/recipe-detail";
import { AppShell } from "@/components/shell/app-shell";
import { StatusPage } from "@/components/status-page";
import { buttonPrimary } from "@/components/ui";
import { countCategories, countTags, type Recipe } from "@/lib/recipes/book";
import type { Category } from "@/lib/recipes/types";

// The guest versions of each page. A guest's recipes live in this browser,
// so these read them here instead of on the server.

function Loading() {
  return <main aria-busy="true" className="flex-1" />;
}

function useBook() {
  const recipes = useGuestBook();
  return recipes === undefined ? undefined : { recipes, counts: countCategories(recipes.map((r) => r.category)) };
}

export function GuestBook({ active, flash }: { active: Category | null; flash: Flash }) {
  const book = useBook();
  return (
    <GuestActions>
      {book ? (
        <AppShell counts={book.counts} active={active}>
          <BookView recipes={book.recipes} counts={book.counts} active={active} flash={flash} />
        </AppShell>
      ) : (
        <Loading />
      )}
    </GuestActions>
  );
}

export function GuestSave({ sharedText }: { sharedText: string }) {
  const book = useBook();
  return (
    <GuestActions>
      {book ? (
        <div inert className="hidden lg:contents">
          <AppShell counts={book.counts} active={null}>
            <BookView recipes={book.recipes} counts={book.counts} active={null} />
          </AppShell>
        </div>
      ) : null}
      <SaveFlow sharedText={sharedText} tagCounts={countTags((book?.recipes ?? []).map((r) => r.tags))} />
    </GuestActions>
  );
}

// Shared by the card, edit and cooking pages: finds the recipe or says it's gone.
function WithRecipe({ id, shell = true, children }: { id: string; shell?: boolean; children: (recipe: Recipe, all: Recipe[]) => React.ReactNode }) {
  const book = useBook();
  if (!book) return <Loading />;
  const recipe = book.recipes.find((r) => r.id === id);
  const content = recipe ? (
    children(recipe, book.recipes)
  ) : (
    <StatusPage
      title="This page isn't here"
      body="The recipe may have been deleted, or it was saved on a different device or browser."
    >
      <Link href="/" className={buttonPrimary}>
        Go to your book
      </Link>
    </StatusPage>
  );
  return (
    <GuestActions>
      {shell || !recipe ? <AppShell counts={book.counts}>{content}</AppShell> : content}
    </GuestActions>
  );
}

export function GuestCard({ id }: { id: string }) {
  return <WithRecipe id={id}>{(recipe) => <RecipeDetail recipe={recipe} />}</WithRecipe>;
}

export function GuestEdit({ id }: { id: string }) {
  return (
    <WithRecipe id={id}>
      {(recipe, all) => <EditForm recipe={toEditable(recipe)} tagCounts={countTags(all.map((r) => r.tags))} />}
    </WithRecipe>
  );
}

export function GuestCook({ id }: { id: string }) {
  return (
    <WithRecipe id={id} shell={false}>
      {(recipe) => (
        <CookView
          id={recipe.id}
          title={recipe.title ?? "Recipe"}
          sourceUrl={recipe.sourceUrl}
          ingredients={recipe.ingredients}
          steps={recipe.steps}
        />
      )}
    </WithRecipe>
  );
}
