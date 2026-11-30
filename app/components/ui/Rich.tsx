import { Fragment, type ReactNode } from "react";

/**
 * Renders a content string safely (no innerHTML):
 *   **bold**  → <b>bold</b>
 *   {token}   → vars.token (a string or any element, e.g. a link)
 */
export function Rich({ text, vars = {} }: { text: string; vars?: Record<string, ReactNode> }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\{[a-zA-Z]+\})/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) return <b key={i}>{part.slice(2, -2)}</b>;
        const token = /^\{([a-zA-Z]+)\}$/.exec(part)?.[1];
        if (token && token in vars) return <Fragment key={i}>{vars[token]}</Fragment>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Plain-string version of {token} replacement, for attributes (aria-label, alt, title). */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{([a-zA-Z]+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));
}
