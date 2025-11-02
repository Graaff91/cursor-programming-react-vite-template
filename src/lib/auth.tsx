import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type UserOption = {
  id: string
  name: string
}

export const USER_OPTIONS: UserOption[] = [
  { id: 'olga', name: 'Olga Meulenbroeks' },
  { id: 'pleun', name: 'Pleun de Wert' },
]

type User = {
  id: string
  name: string
}

type AuthContextValue = {
  user: User | null
  login: (userId: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  userOptions: UserOption[]
}

const AuthContext = createContext<AuthContextValue | null>(null)

// Hash password using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

// Pre-computed password hashes using SHA-256
// In production, these would be stored securely in an encrypted database
// Passwords: "Olga" and "Pleun"
const PASSWORD_HASHES: Record<string, string> = {
  olga: '9c2d29850e7fd884c19b3ef48a01b82c0a88854082ad150056ac770dcbeee05c', // SHA-256 of "Olga"
  pleun: 'e76715e0d798d4bee053ebae6bf12e9592770161f1d19a1685064b7b414fb826', // SHA-256 of "Pleun"
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    // Check localStorage for persisted session
    const saved = localStorage.getItem('auth_user')
    return saved ? JSON.parse(saved) : null
  })

  const login = async (userId: string, password: string) => {
    if (!userId || !password) {
      throw new Error('User and password are required')
    }

    // Find user option
    const userOption = USER_OPTIONS.find(u => u.id === userId)
    if (!userOption) {
      throw new Error('Invalid user selected')
    }

    // Hash the provided password
    const passwordHash = await hashPassword(password)
    
    // Get expected hash for this user from secure storage
    const expectedHash = PASSWORD_HASHES[userId]
    
    if (!expectedHash) {
      throw new Error('User configuration error')
    }

    // Verify password against stored hash
    if (passwordHash !== expectedHash) {
      throw new Error('Incorrect password')
    }

    // Authentication successful
    const newUser: User = { id: userOption.id, name: userOption.name }
    setUser(newUser)
    localStorage.setItem('auth_user', JSON.stringify(newUser))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('auth_user')
  }

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isAuthenticated: user !== null,
      userOptions: USER_OPTIONS,
    }),
    [user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}

