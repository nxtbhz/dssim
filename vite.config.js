import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/dssim/', // Necessário para rodar no GitHub Pages em repositórios que não são o repositório base do usuário
})
