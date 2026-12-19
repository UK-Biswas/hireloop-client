"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { LogOut, Menu, X } from "lucide-react"

import logo from "@/app/images/logo.png"
import { authClient, useSession } from "@/lib/auth-client"

const navItems = [
  { label: "Browse Jobs", href: "/browse-jobs" },
  { label: "Company", href: "/#company" },
  { label: "Pricing", href: "/#pricing" },
]

export function PublicHeader() {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [isSigningOut, setIsSigningOut] = React.useState(false)

  const user = session?.user
  const displayName = user?.name?.trim() || user?.email?.split("@")[0] || "You"
  const dashboardHref = user?.role
    ? `/dashboard/${user.role}`
    : "/dashboard/seeker"

  async function handleSignOut() {
    setIsSigningOut(true)

    try {
      await authClient.signOut()
      router.refresh()
    } finally {
      setIsSigningOut(false)
      setMenuOpen(false)
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#08080a]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <Link href="/" aria-label="HireLoop home" className="shrink-0">
          <Image
            src={logo}
            alt="HireLoop"
            width={154}
            height={44}
            priority
            className="h-8 w-auto sm:h-9"
          />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="font-manrope text-sm font-medium text-white/65 transition-colors hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          {isPending ? (
            <span
              aria-hidden
              className="h-8 w-32 animate-pulse rounded-lg bg-white/[0.06]"
            />
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className="font-manrope text-sm font-medium text-white/65 transition-colors hover:text-white"
              >
                Dashboard
              </Link>
              <span
                title={displayName}
                className="flex size-8 items-center justify-center rounded-full bg-[linear-gradient(135deg,#5c53fe,#dc02ce)] font-manrope text-xs font-semibold text-white"
              >
                {displayName.charAt(0).toUpperCase()}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                aria-label="Sign out"
                className="flex size-8 items-center justify-center rounded-lg border border-white/[0.1] text-white/60 transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut className="size-3.5" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="font-manrope text-sm font-medium text-white/65 transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-[#5c53fe] px-4 font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#6a62ff]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          className="flex size-9 items-center justify-center rounded-lg border border-white/[0.1] text-white md:hidden"
        >
          {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-white/[0.06] bg-[#08080a] px-5 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-2 py-2.5 font-manrope text-sm font-medium text-white/75 transition-colors hover:bg-white/[0.04] hover:text-white"
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 h-px bg-white/[0.06]" />

            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-2 py-2.5 font-manrope text-sm font-medium text-white/75 transition-colors hover:bg-white/[0.04] hover:text-white"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="rounded-lg px-2 py-2.5 text-left font-manrope text-sm font-medium text-white/75 transition-colors hover:bg-white/[0.04] hover:text-white disabled:opacity-50"
                >
                  {isSigningOut ? "Signing out..." : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-2 py-2.5 font-manrope text-sm font-medium text-white/75 transition-colors hover:bg-white/[0.04] hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 inline-flex h-9 items-center justify-center rounded-lg bg-[#5c53fe] px-4 font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#6a62ff]"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
