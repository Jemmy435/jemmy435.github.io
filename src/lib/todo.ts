import type { Todo, Txt } from "@/types/content";

/** Mark a value you still need to fill in: todo("Company name"). Find them all with: grep -rn "todo(" src/content */
export const todo = (text: string): Todo => ({ todo: text });

export const isTodo = (value: Txt): value is Todo => typeof value !== "string";

/** The text of a value, placeholder or not. Use for attributes such as href. */
export const plain = (value: Txt): string => (isTodo(value) ? value.todo : value);

export const cx = (...names: Array<string | false | null | undefined>): string =>
  names.filter(Boolean).join(" ");
