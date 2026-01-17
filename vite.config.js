import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Base path for GitHub Pages - set to repo name when deploying
  // e.g., for https://username.github.io/peakvisualizer/ use '/peakvisualizer/'
  base: process.env.GITHUB_PAGES ? '/peakedex/' : '/',
})
