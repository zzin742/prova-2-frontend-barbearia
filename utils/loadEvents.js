import loadModules, { byName } from './loadModules.js'

/** Lê app/Events (uma subpasta por domínio) e devolve o mapa nome do Event → Event. */
export default async function loadEvents(eventsPath) {
    return byName(await loadModules(eventsPath), 'Event')
}
