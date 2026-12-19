import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"

const PREMIUM_PRICE_ID =
  process.env.STRIPE_PREMIUM_PRICE_ID ?? "price_1Uk60PFzayPXP04dvLmrvJuj"

export async function POST(request: Request) {
  const headersList = await headers()
  const origin =
    headersList.get("origin") ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000"
  const session = await auth.api
    .getSession({ headers: headersList })
    .catch(() => null)
  const formData = await request.formData().catch(() => null)
  const isRecruiter = String(formData?.get("mode") ?? "") === "recruiter"

  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/sign-in", origin), 303)
  }

  try {
    const checkout = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: PREMIUM_PRICE_ID,
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&plan=premium`,
      cancel_url: `${origin}/upgrade?canceled=1${isRecruiter ? "&for=recruiter" : ""}`,
      customer_email: session.user.email,
      metadata: {
        plan: "premium",
        userId: session.user.id,
        applicant_name: session.user.name ?? "",
      },
    })

    if (!checkout.url) {
      throw new Error("Stripe did not return a checkout URL.")
    }

    return NextResponse.redirect(checkout.url, 303)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)

    return NextResponse.redirect(
      new URL(
        `/upgrade?error=${encodeURIComponent(message)}${
          isRecruiter ? "&for=recruiter" : ""
        }`,
        origin
      ),
      303
    )
  }
}
