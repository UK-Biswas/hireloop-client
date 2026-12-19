"use client"

import type { ComponentPropsWithoutRef } from "react"
import { useRouter } from "next/navigation"

import { scrollToSection } from "@/lib/scroll-to-section"

type SectionLinkProps = Omit<ComponentPropsWithoutRef<"button">, "onClick"> & {
  sectionId: string
}

export function SectionLink({
  sectionId,
  children,
  ...props
}: SectionLinkProps) {
  const router = useRouter()

  function handleClick() {
    if (document.getElementById(sectionId)) {
      scrollToSection(sectionId)
      return
    }

    // The section lives on the home page, so send visitors there when they
    // click the link from another route such as the browse jobs page.
    router.push(`/#${sectionId}`)
  }

  return (
    <button {...props} type="button" onClick={handleClick}>
      {children}
    </button>
  )
}
