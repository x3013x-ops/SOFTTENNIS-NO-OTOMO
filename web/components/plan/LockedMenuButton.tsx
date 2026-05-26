"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { usePlan } from "@/context/PlanProvider";

type LockedMenuButtonProps = {
  href: string;
  title: string;
  subTitle: string;
  accentClass: string;
  icon: ReactNode;
  requiresPremium?: boolean;
};

export function LockedMenuButton({
  href,
  title,
  subTitle,
  accentClass,
  icon,
  requiresPremium = true,
}: LockedMenuButtonProps) {
  const router = useRouter();
  const { hasPremium } = usePlan();

  const locked = requiresPremium && !hasPremium;

  const className = `flex w-full items-center gap-4 rounded-2xl border bg-app-surface px-5 py-4 text-left active:opacity-90 ${accentClass} ${
    locked ? "opacity-80" : ""
  }`;

  const inner = (
    <>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-black/30 text-2xl">
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold">{title}</span>
          {locked ? (
            <span className="rounded bg-yellow-500/20 px-1.5 py-0.5 text-[9px] font-bold text-yellow-400">
              Premium
            </span>
          ) : null}
        </div>
        <div className="text-xs tracking-wider text-app-text-muted">{subTitle}</div>
      </div>
      {locked ? <span className="text-lg">🔒</span> : null}
    </>
  );

  if (locked) {
    return (
      <button
        type="button"
        className={className}
        onClick={() => router.push("/settings?unlock=1")}
      >
        {inner}
      </button>
    );
  }

  return (
    <Link href={href} className={className} prefetch>
      {inner}
    </Link>
  );
}
