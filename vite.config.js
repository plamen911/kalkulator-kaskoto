import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Where `npm run dev` sends /api requests. To use a local Laravel instead, put
  // e.g. VITE_API_TARGET=http://daike-eu2.test in .env.development.local.
  // The new Symfony API also needs VITE_API_PATH=/api/v1/kaskoto.
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const apiTarget = env.VITE_API_TARGET || 'https://daike.eu'
  const apiPath = env.VITE_API_PATH || '/api/kaskoto'

  return {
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
