import Link from "next/link"
import { ArrowLeft, RotateCcw, X } from "lucide-react"

import { PublicHeader } from "./public-header"

export type CancelledJob = {
  id: string
  title: string
  company: string
}

export function PaymentCancelView({ job }: { job: CancelledJob | null }) {
  const retryHref = job
    ? `/browse-jobs/${encodeURIComponent(job.id)}/checkout`
    : "/browse-jobs"
  const backHref = job
    ? `/browse-jobs/${encodeURIComponent(job.id)}`
    : "/browse-jobs"

  return (
    <div className="min-h-svh bg-[#08080a] text-white">
      <PublicHeader />

      <main className="relative flex justify-center overflow-hidden px-5 py-12 sm:px-10 sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/3 left-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/10 blur-[120px]"
        />

        <section className="relative w-full max-w-[520px] rounded-3xl border border-white/10 bg-[#141418] px-6 pt-10 pb-10 text-center shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] sm:px-10">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-500/15">
            <X className="size-8 text-rose-400" strokeWidth={3} />
          </div>

          <span className="mt-4 inline-flex items-center rounded-[4px] border border-rose-400/20 bg-rose-400/10 px-2.5 py-1 font-inter text-[11px] leading-4 font-medium tracking-[0.16em] text-rose-300 uppercase">
            Payment cancelled
          </span>

          <h1 className="mt-4 font-manrope text-[24px] leading-8 font-semibold tracking-[-0.01em] text-white">
            No payment was taken
          </h1>

          <p className="mt-3 font-inter text-sm leading-6 text-[#9ca3af]">
            Your checkout was cancelled before the payment was completed, so
            nothing was charged to your card.
            {job ? (
              <>
                {" "}
                You can restart the application for{" "}
                <span className="font-semibold text-white">
                  {job.title}
                </span> at{" "}
                <span className="font-semibold text-white">{job.company}</span>{" "}
                whenever you are ready.
              </>
            ) : (
              " You can restart the checkout whenever you are ready."
            )}
          </p>

          <div className="mt-8 flex flex-col gap-2.5">
            <Link
              href={retryHref}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-6 font-inter text-sm font-semibold text-black transition-colors hover:bg-white/90"
            >
              <RotateCcw className="size-4" />
              Try checkout again
            </Link>

            <Link
              href={backHref}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 font-inter text-sm font-medium text-[#c4c7c8] transition-colors hover:border-white/25 hover:text-white"
            >
              <ArrowLeft className="size-4" />
              {job ? "Back to job" : "Browse jobs"}
            </Link>
          </div>

          <p className="mt-5 font-inter text-[11px] leading-5 text-[#6e6e78]">
            Still seeing a pending charge? Contact your bank — cancelled
            checkouts are released within a few business days.
          </p>
        </section>
      </main>
    </div>
  )
}
