import type { AppPlan } from "@/lib/types";
import { STORAGE_KEYS } from "@/lib/storage/keys";

export type PassphraseUnlockState = {
  plan: AppPlan;
  entryId: string;
  unlockedAt: string;
};

export function getPassphraseUnlock(): PassphraseUnlockState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.passphraseUnlock);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PassphraseUnlockState;
    if (parsed.plan !== "pro" && parsed.plan !== "premium") return null;
    if (!parsed.unlockedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setPassphraseUnlock(plan: AppPlan, entryId: string): void {
  const state: PassphraseUnlockState = {
    plan,
    entryId,
    unlockedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.passphraseUnlock, JSON.stringify(state));
}

export function clearPassphraseUnlock(): void {
  localStorage.removeItem(STORAGE_KEYS.passphraseUnlock);
}
