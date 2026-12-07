import { createJob } from '../../utils/job.js'
import BarbershopElasticService from '../Services/BarbershopElasticService.js'

/**
 * Fila sync-elastic. O ÚNICO lugar que escreve no índice do Elasticsearch.
 * Payload: só o id. O Service lê o estado atual no Postgres e espelha (cria, atualiza ou remove).
 * Quem despacha: o BarbershopService (criar, editar, excluir) e o Command reindex.
 */
export default createJob({
    name: 'SyncElasticJob',
    handle: async ({ id }) => {
        const result = await BarbershopElasticService.sync(Number(id))
        console.log(`[sync-elastic] barbearia ${id}: ${result}`)
    }
})
