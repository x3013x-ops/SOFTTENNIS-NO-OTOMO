"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePlan } from "@/context/PlanProvider";
import { MAIN_NAV_ITEMS } from "@/lib/navigation";
import { ChartIcon, ScoreIcon, SettingsIcon } from "@/components/icons/NavIcons";

const ICONS = {
  score: ScoreIcon,
  chart: ChartIcon,
  settings: SettingsIcon,
} as const;

export function BottomNav() {
  const pathname = usePathname();
  const { hasPremium } = usePlan();

  return (
    <nav className="bottom-nav" aria-label="メインメニュー">
      {MAIN_NAV_ITEMS.map((item) => {
        const Icon = ICONS[item.icon];
        const isActive = pathname === item.href;
        const locked = item.id === "analysis" && !hasPremium;

        return (
          <Link
            key={item.id}
            href={item.href}
            className="bottom-nav-link relative"
            data-active={isActive}
            aria-current={isActive ? "page" : undefined}
            prefetch
          >
            <Icon className="bottom-nav-icon" />
            <span>
              {item.label}
              {locked ? " 🔒" : ""}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
