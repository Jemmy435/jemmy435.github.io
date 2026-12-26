import type { Txt } from "@/types/content";
import { isTodo } from "@/lib/todo";
import { site } from "@/content/site";

/** Renders text that may still be a placeholder. Placeholders get a gold highlight while site.showTodos is on. */
export function T({ v }: { v: Txt }) {
  if (!isTodo(v)) return <>{v}</>;
  return site.showTodos ? <span className="todo" title="Placeholder: edit in src/content">{v.todo}</span> : <>{v.todo}</>;
}
