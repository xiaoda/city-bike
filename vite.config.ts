import { defineConfig } from 'vite'
import { resolve } from 'node:path'
export default defineConfig({
 build:{rollupOptions:{input:{map:resolve('index.html'),legacy:resolve('atlas/index.html')}}}
})
