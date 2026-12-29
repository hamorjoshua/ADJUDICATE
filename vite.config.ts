import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  // Keep the frozen catalogues cacheable when the current cast changes.
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'earlier-printings': [
            './src/oak-1.json', './src/oak-1-cast.json',
            './src/oak-2.json', './src/oak-2-cast.json',
          ],
        },
      },
    },
  },
  plugins: [
    frame({
      name: 'The Speaking Oak',
      shortName: 'Speaking Oak',
      description: 'Seat a council of beasts. Each right you grant can bind your next choice.',
      bar: '#1e4b35',
      paper: '#faf4e5',
    }),
  ],
})
