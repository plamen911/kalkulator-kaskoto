import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Where `npm run dev` sends /api requests. To use a local Laravel instead, put
  // e.g. VITE_API_TARGET=http://daike-eu2.test in .env.development.local.
  const apiTarget = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_TARGET || 'https://daike.eu'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          // The request now comes from the dev server, not from a browser page.
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
          },
        },
      },
    },
  }
})
