/**
 * Command: a unidade de execução do entrypoint _command.js (roda a pedido do terminal).
 * options: lista de opções do commander, ex.: [['--limit <n>', 'descrição']].
 */
export function createCommand({ name, description = '', options = [], handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Command precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error(`Command ${name} precisa receber um handle() válido.`)
    }

    return { name, description, options, handle }
}
