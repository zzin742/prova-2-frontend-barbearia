import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import AppointmentService from '../Services/AppointmentService.js'

export default createTool({
    name: 'proximos_agendamentos_da_barbearia',
    description:
        'Mostra os próximos horários já marcados numa barbearia (data, hora e serviço), sem dados pessoais dos clientes. ' +
        'Use quando perguntarem se uma barbearia está com a agenda cheia, quais horários já estão ocupados ou quais serviços foram marcados. ' +
        'Precisa do id da barbearia (use listar_barbearias se só tiver o nome). NÃO cria nem altera agendamentos.',
    input: {
        barbearia_id: z.number().int().min(1).describe('Id da barbearia. Ex.: 3.'),
        limite: z.number().int().min(1).max(30).default(10).describe('Quantos horários devolver (1 a 30). Padrão: 10.')
    },
    handle: async ({ barbearia_id, limite }) => {
        const rows = await AppointmentService.upcomingByBarbershop(barbearia_id, limite)
        return rows.map(({ scheduled_at, service, barbershop }) => ({ barbearia: barbershop?.name, horario: scheduled_at, servico: service }))
    }
})
