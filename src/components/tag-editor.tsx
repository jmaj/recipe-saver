"use client";

import type { TagCount } from "@/lib/recipes/book";
import { TAG_LIMIT, TAG_MAX_LENGTH } from "@/lib/recipes/tags";
import { useId, useState } from "react";

// Existing tags come first as you type, so "weeknight" stays one tag.
export function TagEditor({
  tags,
  onChange,
  tagCounts,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  tagCounts: TagCount[];
}) {
  const [text, setText] = useState("");
  const listId = useId();
  const typed = text.trim().toLowerCase();

  const suggestions = typed
    ? tagCounts.filter((t) => t.tag.includes(typed) && !tags.includes(t.tag)).slice(0, 5)
    : [];
  const exact = tagCounts.some((t) => t.tag === typed) || tags.includes(typed);

  function add(tag: string) {
    const clean = tag.trim().toLowerCase().slice(0, TAG_MAX_LENGTH);
    if (clean && !tags.includes(clean) && tags.length < TAG_LIMIT) onChange([...tags, clean]);
    setText("");
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${listId}-input`} className="text-sm font-semibold">
        Tags
      </label>
      {tags.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag}>
              <button
                type="button"
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                className="flex h-11 items-center gap-1.5 rounded-full lg:h-9 border border-line bg-subtle pr-2.5 pl-3 text-sm font-medium text-ink hover:border-line-strong"
                aria-label={`Remove tag ${tag}`}
              >
                {tag} <span aria-hidden className="text-muted">×</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <input
        id={`${listId}-input`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(suggestions[0] && !exact ? suggestions[0].tag : text);
          }
        }}
        placeholder={tags.length >= TAG_LIMIT ? `${TAG_LIMIT} tags is the limit` : "Add a tag"}
        disabled={tags.length >= TAG_LIMIT}
        autoComplete="off"
        className="h-11 w-full rounded-lg border border-line bg-canvas px-3.5 text-[15px] placeholder:text-muted hover:border-line-strong"
      />
      {typed ? (
        <ul role="listbox" className="overflow-hidden rounded-lg border border-line bg-canvas shadow-lift">
          {suggestions.map((s) => (
            <li key={s.tag}>
              <button
                type="button"
                onClick={() => add(s.tag)}
                className="flex h-11 w-full items-center justify-between px-3.5 text-left text-sm hover:bg-subtle"
              >
                <span>{s.tag}</span>
                <span className="tabular text-xs text-muted">used {s.count} {s.count === 1 ? "time" : "times"}</span>
              </button>
            </li>
          ))}
          {!exact ? (
            <li>
              <button type="button" onClick={() => add(text)} className="h-11 w-full border-t border-line px-3.5 text-left text-sm text-accent hover:bg-subtle">
                Add &quot;{typed}&quot; as a new tag
              </button>
            </li>
          ) : null}
        </ul>
      ) : (
        <p className="text-sm text-muted">Your existing tags come up first, so you don&apos;t end up with two of the same.</p>
      )}
    </div>
  );
}
