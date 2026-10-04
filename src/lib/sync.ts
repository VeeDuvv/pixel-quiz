import Peer, { type DataConnection } from 'peerjs'
import type { SyncMessage } from '../types'

type Handler = (message: SyncMessage) => void

const storagePrefix = 'pixel-quiz-room:'

let peer: Peer | null = null
let mode: 'host' | 'guest' | null = null
let messageHandler: Handler | null = null
let hostConnections = new Map<string, DataConnection>()
let guestConnection: DataConnection | null = null

export function peerIdFor(code: string) {
  return `pqz${code.toLowerCase()}`
}

function wireConnection(conn: DataConnection) {
  conn.on('data', (data) => {
    if (!data || typeof data !== 'object') return
    messageHandler?.(data as SyncMessage)
  })
}

async function waitForPeerOpen(instance: Peer, label: string) {
  if (!instance.destroyed && instance.id) return
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(`${label} timed out`)), 12_000)
    instance.on('open', () => {
      window.clearTimeout(timer)
      resolve()
    })
    instance.on('error', (err) => {
      window.clearTimeout(timer)
      reject(err)
    })
  })
}

export async function disconnectSync() {
  for (const conn of hostConnections.values()) {
    try {
      conn.close()
    } catch {
      // ignore
    }
  }
  hostConnections.clear()
  try {
    guestConnection?.close()
  } catch {
    // ignore
  }
  guestConnection = null
  messageHandler = null
  mode = null
  if (peer) {
    try {
      peer.destroy()
    } catch {
      // ignore
    }
    peer = null
  }
}

/** Host opens a network room friends can join from other devices. */
export async function openHostRoom(code: string): Promise<void> {
  await disconnectSync()
  mode = 'host'
  const instance = new Peer(peerIdFor(code), { debug: 0 })
  peer = instance
  await waitForPeerOpen(instance, 'Host connection')

  instance.on('connection', (conn) => {
    hostConnections.set(conn.peer, conn)
    wireConnection(conn)
    conn.on('close', () => {
      hostConnections.delete(conn.peer)
    })
    conn.on('error', () => {
      hostConnections.delete(conn.peer)
    })
  })

  instance.on('error', () => {
    // Keep host alive; PeerJS may emit non-fatal errors.
  })
}

/** Guest connects to the host room over the network. */
export async function openGuestRoom(code: string): Promise<void> {
  await disconnectSync()
  mode = 'guest'
  const instance = new Peer({ debug: 0 })
  peer = instance
  await waitForPeerOpen(instance, 'Guest connection')

  const conn = instance.connect(peerIdFor(code), { reliable: true })
  guestConnection = conn
  wireConnection(conn)

  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error('Could not reach the host. Same Wi‑Fi? Is the lobby still open?')),
      14_000,
    )
    conn.on('open', () => {
      window.clearTimeout(timer)
      resolve()
    })
    conn.on('error', (err) => {
      window.clearTimeout(timer)
      reject(err)
    })
    instance.on('error', (err) => {
      window.clearTimeout(timer)
      reject(err)
    })
  })
}

export function subscribe(code: string, handler: Handler): () => void {
  void code
  messageHandler = handler
  return () => {
    if (messageHandler === handler) messageHandler = null
  }
}

export function publish(code: string, message: SyncMessage) {
  void code
  if (mode === 'host') {
    for (const conn of hostConnections.values()) {
      if (conn.open) conn.send(message)
    }
    return
  }
  if (mode === 'guest' && guestConnection?.open) {
    guestConnection.send(message)
  }
}

export function persistRoom(code: string, payload: unknown) {
  localStorage.setItem(`${storagePrefix}${code}`, JSON.stringify(payload))
}

export function loadRoom<T>(code: string): T | null {
  const raw = localStorage.getItem(`${storagePrefix}${code}`)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function clearRoom(code: string) {
  localStorage.removeItem(`${storagePrefix}${code}`)
}
