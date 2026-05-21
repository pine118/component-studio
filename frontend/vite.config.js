import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite 配置文件
// 用于开发服务器设置和构建优化
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // 配置开发服务器代理，将 /api 请求转发到后端
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      }
    }
  }
})
