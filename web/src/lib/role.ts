export type Role = 'seller' | 'buyer'

const KEY = 'craftgenie_role_v1'

export function getRole(): Role | null {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'seller' || value === 'buyer' ? value : null
  } catch {
    return null
  }
}

export function setRole(role: Role) {
  try {
    localStorage.setItem(KEY, role)
  } catch {
    // Storage is not available. Keep the role in memory only.
  }
}

export function roleHome(role: Role) {
  return role === 'buyer' ? '/marketplace' : '/home'
}
