import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { LegalMarkdown } from "@/components/legal/LegalMarkdown";

export const metadata = {
  title: "プライバシーポリシー",
};

export default function PrivacyPage() {
  const source = fs.readFileSync(
    path.join(process.cwd(), "content/privacy-ja.md"),
    "utf8",
  );

  return (
    <main className="mx-auto min-h-dvh max-w-md bg-app-bg px-4 py-6 pb-12">
      <Link href="/settings" className="text-sm text-app-accent underline">
        ← 設定に戻る
      </Link>
      <div className="mt-4">
        <LegalMarkdown source={source} />
      </div>
    </main>
  );
}
