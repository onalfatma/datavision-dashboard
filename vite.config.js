import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite yapılandırması: React ve Tailwind CSS eklentilerini projeye bağlar.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})