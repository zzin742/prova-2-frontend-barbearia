import loadModules, { byName } from './loadModules.js'

/** Lê app/Jobs e devolve o mapa nome do Job → Job. */
export default async function loadJobs(jobsPath) {
    return byName(await loadModules(jobsPath), 'Job')
}
