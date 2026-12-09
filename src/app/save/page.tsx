import { getTagCounts } from "@/lib/recipes/data";
import { SaveFlow } from "./save-flow";

export default async function SavePage({ searchParams }: PageProps<"/save">) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value) ?? "";
  // Android's share sheet may put the link in "url" or inside "text".
  const shared = [first(params.url), first(params.text)].join(" ").trim();
  const tagCounts = await getTagCounts();

  return <SaveFlow sharedText={shared} tagCounts={tagCounts} />;
}
