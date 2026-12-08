import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendPort = env.BACKEND_PORT || env.PORT || '5001'
  const apiTarget = env.VITE_API_TARGET || `http://localhost:${backendPort}`

  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          // 把体积大的第三方库拆成独立 chunk，避免主包超过 500 kB
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            charts: ['chart.js', 'react-chartjs-2'],
            jspdf: ['jspdf', 'jspdf-autotable'],
            html2canvas: ['html2canvas'],
            forms: ['react-hook-form', '@hookform/resolvers', 'zod'],
            ui: ['react-icons', 'react-hot-toast', '@headlessui/react', '@heroicons/react']
          }
        }
      }
    },
    server: {
      port: Number(env.FRONTEND_PORT || 3000),
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        }
      }
    }
  }
})
