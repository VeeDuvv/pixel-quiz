import os from 'node:os'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function lanAddress() {
  const nets = os.networkInterfaces()
  for (const entries of Object.values(nets)) {
    for (const net of entries ?? []) {
      if (net.family === 'IPv4' && !net.internal) return net.address
    }
  }
  return null
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'pixel-quiz-lan',
      configureServer(server) {
        server.middlewares.use('/__lan', (_req, res) => {
          const address = lanAddress()
          const port = server.config.server.port ?? 5173
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ lan: address, port }))
        })
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
  },
})
