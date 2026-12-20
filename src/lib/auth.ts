export interface Account {
  id: string
  username: string
  passwordHash: string
  createdAt: number
}

export interface SessionUser {
  id: string
  username: string
}

const ACCOUNTS_KEY = 'pixel-quiz-accounts'
const SESSION_KEY = 'pixel-quiz-session'

function readAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Account[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeAccounts(accounts: Account[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase()
}

export function validateUsername(raw: string): string | null {
  const username = raw.trim()
  if (username.length < 3) return 'Username needs at least 3 characters.'
  if (username.length > 20) return 'Username must be 20 characters or fewer.'
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return 'Use letters, numbers, or underscores only.'
  }
  return null
}

export function validatePassword(password: string): string | null {
  if (password.length < 6) return 'Password needs at least 6 characters.'
  if (password.length > 72) return 'Password is too long.'
  return null
}

export async function signUp(
  usernameRaw: string,
  password: string,
): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const usernameError = validateUsername(usernameRaw)
  if (usernameError) return { ok: false, error: usernameError }
  const passwordError = validatePassword(password)
  if (passwordError) return { ok: false, error: passwordError }

  const username = usernameRaw.trim()
  const key = normalizeUsername(username)
  const accounts = readAccounts()
  if (accounts.some((a) => normalizeUsername(a.username) === key)) {
    return { ok: false, error: 'That username is already taken.' }
  }

  const account: Account = {
    id: crypto.randomUUID(),
    username,
    passwordHash: await hashPassword(password),
    createdAt: Date.now(),
  }
  writeAccounts([...accounts, account])

  const user = { id: account.id, username: account.username }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return { ok: true, user }
}

export async function logIn(
  usernameRaw: string,
  password: string,
): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const username = usernameRaw.trim()
  if (!username || !password) {
    return { ok: false, error: 'Enter your username and password.' }
  }

  const accounts = readAccounts()
  const account = accounts.find(
    (a) => normalizeUsername(a.username) === normalizeUsername(username),
  )
  if (!account) return { ok: false, error: 'No account found with that username.' }

  const hash = await hashPassword(password)
  if (hash !== account.passwordHash) {
    return { ok: false, error: 'Wrong password. Try again.' }
  }

  const user = { id: account.id, username: account.username }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return { ok: true, user }
}

/** Local-only reset — no email. Sets a new password for an existing username. */
export async function resetPassword(
  usernameRaw: string,
  newPassword: string,
): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  const username = usernameRaw.trim()
  if (!username) return { ok: false, error: 'Enter your username.' }
  const passwordError = validatePassword(newPassword)
  if (passwordError) return { ok: false, error: passwordError }

  const accounts = readAccounts()
  const index = accounts.findIndex(
    (a) => normalizeUsername(a.username) === normalizeUsername(username),
  )
  if (index < 0) return { ok: false, error: 'No account found with that username.' }

  const account = accounts[index]!
  const next: Account = {
    ...account,
    passwordHash: await hashPassword(newPassword),
  }
  const updated = [...accounts]
  updated[index] = next
  writeAccounts(updated)

  const user = { id: next.id, username: next.username }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return { ok: true, user }
}

export function logOut() {
  localStorage.removeItem(SESSION_KEY)
}

export function loadSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SessionUser
    if (!parsed?.id || !parsed?.username) return null
    return parsed
  } catch {
    return null
  }
}
