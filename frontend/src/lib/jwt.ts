import type { DecodedJwtClaims } from '@/types/pulse'

/**
 * Decode a JWT payload without verifying its signature (signature is validated by API Gateway).
 */
export function decodeJwtPayload(token: string): DecodedJwtClaims | null {
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join('')
    )
    return JSON.parse(json) as DecodedJwtClaims
  } catch {
    return null
  }
}

export function isJwtExpired(token: string): boolean {
  const claims = decodeJwtPayload(token)
  if (!claims?.exp) return false
  return Date.now() >= claims.exp * 1000
}
