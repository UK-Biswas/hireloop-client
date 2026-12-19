import { CheckoutVerifier } from "@/components/public/checkout-verifier"
import { PaymentSuccessView } from "@/components/public/payment-success-view"
import { fetchJobs } from "@/lib/jobs-api"
import { stripe } from "@/lib/stripe"

export const metadata = {
  title: "Payment Successful — HireLoop",
  description: "Your HireLoop payment is confirmed.",
}

type SearchParams = { [key: string]: string | string[] | undefined }

function getSingle(value: string | string[] | undefined) {
  const single = Array.isArray(value) ? value[0] : value

  return single?.trim() ?? ""
}

function getAmount(value: string) {
  return /^\d+(\.\d{1,2})?$/.test(value) ? value : "20.00"
}

async function retrieveSession(sessionId: string) {
  if (!sessionId.startsWith("cs_")) {
    return null
  }

  try {
    return await stripe.checkout.sessions.retrieve(sessionId)
  } catch {
    return null
  }
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const sessionId = getSingle(params.session_id)
  const stripeSession = await retrieveSession(sessionId)
  const amountFromStripe =
    stripeSession?.amount_total != null
      ? (stripeSession.amount_total / 100).toFixed(2)
      : ""
  const amount = amountFromStripe || getAmount(getSingle(params.amount))
  const jobId =
    getSingle(params.job_id) || stripeSession?.metadata?.job_id?.trim() || ""

  let job = null

  if (jobId) {
    try {
      const jobs = await fetchJobs()
      job = jobs.find((candidate) => candidate.id === jobId) ?? null
    } catch {
      job = null
    }
  }

  // Only a session that Stripe confirms as paid may be recorded. Refreshing
  // this page re-runs the verifier, but the server guard returns the existing
  // payment instead of inserting a duplicate.
  const isPaid =
    stripeSession?.status === "complete" &&
    stripeSession?.payment_status === "paid"

  return (
    <>
      <CheckoutVerifier sessionId={sessionId} enabled={isPaid} />
      <PaymentSuccessView
        sessionId={sessionId}
        amount={amount}
        jobTitle={job?.title ?? ""}
        jobCompany={job?.company ?? ""}
      />
    </>
  )
}
