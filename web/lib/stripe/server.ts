import Stripe from "stripe";
import { isStripeConfigured } from "@/lib/stripe/plans";

let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  if (!isStripeConfigured()) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  if (!stripeSingleton) {
    stripeSingleton = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2024-11-20.acacia",
      typescript: true,
    });
  }
  return stripeSingleton;
}
