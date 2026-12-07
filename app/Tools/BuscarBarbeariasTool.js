import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import BarbershopElasticService from '../Services/BarbershopElasticService.js'

export default createTool({
    name: 'buscar_barbearias',
    description:
        'Busca barbearias por texto livre no Elasticsearch (nome, bairro, cidade, descrição), tolerando erro de digitação. ' +
        'Use quando a pessoa descrever o que procura: "barbearia com navalha", "degradê no Jardim Paulista", "barbearia em Atibaia". ' +
        'NÃO use para listar todas as barbearias em ordem (use listar_barbearias) nem para ver mensagens (use ultimas_mensagens_da_sala). ' +
        'Devolve id, nome, bairro, cidade, descrição e a relevância (score).',
    input: {
        texto: z.string().min(1).describe('O que procurar, em português. Ex.: "navalha centro", "piracaia degrade".'),
        limite: z.number().int().min(1).max(20).default(5).describe('Quantos resultados devolver (1 a 20). Padrão: 5.')
    },
    handle: async ({ texto, limite }) => {
        const result = await BarbershopElasticService.search(texto, { page: 1, limit: limite })
        return { total: result.total, resultados: result.data }
    }
})
