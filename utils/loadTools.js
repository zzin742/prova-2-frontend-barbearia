import loadModules, { byName } from './loadModules.js'

/** Lê app/Tools e devolve a lista de Tools. */
export default async function loadTools(toolsPath) {
    return Object.values(byName(await loadModules(toolsPath), 'Tool'))
}
