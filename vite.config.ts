import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages では https://<user>.github.io/StudyQuest/ に置かれるので base を切り替える
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/StudyQuest/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'StudyQuest - 勉強クエスト',
        short_name: 'StudyQuest',
        description: '勉強をゲーム化するRPG風学習アプリ',
        lang: 'ja',
        theme_color: '#120a1f',
        background_color: '#120a1f',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      }
    })
  ]
})
