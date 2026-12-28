import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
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
