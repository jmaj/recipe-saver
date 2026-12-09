import type { Section } from "@/lib/recipes/types";

export function SectionList({ sections, ordered }: { sections: Section[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <div className="flex flex-col gap-4">
      {sections.map((section, index) => (
        <div key={index} className="flex flex-col gap-2">
          {section.section ? <h4 className="text-sm font-semibold">{section.section}</h4> : null}
          <List className={`flex flex-col gap-2 pl-5 text-text-2 marker:text-muted ${ordered ? "list-decimal" : "list-disc"}`}>
            {section.items.map((item, i) => (
              <li key={i} className="pl-1">{item}</li>
            ))}
          </List>
        </div>
      ))}
    </div>
  );
}
