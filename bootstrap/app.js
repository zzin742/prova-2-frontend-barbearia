import dotenv from 'dotenv'
import initRelations from '../database/relations.js'

/** Inicializa o processo: variáveis do .env e as relações entre os Models. */
export default function bootstrap() {
    dotenv.config({ quiet: true })
    initRelations()
}
