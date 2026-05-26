import type { ReactNode } from "react";

export function Card({
  title,
  children,
  id,
}: {
  title?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="rounded-xl border border-app-border bg-app-surface p-4"
    >
      {title ? (
        <h3 className="mb-3 text-sm font-bold text-yellow-400">{title}</h3>
      ) : null}
      {children}
    </section>
  );
}
