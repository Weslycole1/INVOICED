import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@supabase')) return 'supabase';
            if (id.includes('html2canvas') || id.includes('jspdf')) return 'pdf';
            if (id.includes('react-router') || id.includes('react-dom') || id.includes('react/')) return 'vendor';
          }
        },
      },
    },
  },
})
