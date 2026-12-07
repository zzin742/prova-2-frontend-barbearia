import rabbit from '../database/connections/rabbit.js'
import { jobsDispatched } from './metrics.js'

/**
 * Job: a unidade de execução do entrypoint worker.
 * handle(payload) roda no worker da fila; dispatch(queue, payload) entrega o Job à fila (quem chama é o
 * Controller, o Event ou o Command). O payload carrega só dados.
 */
export function createJob({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error('Job precisa receber um handle(payload) válido.')
    }

    const dispatch = async (queue, payload = {}) => {
        if (!queue) {
            throw new Error(`dispatch do ${name} precisa da fila.`)
        }

        // Fecha só a conexão que o próprio dispatch abriu: no websocket ela já está aberta (assina o exchange)
        const wasConnected = rabbit.isConnected()

        await rabbit.connect()

        try {
            const result = await rabbit.publish(queue, { job: name, payload })
            jobsDispatched.inc({ job: name, queue })
            return result
        } finally {
            if (!wasConnected) {
                await rabbit.close()
            }
        }
    }

    return { name, handle, dispatch }
}
