"use client";

import { usePathname } from "next/navigation";
import { AdSenseAnchorBar } from "@/components/ads/AdSenseAnchorBar";
import { BottomNav } from "@/components/BottomNav";

type AppShellProps = {
  children: React.ReactNode;
};

const HIDE_CHROME_PREFIXES = ["/score/record", "/score/setup"];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const hideChrome = HIDE_CHROME_PREFIXES.some((p) => pathname.startsWith(p));

  return (
    <div className="app-shell">
      <main
        className="app-main"
        style={
          hideChrome
            ? { paddingBottom: "env(safe-area-inset-bottom, 0px)" }
            : undefined
        }
      >
        {children}
      </main>
      {!hideChrome ? (
        <div className="bottom-chrome">
          <BottomNav />
          <AdSenseAnchorBar />
        </div>
      ) : null}
    </div>
  );
}
