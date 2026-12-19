"use client"

import * as React from "react"

import { verifyCheckoutSession } from "@/lib/payments-api"

const storageKey = (sessionId: string) => `hireloop:checkout-verified:${sessionId}`

// Prevents the same session from being sent twice while the first request is
// still in flight (for example React Strict Mode running effects twice).
const inFlight = new Set<string>()

export function CheckoutVerifier({
  sessionId,
  enabled = true,
}: {
  sessionId: string
  enabled?: boolean
}) {
  React.useEffect(() => {
    if (!enabled || !sessionId) {
      return
    }

    if (
      inFlight.has(sessionId) ||
      window.sessionStorage.getItem(storageKey(sessionId))
    ) {
      return
    }

    inFlight.add(sessionId)

    void (async () => {
      try {
        const response = await verifyCheckoutSession(sessionId)

        if (response.success) {
          window.sessionStorage.setItem(storageKey(sessionId), "1")
        }

        console.log("checkout-verify result:", response)
      } catch (error) {
        console.error("checkout-verify failed:", error)
      } finally {
        inFlight.delete(sessionId)
      }
    })()
  }, [enabled, sessionId])

  return null
}
