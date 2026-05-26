import { NextResponse } from "next/server";
import type { AppPlan } from "@/lib/types";
import { isStripeConfigured } from "@/lib/stripe/plans";
import { getStripe } from "@/lib/stripe/server";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe が設定されていません" },
      { status: 503 },
    );
  }

  let body: { sessionId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const sessionId = body.sessionId?.trim();
  if (!sessionId || !sessionId.startsWith("cs_")) {
    return NextResponse.json({ error: "sessionId が不正です" }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription"],
    });

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "支払いが完了していません", paid: false },
        { status: 402 },
      );
    }

    const appPlan = session.metadata?.app_plan as AppPlan | undefined;
    if (appPlan !== "pro" && appPlan !== "premium") {
      return NextResponse.json(
        { error: "プラン情報を取得できませんでした" },
        { status: 500 },
      );
    }

    const subscriptionId =
      typeof session.subscription === "string"
        ? session.subscription
        : session.subscription?.id;

    return NextResponse.json({
      ok: true,
      plan: appPlan,
      sessionId: session.id,
      customerId: session.customer?.toString() ?? undefined,
      subscriptionId,
    });
  } catch (err) {
    console.error("[stripe/verify-session]", err);
    return NextResponse.json(
      { error: "セッションの確認に失敗しました" },
      { status: 500 },
    );
  }
}
