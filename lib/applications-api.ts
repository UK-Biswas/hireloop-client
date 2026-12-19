const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"

/** Number of applications a free account can submit. */
export const FREE_APPLICATION_LIMIT = 2

export type ApplicationUsage = {
  userId: string
  isPremium: boolean
  used: number
  limit: number
  remaining: number | null
  canApply: boolean
}

export type SubmitApplicationInput = {
  userId: string
  jobId: string
  jobTitle?: string
  jobCompany?: string
  applicantName?: string
  email?: string
  phone?: string
  note?: string
  resumeName?: string
}

export type SubmitApplicationResult = {
  success: boolean
  alreadyApplied?: boolean
  requiresPremium?: boolean
  message?: string
  application?: Record<string, unknown>
  usage?: ApplicationUsage
}

export async function fetchApplicationUsage(
  userId: string
): Promise<ApplicationUsage> {
  const response = await fetch(
    `${API_BASE_URL}/applications/usage?userId=${encodeURIComponent(userId)}`,
    { cache: "no-store" }
  )

  if (!response.ok) {
    throw new Error("Unable to load your application usage.")
  }

  return response.json()
}

export type RecruiterApplicationJob = {
  _id?: string
  title?: string
  company?: string
  location?: string
  type?: string
  workMode?: string
  status?: string
}

export type RecruiterApplicationApplicant = {
  name?: string
  email?: string
  image?: string | null
}

export type ApplicationScheduleKey =
  | "screening"
  | "interview"
  | "offer"
  | "hired"
  | "rejected"

export type ApplicationSchedule = Partial<
  Record<ApplicationScheduleKey, string | null>
>

export type StageOutcomeKey = "screening" | "interview" | "offer"
export type StageAttendance = "pending" | "attended" | "no-show"
export type StageResult = "pending" | "passed" | "failed"

export type StageOutcome = {
  attended?: StageAttendance
  passed?: StageResult
  updatedAt?: string
}

export type StageOutcomes = Partial<Record<StageOutcomeKey, StageOutcome>>

/**
 * An application as returned by `GET /applications?recruiterId=...` or
 * `GET /applications?userId=...`. The API joins the related job (and the
 * applicant's profile for the recruiter view).
 */
export type RecruiterApplicationRecord = {
  _id: string
  userId: string
  jobId: string
  jobTitle?: string
  jobCompany?: string
  applicantName?: string
  email?: string
  phone?: string
  note?: string
  resumeName?: string
  status?: string
  plan?: string
  schedule?: ApplicationSchedule | null
  outcomes?: StageOutcomes | null
  rejectedAt?: string
  createdAt?: string
  updatedAt?: string
  job?: RecruiterApplicationJob | null
  applicant?: RecruiterApplicationApplicant | null
}

export async function fetchRecruiterApplications(
  recruiterId: string
): Promise<RecruiterApplicationRecord[]> {
  const response = await fetch(
    `${API_BASE_URL}/applications?recruiterId=${encodeURIComponent(recruiterId)}`,
    { cache: "no-store" }
  )

  if (!response.ok) {
    throw new Error("Unable to load applications.")
  }

  return response.json()
}

export async function fetchUserApplications(
  userId: string
): Promise<RecruiterApplicationRecord[]> {
  const response = await fetch(
    `${API_BASE_URL}/applications?userId=${encodeURIComponent(userId)}`,
    { cache: "no-store" }
  )

  if (!response.ok) {
    throw new Error("Unable to load your applications.")
  }

  return response.json()
}

async function patchApplication(
  applicationId: string,
  recruiterId: string,
  patch: {
    status?: string
    schedule?: ApplicationSchedule
    outcomes?: StageOutcomes
  }
): Promise<RecruiterApplicationRecord> {
  const response = await fetch(
    `${API_BASE_URL}/applications/${encodeURIComponent(applicationId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...patch, recruiterId }),
      cache: "no-store",
    }
  )

  const data = (await response.json().catch(() => null)) as
    | RecruiterApplicationRecord
    | { message?: string }
    | null

  if (!response.ok || !data) {
    throw new Error(
      (data as { message?: string } | null)?.message ??
        "Unable to update the application."
    )
  }

  return data as RecruiterApplicationRecord
}

export async function updateApplicationStatus(
  applicationId: string,
  status: string,
  recruiterId: string
): Promise<RecruiterApplicationRecord> {
  return patchApplication(applicationId, recruiterId, { status })
}

export async function updateApplicationSchedule(
  applicationId: string,
  schedule: ApplicationSchedule,
  recruiterId: string
): Promise<RecruiterApplicationRecord> {
  return patchApplication(applicationId, recruiterId, { schedule })
}

export async function updateApplicationOutcomes(
  applicationId: string,
  outcomes: StageOutcomes,
  recruiterId: string
): Promise<RecruiterApplicationRecord> {
  return patchApplication(applicationId, recruiterId, { outcomes })
}

export async function updateApplicationRecord(
  applicationId: string,
  patch: {
    status?: string
    schedule?: ApplicationSchedule
    outcomes?: StageOutcomes
  },
  recruiterId: string
): Promise<RecruiterApplicationRecord> {
  return patchApplication(applicationId, recruiterId, patch)
}

export async function submitApplication(
  input: SubmitApplicationInput
): Promise<SubmitApplicationResult> {
  const response = await fetch(`${API_BASE_URL}/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    cache: "no-store",
  })

  const data = (await response.json().catch(() => null)) as
    | SubmitApplicationResult
    | null

  // A free user who already used both applications gets a 403 with
  // requiresPremium: true. It is an expected response, not a crash.
  if (response.status === 403 && data?.requiresPremium) {
    return data
  }

  if (!response.ok || !data) {
    throw new Error(data?.message ?? "Unable to submit the application.")
  }

  return data
}
