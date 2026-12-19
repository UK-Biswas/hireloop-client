import { PaymentCancelView } from "@/components/public/payment-cancel-view"
import { fetchJobs } from "@/lib/jobs-api"

export const metadata = {
  title: "Payment Cancelled — HireLoop",
  description: "Your HireLoop checkout was cancelled and no payment was taken.",
}

type SearchParams = { [key: string]: string | string[] | undefined }

function getSingle(value: string | string[] | undefined) {
  const single = Array.isArray(value) ? value[0] : value

  return single?.trim() ?? ""
}

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const jobId = getSingle(params.job_id)

  let job = null

  if (jobId) {
    try {
      const jobs = await fetchJobs()
      job = jobs.find((candidate) => candidate.id === jobId) ?? null
    } catch {
      job = null
    }
  }

  return (
    <PaymentCancelView
      job={
        job
          ? {
              id: job.id,
              title: job.title,
              company: job.company,
            }
          : null
      }
    />
  )
}
