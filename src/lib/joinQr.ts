import QRCode from 'qrcode'
import { normalizeCode } from './codes'

const JOIN_PARAM = 'join'

export async function getShareOrigin(): Promise<string> {
  const { protocol, hostname, port } = window.location
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return window.location.origin
  }

  try {
    const res = await fetch('/__lan')
    if (res.ok) {
      const data = (await res.json()) as { lan?: string | null; port?: number }
      if (data.lan) {
        const p = port || String(data.port || 5173)
        return `${protocol}//${data.lan}:${p}`
      }
    }
  } catch {
    // fall through
  }

  return window.location.origin
}

export async function joinUrlForCode(code: string): Promise<string> {
  const origin = await getShareOrigin()
  const url = new URL(origin)
  url.search = ''
  url.hash = ''
  url.searchParams.set(JOIN_PARAM, normalizeCode(code))
  return url.toString()
}

export function parseJoinPayload(raw: string): string | null {
  const text = raw.trim()
  if (!text) return null

  try {
    const url = new URL(text)
    const fromParam = url.searchParams.get(JOIN_PARAM)
    if (fromParam) {
      const code = normalizeCode(fromParam)
      return code.length >= 3 ? code : null
    }
  } catch {
    // not a URL — treat as bare room code
  }

  const code = normalizeCode(text)
  return code.length >= 3 ? code : null
}

export function readJoinCodeFromLocation(): string | null {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get(JOIN_PARAM)
    if (!raw) return null
    const code = normalizeCode(raw)
    return code.length >= 3 ? code : null
  } catch {
    return null
  }
}

export function clearJoinQuery() {
  try {
    const url = new URL(window.location.href)
    if (!url.searchParams.has(JOIN_PARAM)) return
    url.searchParams.delete(JOIN_PARAM)
    window.history.replaceState({}, '', url.pathname + url.search + url.hash)
  } catch {
    // ignore
  }
}

export function isLocalOnlyOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname
    return host === 'localhost' || host === '127.0.0.1'
  } catch {
    return true
  }
}

export async function makeJoinQrDataUrl(code: string): Promise<{ dataUrl: string; joinUrl: string }> {
  const joinUrl = await joinUrlForCode(code)
  const dataUrl = await QRCode.toDataURL(joinUrl, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 240,
    color: {
      dark: '#1a1230',
      light: '#fff8ff',
    },
  })
  return { dataUrl, joinUrl }
}
