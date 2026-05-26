import Link from "next/link";
import type { ReactNode } from "react";

type MenuButtonProps = {
  href?: string;
  onClick?: () => void;
  title: string;
  subTitle: string;
  accentClass: string;
  icon: ReactNode;
};

export function MenuButton({
  href,
  onClick,
  title,
  subTitle,
  accentClass,
  icon,
}: MenuButtonProps) {
  const className = `flex w-full items-center gap-4 rounded-2xl border border-app-border bg-app-surface px-5 py-4 text-left active:opacity-90 ${accentClass}`;

  const inner = (
    <>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-black/30 text-2xl">
        {icon}
      </div>
      <div>
        <div className="text-base font-bold">{title}</div>
        <div className="text-xs tracking-wider text-app-text-muted">{subTitle}</div>
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className} prefetch>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {inner}
    </button>
  );
}
