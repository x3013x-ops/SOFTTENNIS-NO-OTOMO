import type { AppPlan } from "@/lib/types";

export type PassphraseEntry = {
  id: string;
  hash: string;
  plan: AppPlan;
  /** 管理者向けメモ（合言葉そのものは含めない） */
  description: string;
};

/**
 * 合言葉の SHA-256 ハッシュ一覧。
 * 新しい合言葉を追加する場合:
 *   node -e "const c=require('crypto');console.log(c.createHash('sha256').update('あなたの合言葉'.normalize('NFKC').trim(),'utf8').digest('hex'))"
 */
export const PASSPHRASE_ENTRIES: PassphraseEntry[] = [
  {
    id: "beta-ja",
    hash: "cebfd197c860f8072e6637a3ca07cbfef552342755b33cfdc4f68e2dbc132b55",
    plan: "premium",
    description: "一般ベータ招待（Premium）",
  },
  {
    id: "beta-en",
    hash: "2e4b9cc2428beb7bff6a56c14d7304e472a23e890e91ef0a6b0b0380e89f9734",
    plan: "premium",
    description: "英字版招待（Premium）",
  },
  {
    id: "coach-invite",
    hash: "50c70a474ab7027c2e9924842c91009ce0f517db85addb9be02cc7fb33d8b5a8",
    plan: "premium",
    description: "コーチ・関係者向け（Premium）",
  },
];

/** 環境変数で追加ハッシュ（カンマ区切り SHA-256）→ すべて Premium */
function envPassphraseHashes(): string[] {
  const raw = process.env.NEXT_PUBLIC_PASSPHRASE_HASHES_PREMIUM;
  if (!raw) return [];
  return raw.split(",").map((h) => h.trim().toLowerCase()).filter(Boolean);
}

export function normalizePassphraseInput(input: string): string {
  return input.normalize("NFKC").trim();
}

export async function hashPassphrase(input: string): Promise<string> {
  const normalized = normalizePassphraseInput(input);
  const data = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export type PassphraseVerifyResult =
  | { ok: true; plan: AppPlan; entryId: string }
  | { ok: false; error: string };

export async function verifyPassphrase(
  input: string,
): Promise<PassphraseVerifyResult> {
  const trimmed = normalizePassphraseInput(input);
  if (!trimmed) {
    return { ok: false, error: "合言葉を入力してください" };
  }

  const hash = await hashPassphrase(trimmed);
  const envHashes = envPassphraseHashes();

  if (envHashes.includes(hash)) {
    return { ok: true, plan: "premium", entryId: "env-premium" };
  }

  const match = PASSPHRASE_ENTRIES.find(
    (e) => e.hash.toLowerCase() === hash,
  );
  if (match) {
    return { ok: true, plan: match.plan, entryId: match.id };
  }

  return { ok: false, error: "合言葉が正しくありません" };
}

/** iOS 版と同様：分析・大会記録は Premium のみ */
export function hasPremiumFeatures(plan: AppPlan): boolean {
  return plan === "premium";
}

export function hasProOrPremium(plan: AppPlan): boolean {
  return plan === "premium" || plan === "pro";
}

export function planDisplayName(plan: AppPlan): string {
  switch (plan) {
    case "free":
      return "Free";
    case "pro":
      return "Pro";
    case "premium":
      return "Premium";
  }
}
