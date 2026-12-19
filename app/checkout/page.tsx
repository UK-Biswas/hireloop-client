import { CheckoutView } from "@/components/public/checkout-view"
import { fetchJobs } from "@/lib/jobs-api"

export const metadata = {
  title: "Checkout — HireLoop",
  description: "Complete your payment securely with Stripe.",
}

type SearchParams = { [key: string]: string | string[] | undefined }

function getSingle(value: string | string[] | undefined) {
  const single = Array.isArray(value) ? value[0] : value

  return single?.trim() ?? ""
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const jobId = getSingle(params.job_id)
  const name = getSingle(params.name)
  const email = getSingle(params.email)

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
    <CheckoutView
      job={
        job
          ? {
              id: job.id,
              title: job.title,
              company: job.company,
              location: job.location,
              type: job.type,
              workMode: job.workMode,
              salary: job.salary,
            }
          : null
      }
      initialName={name}
      initialEmail={email}
    />
  )
}
