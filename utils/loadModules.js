import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * Varre uma pasta (e as subpastas) e devolve o export default de cada arquivo .js que tenha handle().
 * É a base dos loaders: o entrypoint não conhece nenhuma unidade; unidade nova = arquivo novo.
 */
export default async function loadModules(folder) {
    const entries = await fs.readdir(folder, { withFileTypes: true })
    const units = []

    for (const entry of entries) {
        const fullPath = path.join(folder, entry.name)

        if (entry.isDirectory()) {
            units.push(...await loadModules(fullPath))
            continue
        }

        if (!entry.name.endsWith('.js')) {
            continue
        }

        const module = await import(pathToFileURL(fullPath).href)
        const unit = module.default

        if (!unit || typeof unit.handle !== 'function') {
            continue
        }

        units.push(unit)
    }

    return units
}

/** Mapa nome → unidade; nome repetido é erro (dois arquivos com a mesma unidade). */
export function byName(units, kind) {
    const map = {}

    for (const unit of units) {
        if (map[unit.name]) {
            throw new Error(`${kind} duplicado: ${unit.name}`)
        }

        map[unit.name] = unit
    }

    return map
}
