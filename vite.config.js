import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: { '@i18n-jsx': fileURLToPath(new URL('./src/i18n/jsx', import.meta.url)) },
  },
  plugins: [
    // Every screen text passes through src/i18n/jsx, which shows it in Urdu when Urdu is selected
    react({ jsxImportSource: '@i18n-jsx' }),
    tailwindcss(),
    
  ],
  
  server: {
    proxy: {
      '/api': {
        target: 'https://bt-backend-dimd.onrender.com',
        changeOrigin: true,
        rewrite: (path) => path,
      }
    },
    watch: {
      usePolling: true, // <-- YEH LINE ADD KAREIN
    }
  }
})
