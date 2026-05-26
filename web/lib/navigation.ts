export type MainTabId = "score" | "analysis" | "settings";

export type MainNavItem = {
  id: MainTabId;
  href: `/${MainTabId}`;
  label: string;
  icon: "score" | "chart" | "settings";
};

export const MAIN_NAV_ITEMS: MainNavItem[] = [
  { id: "score", href: "/score", label: "スコア入力", icon: "score" },
  { id: "analysis", href: "/analysis", label: "データ分析", icon: "chart" },
  { id: "settings", href: "/settings", label: "設定", icon: "settings" },
];

export function isMainTabPath(pathname: string): boolean {
  return MAIN_NAV_ITEMS.some((item) => pathname === item.href);
}
