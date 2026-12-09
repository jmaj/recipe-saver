import { notFound } from "next/navigation";
import { GuestEdit } from "@/app/guest-pages";
import { AppShell } from "@/components/shell/app-shell";
import { getSessionUser } from "@/lib/auth";
import { getBookCounts, getRecipe } from "@/lib/recipes/data";
import { toEditable } from "@/lib/recipes/editable";
import { EditForm } from "./edit-form";

export default async function EditPage({ params }: PageProps<"/recipes/[id]/edit">) {
  const { id } = await params;
  if (!(await getSessionUser())) return <GuestEdit id={id} />;
  const [recipe, { counts, tagCounts }] = await Promise.all([getRecipe(id), getBookCounts()]);
  if (!recipe) notFound();

  return (
    <AppShell counts={counts}>
      <EditForm recipe={toEditable(recipe)} tagCounts={tagCounts} />
    </AppShell>
  );
}
