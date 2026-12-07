import { createCommand } from '../../utils/command.js'
import BarbershopService from '../Services/BarbershopService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import rabbit from '../../database/connections/rabbit.js'
import sequelize from '../../database/connections/sequelize.js'

/**
 * Popula o índice "barbershops" com o que já está no Postgres. NÃO indexa sozinho:
 * despacha um SyncElasticJob por barbearia na fila sync-elastic, e quem indexa é o worker.
 */
export default createCommand({
    name: 'reindex',
    description: 'Despacha um SyncElasticJob por barbearia (o worker sync-elastic indexa)',
    handle: async () => {
        const ids = await BarbershopService.allIds()

        await rabbit.connect()

        for (const id of ids) {
            await SyncElasticJob.dispatch('sync-elastic', { id })
        }

        console.log(`${ids.length} SyncElasticJob despachados na fila sync-elastic`)

        await rabbit.close()
        await sequelize.close()
    }
})
