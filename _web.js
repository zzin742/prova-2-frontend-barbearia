import express from 'express'
import bootstrap from './bootstrap/app.js'
import router from './routes/router.js'

/**
 * Entrypoint HTTP (container nodeweb). Unidade de execução: Controller (+ Middleware).
 * Fica nas duas redes: recebe do Nginx (edge-network) e fala com os dados (data-network).
 */
bootstrap()

const web = express()

web.disable('x-powered-by')
web.set('trust proxy', true)
web.use('/', router)

const port = Number(process.env.NODE_WEB_PORT || 3000)

web.listen(port, () => {
    console.log(`nodeweb: API rodando na porta ${port}`)
})
