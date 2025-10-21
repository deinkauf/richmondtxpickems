import { customAlphabet } from 'nanoid'

// Generate a unique invite code (8 characters, URL-safe)
const nanoid = customAlphabet('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', 8)

export function generateInviteCode(): string {
  return nanoid()
}

// Calculate invite expiration (default 7 days from now)
export function getInviteExpiration(days: number = 7): Date {
  const expiration = new Date()
  expiration.setDate(expiration.getDate() + days)
  return expiration
}
