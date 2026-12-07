import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import MessageService from '../Services/MessageService.js'
import BarbershopService from '../Services/BarbershopService.js'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description:
        'Mostra as últimas mensagens do chat da sala de UMA barbearia (autor, texto e horário), da mais antiga para a mais nova. ' +
        'Use quando perguntarem o que estão falando no chat de uma barbearia, se avisaram algo (feriado, atraso) ou quem falou por último. ' +
        'Precisa do id da barbearia: se só tiver o nome, chame antes listar_barbearias. NÃO use para buscar barbearias.',
    input: {
        barbearia_id: z.number().int().min(1).describe('Id da barbearia (a sala do chat). Ex.: 1.'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantas mensagens devolver (1 a 50). Padrão: 10.')
    },
    handle: async ({ barbearia_id, limite }) => {
        const shop = await BarbershopService.find(barbearia_id)
        const messages = await MessageService.latestByRoom(barbearia_id, limite)
        return {
            sala: shop.name,
            mensagens: messages.map(({ name, text, sentAt }) => ({ autor: name, texto: text, horario: new Date(sentAt).toISOString() }))
        }
    }
})
