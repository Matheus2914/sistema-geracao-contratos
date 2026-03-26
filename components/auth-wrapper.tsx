"use client"

import type React from "react"

import { usePathname } from "next/navigation"
import { AuthGuard } from "./auth-guard"

interface AuthWrapperProps {
  children: React.ReactNode
}

export function AuthWrapper({ children }: AuthWrapperProps) {
  const pathname = usePathname()

  // Don't protect login page
  if (pathname === "/login") {
    return <>{children}</>
  }

  // Protect all other pages
  return <AuthGuard>{children}</AuthGuard>
}
