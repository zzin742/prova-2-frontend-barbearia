import loadModules, { byName } from './loadModules.js'

/** Lê app/Commands e registra cada Command no commander (program). */
export default async function loadCommands(commandsPath, program) {
    const commands = byName(await loadModules(commandsPath), 'Command')

    for (const definition of Object.values(commands)) {
        const command = program.command(definition.name).description(definition.description)

        for (const option of definition.options) {
            command.option(...option)
        }

        command.action(async (...args) => {
            try {
                await definition.handle(...args)
                process.exit(0)
            } catch (error) {
                console.error(error)
                process.exit(1)
            }
        })
    }

    return commands
}
