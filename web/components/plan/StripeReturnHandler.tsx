"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePlan } from "@/context/PlanProvider";

/**
 * 設定画面: Stripe 成功 / キャンセル URL の処理
 */
export function StripeReturnHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { applyStripeSession, refresh } = usePlan();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;

    const sessionId = searchParams.get("stripe_session_id");
    const cancelled = searchParams.get("stripe_cancelled");

    if (cancelled) {
      handledRef.current = true;
      router.replace("/settings");
      return;
    }

    if (!sessionId) return;

    handledRef.current = true;

    void (async () => {
      const result = await applyStripeSession(sessionId);
      router.replace("/settings");
      if (result.ok) {
        alert(result.message);
        refresh();
      } else {
        alert(result.message);
      }
    })();
  }, [searchParams, router, applyStripeSession, refresh]);

  return null;
}
