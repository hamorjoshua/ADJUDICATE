import { defineConfig } from 'vite'
import { frame } from './src/frame/plugin.ts'

export default defineConfig({
  plugins: [
    frame({
      name: 'Adjudicate',
      shortName: 'Adjudicate',
      description: 'Every ruling you make binds the ones after it.',
      bar: '#4b5058',
      paper: '#faf9f5',
    }),
  ],
})
