import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"

const APPLICATION_PRICE_ID = "price_1Uk60PFzayPXP04dvLmrvJuj"

export async function POST(request: Request) {
  const headersList = await headers()
  const origin =
    headersList.get("origin") ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000"
  const authSession = await auth.api.getSession({ headers: headersList })

  let jobId = ""

  try {
    const formData = await request.formData()
    jobId = String(formData.get("job_id") ?? "").trim()
    const name = String(formData.get("name") ?? "").trim()
    const email = String(formData.get("email") ?? "").trim()

    const successUrl = jobId
      ? `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&job_id=${encodeURIComponent(jobId)}`
      : `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`

    const cancelUrl = jobId
      ? `${origin}/checkout/cancel?job_id=${encodeURIComponent(jobId)}`
      : `${origin}/checkout/cancel`

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: APPLICATION_PRICE_ID,
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: email || undefined,
      metadata: {
        ...(jobId ? { job_id: jobId } : {}),
        ...(name ? { applicant_name: name } : {}),
        // The server uses this to mark the correct account as premium.
        ...(authSession?.user?.id ? { userId: authSession.user.id } : {}),
      },
    })

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.")
    }

    return NextResponse.redirect(session.url, 303)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)

    // Fall back to the in-app payment page so the flow can still continue.
    const fallback = jobId
      ? `/checkout?job_id=${encodeURIComponent(jobId)}&error=${encodeURIComponent(message)}`
      : `/checkout?error=${encodeURIComponent(message)}`

    return NextResponse.redirect(new URL(fallback, origin), 303)
  }
}
