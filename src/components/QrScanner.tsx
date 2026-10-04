import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { parseJoinPayload } from '../lib/joinQr'

interface Props {
  onCode: (code: string) => void
  active?: boolean
}

export function QrScanner({ onCode, active = true }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const lastHit = useRef('')

  useEffect(() => {
    if (!active) return

    let stream: MediaStream | null = null
    let raf = 0
    let cancelled = false

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' } },
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        await video.play()
        setReady(true)
        setError(null)
        tick()
      } catch {
        setError('Camera blocked. Allow camera access to scan the host QR.')
        setReady(false)
      }
    }

    const tick = () => {
      if (cancelled) return
      const video = videoRef.current
      const canvas = canvasRef.current
      if (video && canvas && video.readyState >= 2) {
        const w = video.videoWidth
        const h = video.videoHeight
        if (w && h) {
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext('2d', { willReadFrequently: true })
          if (ctx) {
            ctx.drawImage(video, 0, 0, w, h)
            const image = ctx.getImageData(0, 0, w, h)
            const result = jsQR(image.data, w, h, { inversionAttempts: 'dontInvert' })
            if (result?.data) {
              const code = parseJoinPayload(result.data)
              if (code && code !== lastHit.current) {
                lastHit.current = code
                onCode(code)
              }
            }
          }
        }
      }
      raf = window.requestAnimationFrame(tick)
    }

    void start()

    return () => {
      cancelled = true
      window.cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [active, onCode])

  return (
    <div className="qr-scanner">
      <div className="qr-scanner-frame">
        <video ref={videoRef} muted playsInline className="qr-video" />
        <canvas ref={canvasRef} className="qr-canvas" aria-hidden />
        <div className="qr-reticle" aria-hidden />
      </div>
      {error ? <p className="error">{error}</p> : null}
      {!error && ready ? <p className="hint">Point at the host’s QR code…</p> : null}
      {!error && !ready ? <p className="hint">Starting camera…</p> : null}
    </div>
  )
}
