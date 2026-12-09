"use client";

import { useId, useState } from "react";

// Existing tags come first as you type, so "weeknight" stays one tag.
export function TagEditor({
  tags,
  onChange,
  tagCounts,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  tagCounts: { tag: string; count: number }[];
}) {
  const [text, setText] = useState("");
  const listId = useId();
  const typed = text.trim().toLowerCase();

  const suggestions = typed
    ? tagCounts.filter((t) => t.tag.includes(typed) && !tags.includes(t.tag)).slice(0, 5)
    : [];
  const exact = tagCounts.some((t) => t.tag === typed) || tags.includes(typed);

  function add(tag: string) {
    const clean = tag.trim().toLowerCase().slice(0, 30);
    if (clean && !tags.includes(clean) && tags.length < 8) onChange([...tags, clean]);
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
                className="flex h-10 items-center gap-2 rounded-full bg-accent-soft px-3.5 text-[15px]"
                aria-label={`Remove tag ${tag}`}
              >
                {tag} <span aria-hidden>×</span>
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
        placeholder={tags.length >= 8 ? "8 tags is the limit" : "Add a tag"}
        disabled={tags.length >= 8}
        autoComplete="off"
        className="h-12 rounded-xl border border-line bg-surface px-3.5 text-base"
      />
      {typed ? (
        <ul className="overflow-hidden rounded-xl border border-line bg-surface">
          {suggestions.map((s) => (
            <li key={s.tag}>
              <button
                type="button"
                onClick={() => add(s.tag)}
                className="flex h-11 w-full items-center justify-between px-3.5 text-left"
              >
                <span>{s.tag}</span>
                <span className="text-sm text-muted">used {s.count} {s.count === 1 ? "time" : "times"}</span>
              </button>
            </li>
          ))}
          {!exact ? (
            <li>
              <button type="button" onClick={() => add(text)} className="h-11 w-full px-3.5 text-left">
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
