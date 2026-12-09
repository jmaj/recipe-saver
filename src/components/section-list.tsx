import type { Section } from "@/lib/recipes/types";

export function SectionList({ sections, ordered }: { sections: Section[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <div className="flex flex-col gap-3">
      {sections.map((section, index) => (
        <div key={index} className="flex flex-col gap-1.5">
          {section.section ? <h3 className="text-sm font-semibold">{section.section}</h3> : null}
          <List className={`flex flex-col gap-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}>
            {section.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </List>
        </div>
      ))}
    </div>
  );
}
