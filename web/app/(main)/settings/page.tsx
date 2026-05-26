import { Suspense } from "react";
import { SettingsView } from "@/components/settings/SettingsView";

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-center text-sm text-app-text-muted">読み込み中…</p>
      }
    >
      <SettingsView />
    </Suspense>
  );
}
