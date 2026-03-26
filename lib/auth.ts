export interface User {
  id: string
  name: string
  email: string
  createdAt: string
  hasChangedPassword: boolean
  password: string
  permissionLevel: "full" | "limited" | "intermediate" | "final_stage"
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

const AUTH_STORAGE_KEY = "rinnovare_auth"
const USERS_STORAGE_KEY = "rinnovare_users"
const DEFAULT_PASSWORD = "RINN1234"

const FULL_ACCESS_EMPLOYEES = ["RAFAEL", "LUIS", "RONALDO", "GABRIEL", "BIANCA", "MATHEUS", "FABIO"]

const INTERMEDIATE_ACCESS_EMPLOYEES: string[] = []

const FINAL_STAGE_EMPLOYEES = ["JAQUELINE", "CECILIA"]

const LIMITED_ACCESS_EMPLOYEES = ["NAYARA", "VITOR", "LEONARDO", "RAMIRO", "VALDECIR"]

const VALID_EMPLOYEES = [
  ...FULL_ACCESS_EMPLOYEES,
  ...INTERMEDIATE_ACCESS_EMPLOYEES,
  ...FINAL_STAGE_EMPLOYEES,
  ...LIMITED_ACCESS_EMPLOYEES,
]

export function getStoredAuth(): AuthState {
  if (typeof window === "undefined") {
    return { user: null, isAuthenticated: false }
  }

  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error("Error reading auth from storage:", error)
  }

  return { user: null, isAuthenticated: false }
}

export function setStoredAuth(authState: AuthState): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authState))
  } catch (error) {
    console.error("Error saving auth to storage:", error)
  }
}

export function getStoredUsers(): User[] {
  if (typeof window === "undefined") return []

  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error("Error reading users from storage:", error)
  }

  return []
}

export function setStoredUsers(users: User[]): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
  } catch (error) {
    console.error("Error saving users to storage:", error)
  }
}

export function login(name: string, password: string): { user: User | null; needsPasswordChange: boolean } {
  const normalizedName = name.toUpperCase().trim()
  if (!VALID_EMPLOYEES.includes(normalizedName)) {
    return { user: null, needsPasswordChange: false }
  }

  const users = getStoredUsers()
  console.log("[v0] Login - Current users in storage:", users.length)

  // Check if user exists by name
  let user = users.find((u) => u.name.toUpperCase() === normalizedName)

  // If user doesn't exist, create new user with default password
  if (!user) {
    if (password !== DEFAULT_PASSWORD) {
      return { user: null, needsPasswordChange: false }
    }

    let permissionLevel: "full" | "limited" | "intermediate" | "final_stage" = "limited"
    if (FULL_ACCESS_EMPLOYEES.includes(normalizedName)) {
      permissionLevel = "full"
    } else if (INTERMEDIATE_ACCESS_EMPLOYEES.includes(normalizedName)) {
      permissionLevel = "intermediate"
    } else if (FINAL_STAGE_EMPLOYEES.includes(normalizedName)) {
      permissionLevel = "final_stage"
    }

    user = {
      id: Date.now().toString(),
      name: normalizedName,
      email: `${normalizedName.toLowerCase().replace(/\s+/g, "")}@rinnovare.com`,
      createdAt: new Date().toISOString(),
      hasChangedPassword: false,
      password: DEFAULT_PASSWORD,
      permissionLevel,
    }

    users.push(user)
    setStoredUsers(users)
    console.log("[v0] Created new user:", user.name, "with ID:", user.id)

    // Verify the user was saved
    const verifyUsers = getStoredUsers()
    console.log("[v0] Verification - Users after save:", verifyUsers.length)
    console.log(
      "[v0] Verification - User IDs:",
      verifyUsers.map((u) => u.id),
    )
  } else {
    // Check password for existing user
    if (user.password !== password) {
      return { user: null, needsPasswordChange: false }
    }
    console.log("[v0] Found existing user:", user.name, "with ID:", user.id)
  }

  // Set authentication
  const authState: AuthState = {
    user,
    isAuthenticated: true,
  }

  setStoredAuth(authState)
  console.log("[v0] Authentication set for user:", user.name)
  return { user, needsPasswordChange: !user.hasChangedPassword }
}

export function logout(): void {
  setStoredAuth({ user: null, isAuthenticated: false })
}

export function getCurrentUser(): User | null {
  const auth = getStoredAuth()
  return auth.isAuthenticated ? auth.user : null
}

export function changePassword(userId: string, newPassword: string): boolean {
  console.log("[v0] changePassword called with userId:", userId)

  const users = getStoredUsers()
  console.log("[v0] Total users in storage:", users.length)
  console.log(
    "[v0] User IDs in storage:",
    users.map((u) => u.id),
  )

  const userIndex = users.findIndex((u) => u.id === userId)
  console.log("[v0] User index found:", userIndex)

  if (userIndex === -1) {
    console.log("[v0] User not found in storage")
    const currentAuth = getStoredAuth()
    if (currentAuth.user && currentAuth.user.id === userId) {
      console.log("[v0] User exists in auth but not in storage, recreating...")
      const updatedUser = {
        ...currentAuth.user,
        password: newPassword,
        hasChangedPassword: true,
      }

      const newUsers = [updatedUser]
      setStoredUsers(newUsers)
      setStoredAuth({
        ...currentAuth,
        user: updatedUser,
      })
      console.log("[v0] User recreated and password changed successfully")
      return true
    }
    return false
  }

  users[userIndex] = {
    ...users[userIndex],
    password: newPassword,
    hasChangedPassword: true,
  }

  console.log("[v0] Updated user:", users[userIndex])
  setStoredUsers(users)

  // Update current auth state
  const currentAuth = getStoredAuth()
  if (currentAuth.user && currentAuth.user.id === userId) {
    setStoredAuth({
      ...currentAuth,
      user: users[userIndex],
    })
    console.log("[v0] Updated current auth state")
  }

  console.log("[v0] Password change successful")
  return true
}

export function resetAllPasswords(): void {
  if (typeof window === "undefined") return

  try {
    localStorage.removeItem(USERS_STORAGE_KEY)
    localStorage.removeItem(AUTH_STORAGE_KEY)

    // Also clear any contract-related data that might reference old user IDs
    const keys = Object.keys(localStorage)
    keys.forEach((key) => {
      if (key.startsWith("rinnovare_")) {
        localStorage.removeItem(key)
      }
    })

    console.log("[v0] All passwords and user data have been reset to default (RINN1234)")

    window.location.reload()
  } catch (error) {
    console.error("Error resetting passwords:", error)
  }
}

export function getAllowedStatuses(user: User | null): string[] {
  if (!user) return []

  if (user.permissionLevel === "full") {
    return ["medicao", "revisao", "assinatura", "compra", "comprados", "entrega", "montagem", "finalizado"]
  } else if (user.permissionLevel === "intermediate") {
    return ["medicao", "revisao", "assinatura", "compra", "comprados"]
  } else if (user.permissionLevel === "final_stage") {
    return ["entrega", "montagem", "finalizado"]
  } else {
    return ["medicao", "revisao", "assinatura"]
  }
}
