import Image from "next/image"

import { cn } from "@/lib/utils"

const companyLogos = [
  { alias: "google", src: "/company-logos/google.png" },
  { alias: "microsoft", src: "/company-logos/microsoft.png" },
  { alias: "apple", src: "/company-logos/apple.png" },
  { alias: "amazon", src: "/company-logos/amazon.png" },
  { alias: "meta", src: "/company-logos/meta.png" },
  { alias: "netflix", src: "/company-logos/netflix.png" },
  { alias: "nvidia", src: "/company-logos/nvidia.png" },
  { alias: "spotify", src: "/company-logos/spotify.png" },
  { alias: "tesla", src: "/company-logos/tesla.png" },
  { alias: "uber", src: "/company-logos/uber.png" },
  { alias: "airbnb", src: "/company-logos/airbnb.png" },
  { alias: "adobe", src: "/company-logos/adobe.png" },
]

export function getCompanyLogoSrc(company: string) {
  const normalized = company.toLowerCase()

  return (
    companyLogos.find((logo) => normalized.includes(logo.alias))?.src ?? null
  )
}

export function CompanyLogo({
  company,
  className,
}: {
  company: string
  className?: string
}) {
  const src = getCompanyLogoSrc(company)
  const initials =
    company
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "H"

  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-white/[0.04]",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          width={40}
          height={40}
          className="size-full object-contain p-1.5"
        />
      ) : (
        <span className="flex size-full items-center justify-center bg-[linear-gradient(135deg,#5c53fe,#dc02ce)] font-inter text-[11px] font-semibold text-white">
          {initials}
        </span>
      )}
    </span>
  )
}
