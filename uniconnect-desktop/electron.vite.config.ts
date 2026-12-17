import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

const interfazWeb = resolve('../uniconnect-web/src')

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src'),
        '@uniconnect/web': interfazWeb
      },
      dedupe: ['react', 'react-dom']
    },
    server: {
      fs: {
        allow: [resolve('.'), interfazWeb]
      }
    },
    plugins: [react()]
  }
})
