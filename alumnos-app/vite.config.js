import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A CI build without site settings remains useful for compilation tests,
// but must never be mistaken for the production student portal.
function portalRelease() {
  let configured = false
  return {
    name: 'portal-release',
    apply: 'build',
    configResolved({ env }) {
      const expectedBucket = ['certificacionmontessori.appspot.com', 'certificacionmontessori.firebasestorage.app']
      configured = expectedBucket.includes(env.VITE_FIREBASE_STORAGE_BUCKET)
        && Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_APP_ID && env.VITE_FIREBASE_AUTH_DOMAIN)
    },
    transformIndexHtml() {
      return configured
        ? [{ tag: 'meta', attrs: { name: 'ammac-release', content: 'portal' } }]
        : []
    },
  }
}

export default defineConfig({
  plugins: [react(), portalRelease()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Separar Firebase en su propio chunk
          'firebase-core': ['firebase/app'],
          'firebase-auth': ['firebase/auth'],
          'firebase-firestore': ['firebase/firestore'],
          'firebase-storage': ['firebase/storage'],
          // Separar React Router
          'react-router': ['react-router-dom'],
          // Separar librerías de UI
          'ui-libs': ['@headlessui/react', '@heroicons/react'],
          // Separar QR code
          'qrcode': ['qrcode.react'],
        },
      },
    },
    // Aumentar el límite de advertencia para chunks grandes
    chunkSizeWarningLimit: 600,
  },
})
