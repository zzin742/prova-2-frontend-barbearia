import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, 'resources')
const OUT_DIR = path.resolve(__dirname, 'public')

/** Uma entrada por view: cada .html de resources/ vira uma página (login.html, usuarios.html, ...). */
const VIEWS = ['login', 'usuarios', 'perfil', 'foto', 'agendamentos', 'barbearias', 'minhas-barbearias', 'busca', 'chat', '404']

/** img/ fica solta em resources/ (não numa pasta public/): este plugin a copia para o build a cada compilação. */
const copyImages = () => ({
    name: 'copy-images',
    closeBundle() {
        fs.cpSync(path.join(ROOT, 'img'), path.join(OUT_DIR, 'img'), { recursive: true })
    }
})

export default defineConfig({
    root: 'resources',
    plugins: [react(), copyImages()],
    server: {
        host: true,
        port: 5172,
        // HMR: o /api e o /socket.io vão para o nginx do projeto (o cookie é do mesmo site)
        proxy: {
            '/api': { target: 'http://nginx-container:80', changeOrigin: true },
            '/socket.io': { target: 'http://nginx-container:80', ws: true, changeOrigin: true }
        }
    },
    build: {
        outDir: OUT_DIR,
        emptyOutDir: true,
        rollupOptions: {
            input: Object.fromEntries(VIEWS.map((view) => [view, path.join(ROOT, `${view}.html`)])),
            output: {
                assetFileNames: 'assets/[name].[hash][extname]',
                entryFileNames: 'assets/[name].[hash].js',
                chunkFileNames: 'assets/[name].[hash].js'
            }
        }
    }
})
