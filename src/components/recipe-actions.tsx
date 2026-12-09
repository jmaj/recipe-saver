"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { removeRecipe, saveChanges } from "@/app/recipes/[id]/actions";
import { saveRecipe } from "@/app/save/actions";
import type { Recipe } from "@/lib/recipes/book";
import { changesFromForm, newRecipeFromForm } from "@/lib/recipes/from-form";
import {
  addGuestRecipe,
  getGuestRecipe,
  GuestStorageError,
  parseBook,
  readRaw,
  removeGuestRecipe,
  subscribeGuestBook,
  updateGuestRecipe,
} from "@/lib/recipes/guest-store";

// Where saving, editing and deleting go: the server for accounts, this
// browser for guests. Screens use these and don't need to know which.
type RecipeActions = {
  guest: boolean;
  saveNew: (formData: FormData) => Promise<void>;
  saveChanges: (id: string, formData: FormData) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

const accountActions: RecipeActions = { guest: false, saveNew: saveRecipe, saveChanges, remove: removeRecipe };
const ActionsContext = createContext<RecipeActions>(accountActions);

export function useRecipeActions() {
  return useContext(ActionsContext);
}

export function GuestActions({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const actions = useMemo<RecipeActions>(
    () => ({
      guest: true,
      async saveNew(formData) {
        const recipe = newRecipeFromForm(formData);
        if (!keep(() => addGuestRecipe(recipe))) return;
        router.push(`/?saved=${encodeURIComponent(recipe.category)}`);
      },
      async saveChanges(id, formData) {
        const existing = getGuestRecipe(id);
        if (!existing) throw new Error("That recipe doesn't exist any more.");
        if (!keep(() => updateGuestRecipe(id, changesFromForm(formData, existing)))) return;
        router.push(`/recipes/${id}`);
      },
      async remove(id) {
        if (!keep(() => removeGuestRecipe(id))) return;
        router.push("/?deleted=1");
      },
    }),
    [router],
  );
  return <ActionsContext.Provider value={actions}>{children}</ActionsContext.Provider>;
}

// A full or blocked storage is something the guest can act on, so say it
// plainly and stay on the page rather than showing the error page.
function keep(change: () => unknown): boolean {
  try {
    change();
    return true;
  } catch (error) {
    if (error instanceof GuestStorageError) {
      window.alert(error.message);
      return false;
    }
    throw error;
  }
}

// The guest's book, live. undefined until the browser has been read, since the
// server can't see this browser's storage.
export function useGuestBook(): Recipe[] | undefined {
  const raw = useSyncExternalStore(subscribeGuestBook, readRaw, () => undefined);
  return useMemo(() => (raw === undefined ? undefined : parseBook(raw)), [raw]);
}
