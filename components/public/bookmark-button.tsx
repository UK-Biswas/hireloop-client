"use client"

import { Bookmark } from "lucide-react"

import {
  toggleSavedJob,
  useSavedJobIds,
} from "@/app/components/dashboard/seeker-jobs-data"
import { cn } from "@/lib/utils"

export function BookmarkButton({
  id,
  title,
  className,
}: {
  id: string
  title: string
  className?: string
}) {
  const savedIds = useSavedJobIds()
  const isSaved = savedIds.includes(id)

  return (
    <button
      type="button"
      onClick={() => toggleSavedJob(id)}
      aria-label={isSaved ? `Remove ${title} from saved jobs` : `Save ${title}`}
      aria-pressed={isSaved}
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
        isSaved
          ? "border-[#5c53fe]/50 bg-[#5c53fe]/15 text-[#c7c3ff]"
          : "border-white/[0.08] bg-white/[0.02] text-[#8a8d94] hover:border-white/20 hover:text-white",
        className
      )}
    >
      <Bookmark className={cn("size-3.5", isSaved && "fill-current")} />
    </button>
  )
}
