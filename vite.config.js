import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Where `npm run dev` sends /api requests. To use a local API instead, put e.g.
  // VITE_API_TARGET=http://127.0.0.1:8000 in .env.development.local.
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const apiTarget = env.VITE_API_TARGET || 'https://api.zastrahovaite.com'
  const apiPath = env.VITE_API_PATH || '/api/v1/kaskoto'

  return {
    // The same build runs at kaskoto.zastrahovaite.com/ and in a folder, daike.eu/kaskoto/.
    base: './',
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          rewrite: path => path.replace(/^\/api\/kaskoto/, apiPath),
          // The request now comes from the dev server, not from a browser page.
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
          },
        },
      },
    },
  }
})
