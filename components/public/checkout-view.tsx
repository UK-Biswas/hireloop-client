"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Check,
  ChevronDown,
  CreditCard,
  Loader2,
  ShieldCheck,
  Zap,
} from "lucide-react"

import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const USD_AMOUNT = 20
const BDT_RATE = 127.6665

const countries = [
  "Bangladesh",
  "United States",
  "United Kingdom",
  "Canada",
  "India",
  "Australia",
  "Germany",
  "Singapore",
]

const cardBrands = [
  { name: "Visa", src: "/checkout/visa.png" },
  { name: "Mastercard", src: "/checkout/mastercard.png" },
  { name: "American Express", src: "/checkout/amex.png" },
  { name: "Discover", src: "/checkout/discover.png" },
]

type Currency = "BDT" | "USD"

export type CheckoutJob = {
  id: string
  title: string
  company: string
  location: string
  type: string
  workMode: string
  salary: string
}

function formatAmount(currency: Currency) {
  if (currency === "USD") {
    return `$${USD_AMOUNT.toFixed(2)}`
  }

  return `BDT ${(USD_AMOUNT * BDT_RATE).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ")
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4)

  if (digits.length <= 2) {
    return digits
  }

  return `${digits.slice(0, 2)} / ${digits.slice(2)}`
}

function createSessionId() {
  const alphabet =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let suffix = ""

  for (let index = 0; index < 24; index += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)]
  }

  return `cs_test_${suffix}`
}

const inputClass =
  "h-[49px] w-full border border-[#2e2e33] bg-[#1b1b1c] px-4 font-inter text-base text-white transition-colors placeholder:text-[#888891] focus:border-[#5c53fe] focus:outline-none"

export function CheckoutView({
  job = null,
  initialName = "",
  initialEmail = "",
}: {
  job?: CheckoutJob | null
  initialName?: string
  initialEmail?: string
}) {
  const router = useRouter()
  const { data: session } = useSession()
  const [currency, setCurrency] = React.useState<Currency>("BDT")
  const [cardNumber, setCardNumber] = React.useState("")
  const [expiry, setExpiry] = React.useState("")
  const [cvc, setCvc] = React.useState("")
  const [country, setCountry] = React.useState(countries[0])
  const [saveInfo, setSaveInfo] = React.useState(false)
  const [isProcessing, setIsProcessing] = React.useState(false)

  const price = formatAmount(currency)
  const accountKey = session?.user?.email ?? "guest"
  const contactName = initialName || session?.user?.name || ""
  const contactEmail = initialEmail || session?.user?.email || ""

  function handleSubmit(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault()

    if (isProcessing) {
      return
    }

    setIsProcessing(true)

    window.setTimeout(() => {
      const sessionId = createSessionId()
      const params = new URLSearchParams({
        session_id: sessionId,
        amount: USD_AMOUNT.toFixed(2),
      })

      if (job) {
        params.set("job_id", job.id)
      }

      router.push(`/checkout/success?${params.toString()}`)
    }, 900)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#08080a] font-inter text-white">
      <header className="px-5 sm:px-10 xl:px-20">
        <div className="flex h-24 w-full max-w-[1152px] items-center justify-between gap-4 px-1 sm:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className="flex size-6 items-center justify-center text-[#a1a1aa] transition-colors hover:text-white"
            >
              <ArrowLeft className="size-[18px]" strokeWidth={2} />
            </button>

            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded bg-[#27272a]"
            >
              <svg
                viewBox="0 0 14 15"
                className="h-[15px] w-[13.5px]"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
              >
                <path d="M1.2 1.1v12.8M12.8 1.1v12.8M1.2 7.5h11.6" />
              </svg>
            </span>
          </div>

          <span className="inline-flex h-[19px] items-center rounded bg-[#1e2329] px-2 text-[11px] leading-[15px] font-bold tracking-[1px] text-white uppercase">
            Sandbox
          </span>
        </div>
      </header>

      <main className="flex-1 px-5 pb-16 sm:px-10 xl:px-20">
        <div className="grid w-full max-w-[1152px] grid-cols-1 items-start gap-10 px-1 sm:px-6 md:grid-cols-2 md:gap-16">
          {/* Order summary */}
          <section aria-labelledby="order-summary-heading">
            <h2
              id="order-summary-heading"
              className="text-[12px] leading-4 font-bold tracking-[1.2px] text-[#a1a1aa] uppercase"
            >
              Choose a currency:
            </h2>

            <div
              role="radiogroup"
              aria-label="Currency"
              className="mt-3 flex gap-4 py-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={currency === "BDT"}
                onClick={() => setCurrency("BDT")}
                className={cn(
                  "flex h-[60px] flex-1 items-center gap-3 rounded-lg px-4 text-left transition-colors",
                  currency === "BDT"
                    ? "border-2 border-white bg-[#27272a]/30"
                    : "border border-[#2e2e33] hover:border-white/25"
                )}
              >
                <Image
                  src="/checkout/flag-bd.png"
                  alt=""
                  width={24}
                  height={16}
                  className="h-4 w-6 rounded-[2px] object-cover"
                />
                <span
                  className={cn(
                    "text-base leading-6 font-semibold",
                    currency === "BDT" ? "text-white" : "text-[#a1a1aa]"
                  )}
                >
                  BDT 2,553.33
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={currency === "USD"}
                onClick={() => setCurrency("USD")}
                className={cn(
                  "flex h-[60px] flex-1 items-center gap-3 rounded-lg px-4 text-left transition-colors",
                  currency === "USD"
                    ? "border-2 border-white bg-[#27272a]/30"
                    : "border border-[#2e2e33] hover:border-white/25"
                )}
              >
                <Image
                  src="/checkout/flag-us.png"
                  alt=""
                  width={24}
                  height={16}
                  className="h-4 w-6 rounded-[2px] object-cover"
                />
                <span
                  className={cn(
                    "text-base leading-6 font-semibold",
                    currency === "USD" ? "text-white" : "text-[#a1a1aa]"
                  )}
                >
                  $20.00
                </span>
              </button>
            </div>

            <p className="mt-3 text-[12px] leading-4 text-[#808089] italic">
              1 USD = 127.6665 BDT
            </p>

            <div className="mt-8 border-t border-[#2e2e33] pt-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg leading-7 font-semibold text-white">
                    {job ? job.title : "Hireloop Pro Plan"}
                  </h3>
                  <p className="text-sm leading-5 text-[#a1a1aa]">
                    {job
                      ? `${job.company} · Application fee`
                      : "Access to all features"}
                  </p>
                  {job ? (
                    <p className="mt-1 text-[12px] leading-4 text-[#808089]">
                      {[job.location, job.workMode, job.type]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>
                <p className="text-lg leading-7 font-semibold whitespace-nowrap text-white">
                  {price}
                </p>
              </div>
            </div>
          </section>

          {/* Payment form */}
          <form onSubmit={handleSubmit} className="min-w-0">
            <button
              type="button"
              onClick={() => handleSubmit()}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#00d66f] text-[#18181b] transition-opacity hover:opacity-90"
            >
              <span className="flex items-center gap-1">
                <Zap className="size-5 fill-current" strokeWidth={0} />
                <span className="text-lg leading-7 font-bold lowercase">
                  link
                </span>
              </span>
              <span aria-hidden className="px-2 text-base opacity-40">
                |
              </span>
              <span className="inline-flex h-[19px] items-center rounded bg-[#2400ff] px-1.5 text-[11px] leading-[15px] font-bold text-white">
                VISA
              </span>
              <span className="text-sm leading-5 font-medium">4242</span>
            </button>

            <div className="my-8 flex items-center gap-4">
              <span aria-hidden className="h-px flex-1 bg-[#2e2e33]" />
              <span className="text-[12px] leading-4 font-bold tracking-[1.2px] text-[#808089]">
                OR
              </span>
              <span aria-hidden className="h-px flex-1 bg-[#2e2e33]" />
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-sm leading-5 font-semibold text-white">
                  Contact information
                </h3>
                <div className="space-y-[4.5px]">
                  <label
                    htmlFor="checkout-email"
                    className="block text-[12px] leading-4 text-[#a1a1aa]"
                  >
                    Email
                  </label>
                  <input
                    key={`email-${contactEmail || accountKey}`}
                    id="checkout-email"
                    type="email"
                    autoComplete="email"
                    defaultValue={contactEmail}
                    placeholder="email@example.com"
                    className={cn(inputClass, "rounded-lg")}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm leading-5 font-semibold text-white">
                  Payment method
                </h3>

                <div className="overflow-hidden rounded-lg border border-[#2e2e33]">
                  <div className="flex h-[53px] items-center gap-2 border-b border-[#2e2e33] bg-[#27272a]/50 px-4">
                    <CreditCard
                      className="size-5 text-[#a1a1aa]"
                      strokeWidth={1.7}
                    />
                    <span className="text-sm leading-5 font-medium text-white">
                      Card
                    </span>
                  </div>

                  <div className="space-y-4 p-4">
                    <div className="space-y-1">
                      <p className="text-[11px] leading-[15px] font-bold tracking-[0.5px] text-[#808089]">
                        CARD INFORMATION
                      </p>

                      <div className="relative">
                        <input
                          aria-label="Card number"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          value={cardNumber}
                          onChange={(event) =>
                            setCardNumber(formatCardNumber(event.target.value))
                          }
                          placeholder="1234 1234 1234 1234"
                          className={inputClass}
                        />
                        <span className="pointer-events-none absolute top-1/2 right-4 flex -translate-y-1/2 items-center gap-1 opacity-70">
                          {cardBrands.map((brand) => (
                            <Image
                              key={brand.name}
                              src={brand.src}
                              alt={brand.name}
                              width={16}
                              height={16}
                              className="size-4 rounded-[2px] object-contain"
                            />
                          ))}
                        </span>
                      </div>

                      <div className="grid grid-cols-2">
                        <input
                          aria-label="Expiration date"
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          value={expiry}
                          onChange={(event) =>
                            setExpiry(formatExpiry(event.target.value))
                          }
                          placeholder="MM / YY"
                          className={inputClass}
                        />
                        <div className="relative">
                          <input
                            aria-label="Security code"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            value={cvc}
                            onChange={(event) =>
                              setCvc(
                                event.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 4)
                              )
                            }
                            placeholder="CVC"
                            className={inputClass}
                          />
                          <ShieldCheck
                            aria-hidden
                            className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-[#71717a]"
                            strokeWidth={1.7}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-[4.5px]">
                      <label
                        htmlFor="checkout-cardholder"
                        className="block text-[11px] leading-[15px] font-bold tracking-[0.5px] text-[#808089]"
                      >
                        CARDHOLDER NAME
                      </label>
                      <input
                        key={`cardholder-${contactName || accountKey}`}
                        id="checkout-cardholder"
                        autoComplete="cc-name"
                        defaultValue={contactName}
                        placeholder="Full name on card"
                        className={cn(inputClass, "rounded-lg")}
                      />
                    </div>

                    <div className="space-y-[4.5px]">
                      <label
                        htmlFor="checkout-country"
                        className="block text-[11px] leading-[15px] font-bold tracking-[0.5px] text-[#808089]"
                      >
                        COUNTRY OR REGION
                      </label>
                      <div className="relative">
                        <span className="pointer-events-none absolute top-1/2 left-4 flex -translate-y-1/2 items-center">
                          <Image
                            src="/checkout/flag-bd.png"
                            alt=""
                            width={24}
                            height={24}
                            className="size-6 rounded-[2px] object-cover"
                          />
                        </span>
                        <select
                          id="checkout-country"
                          value={country}
                          onChange={(event) => setCountry(event.target.value)}
                          className={cn(
                            inputClass,
                            "appearance-none rounded-lg pr-12 pl-[46px] text-white"
                          )}
                        >
                          {countries.map((option) => (
                            <option
                              key={option}
                              value={option}
                              className="bg-[#1b1b1c]"
                            >
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          aria-hidden
                          className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-[#71717a]"
                          strokeWidth={1.8}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#2e2e33] px-4 py-4">
                <input
                  type="checkbox"
                  checked={saveInfo}
                  onChange={(event) => setSaveInfo(event.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className={cn(
                    "mt-1 flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                    saveInfo
                      ? "border-[#5c53fe] bg-[#5c53fe]"
                      : "border-[#2e2e33] bg-[#1b1b1c]",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#5c53fe]"
                  )}
                >
                  {saveInfo ? (
                    <Check className="size-3.5 text-white" strokeWidth={3} />
                  ) : null}
                </span>
                <span className="space-y-1">
                  <span className="block text-sm leading-5 font-semibold text-white">
                    Save my information for faster checkout
                  </span>
                  <span className="block text-[12px] leading-[19.5px] text-[#808089]">
                    Pay securely on this site and everywhere Link is accepted.
                  </span>
                </span>
              </label>

              <button
                type="submit"
                disabled={isProcessing}
                className="flex h-[60px] w-full items-center justify-center gap-2 rounded-lg bg-[#0070e0] text-lg font-bold text-white transition-colors hover:bg-[#0a7ceb] disabled:cursor-wait disabled:opacity-80"
              >
                {isProcessing ? (
                  <>
                    <Loader2 aria-hidden className="size-5 animate-spin" />
                    Processing…
                  </>
                ) : (
                  "Pay"
                )}
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer className="border-t border-[#2e2e33] px-5 py-12 sm:px-10 xl:px-20">
        <div className="w-full max-w-[1152px] px-1 text-center sm:px-6">
          <p className="text-[12px] leading-4 font-medium text-[#808089]">
            Powered by Stripe
          </p>
          <div className="mt-6 flex items-center justify-center gap-6 text-[11px] leading-[16.5px] font-medium text-[#808089]">
            <span>Terms</span>
            <span>Privacy</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
