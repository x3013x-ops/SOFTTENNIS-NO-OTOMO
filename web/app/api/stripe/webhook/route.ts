import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { isStripeConfigured } from "@/lib/stripe/plans";
import { getStripe } from "@/lib/stripe/server";

export const runtime = "nodejs";

/**
 * Stripe Webhook（本番運用用の土台）。
 * 現状は Web 単体の localStorage 課金のため、主にログ・将来の DB 連携用。
 * Vercel 環境変数 STRIPE_WEBHOOK_SECRET を設定してください。
 */
export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET not set" },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const body = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("[stripe/webhook] signature", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
      // TODO: ユーザー DB 連携時に app_plan を永続化
      console.info("[stripe/webhook] checkout.session.completed", event.id);
      break;
    case "customer.subscription.deleted":
      console.info("[stripe/webhook] subscription.deleted", event.id);
      break;
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
