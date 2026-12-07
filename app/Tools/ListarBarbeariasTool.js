import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import BarbershopService from '../Services/BarbershopService.js'

export default createTool({
    name: 'listar_barbearias',
    description:
        'Lista as barbearias cadastradas no Postgres, em ordem alfabética, com id, endereço, bairro, cidade e WhatsApp. ' +
        'Use quando perguntarem quais barbearias existem, quantas são, o endereço ou o WhatsApp de uma barbearia, ' +
        'ou quando precisar do id de uma barbearia para outra Tool. Pode filtrar por trecho do nome. ' +
        'NÃO use para busca por descrição ou com erro de digitação (use buscar_barbearias).',
    input: {
        nome: z.string().optional().describe('Trecho do nome para filtrar, sem diferenciar maiúsculas. Ex.: "bigode". Se omitido, traz todas.')
    },
    handle: async ({ nome }) => {
        const shops = await BarbershopService.listAll({ name: nome })
        return shops.map(({ id, name, address, neighborhood, city, whatsapp }) => ({ id, name, address, neighborhood, city, whatsapp }))
    }
})
