import { headers } from "next/headers"

import { UpgradeView } from "@/components/public/upgrade-view"
import { fetchApplicationUsage } from "@/lib/applications-api"
import { auth } from "@/lib/auth"
import { fetchJobPostingUsage } from "@/lib/jobs-api"
import type { PremiumUsage } from "@/components/public/upgrade-view"

export const metadata = {
  title: "Upgrade to Premium — HireLoop",
  description: "Unlock unlimited job applications with HireLoop Premium.",
}

type SearchParams = { [key: string]: string | string[] | undefined }

function getSingle(value: string | string[] | undefined) {
  const single = Array.isArray(value) ? value[0] : value

  return single?.trim() ?? ""
}

export default async function UpgradePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null)

  const mode = getSingle(params.for) === "recruiter" ? "recruiter" : "seeker"
  let usage: PremiumUsage | null = null

  if (session?.user?.id) {
    try {
      usage =
        mode === "recruiter"
          ? await fetchJobPostingUsage(session.user.id)
          : await fetchApplicationUsage(session.user.id)
    } catch {
      usage = null
    }
  }

  return (
    <UpgradeView
      mode={mode}
      usage={usage}
      isSignedIn={Boolean(session?.user)}
      canceled={getSingle(params.canceled) === "1"}
      error={getSingle(params.error)}
    />
  )
}
