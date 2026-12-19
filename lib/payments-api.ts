const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"

export type VerifyCheckoutResponse = {
  success: boolean
  alreadyProcessed?: boolean
  message?: string
  result?: Record<string, unknown> | null
  updateResult?: unknown
}

export type PaymentRecord = {
  _id?: string
  sessionId: string
  customer_email?: string | null
  plan?: string
  status?: string
  payment_status?: string
  payment_intent?: string
  userId?: string | null
  amount: number
  currency: string
  amount_bdt: number
  bdt_rate: number
  createdAt?: string | Date
}

export type PaymentsSummaryResponse = {
  success: boolean
  currency: string
  bdt_rate: number
  rate_updated_at: string | null
  rate_source: string
  fetched_at: string
  payments: PaymentRecord[]
  summary: {
    total_paid_usd: number
    total_paid_bdt: number
    paid_count: number
    total_count: number
  }
}

export async function fetchPaymentsSummary(): Promise<PaymentsSummaryResponse> {
  const response = await fetch(`${API_BASE_URL}/payments`, {
    cache: "no-store",
  })

  const data = (await response.json().catch(() => null)) as
    | (PaymentsSummaryResponse & { message?: string })
    | null

  if (!response.ok || !data?.success) {
    throw new Error(data?.message ?? "Unable to load payments.")
  }

  return data
}

/**
 * Asks the Express API to record a Stripe checkout session.
 *
 * The API is idempotent: calling this again for the same `sessionId`
 * (page refresh, back/forward, two tabs) returns the already stored
 * payment instead of inserting a duplicate.
 */
export async function verifyCheckoutSession(
  sessionId: string
): Promise<VerifyCheckoutResponse> {
  if (!sessionId.startsWith("cs_")) {
    return {
      success: false,
      message: "A valid Stripe checkout session id is required.",
    }
  }

  const response = await fetch(`${API_BASE_URL}/payment/checkout-verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
    cache: "no-store",
  })

  const data = (await response.json().catch(() => null)) as
    | (VerifyCheckoutResponse & { message?: string })
    | null

  if (!response.ok || !data) {
    throw new Error(data?.message ?? "Unable to verify the payment.")
  }

  return data
}
