import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // ポートは 5173 に固定する。使用中なら、別のポートにせず起動を失敗させる
    port: 5173,
    strictPort: true,
    // 開発中は /api への通信を Spring Boot へ中継する
    proxy: { '/api': 'http://127.0.0.1:8080' },
  },
})
