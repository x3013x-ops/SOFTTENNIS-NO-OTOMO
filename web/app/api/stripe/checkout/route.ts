import { NextResponse } from "next/server";
import {
  getAppBaseUrl,
  getStripePlan,
  isStripeConfigured,
  resolvePriceId,
  type StripePlanId,
} from "@/lib/stripe/plans";
import { getStripe } from "@/lib/stripe/server";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe が設定されていません" },
      { status: 503 },
    );
  }

  let body: { planId?: StripePlanId };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const planId = body.planId;
  if (!planId) {
    return NextResponse.json({ error: "planId が必要です" }, { status: 400 });
  }

  const plan = getStripePlan(planId);
  if (!plan) {
    return NextResponse.json({ error: "不明なプランです" }, { status: 400 });
  }

  const priceId = resolvePriceId(plan);
  if (!priceId) {
    return NextResponse.json(
      { error: `${plan.priceIdEnvKey} が設定されていません` },
      { status: 503 },
    );
  }

  const baseUrl = getAppBaseUrl();

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: plan.mode,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${baseUrl}/settings?stripe_session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/settings?stripe_cancelled=1`,
      metadata: {
        plan_id: plan.id,
        app_plan: plan.appPlan,
      },
      locale: "ja",
      allow_promotion_codes: true,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Checkout URL の作成に失敗しました" },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[stripe/checkout]", err);
    return NextResponse.json(
      { error: "決済セッションの作成に失敗しました" },
      { status: 500 },
    );
  }
}
