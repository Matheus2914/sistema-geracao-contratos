"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Menu, Home, Moon, Sun, LogOut, User } from "lucide-react"
import { getCurrentUser, logout } from "@/lib/auth"

export function Header() {
  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<any>(null)
  const { theme, setTheme, resolvedTheme } = useTheme()
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
    const currentUser = getCurrentUser()
    setUser(currentUser)
  }, [])

  const toggleTheme = () => {
    console.log("[v0] Current theme:", theme)
    console.log("[v0] Resolved theme:", resolvedTheme)
    const currentTheme = resolvedTheme || theme || "light"
    const newTheme = currentTheme === "dark" ? "light" : "dark"
    console.log("[v0] Setting theme to:", newTheme)
    setTheme(newTheme)
  }

  const handleLogout = () => {
    console.log("[v0] Logging out user...")
    logout()
    console.log("[v0] Redirecting to login page...")
    window.location.href = "/login"
  }

  const isDark = mounted && (resolvedTheme === "dark" || (!resolvedTheme && theme === "dark"))

  return (
    <header className="fixed top-0 right-0 z-50 p-6">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="default"
            size="icon"
            className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90 shadow-lg"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56 bg-background/100 backdrop-blur-none border border-border shadow-lg"
        >
          {user && (
            <>
              <div className="px-2 py-1.5 text-sm">
                <div className="flex items-center">
                  <User className="mr-2 h-4 w-4" />
                  <div>
                    <p className="font-medium">{user.name}</p>
                  </div>
                </div>
              </div>
              <DropdownMenuSeparator />
            </>
          )}

          <DropdownMenuItem asChild>
            <Link href="/" className="flex items-center">
              <Home className="mr-2 h-4 w-4" />
              Início
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={toggleTheme}>
            {isDark ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
            Alternar Tema
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
