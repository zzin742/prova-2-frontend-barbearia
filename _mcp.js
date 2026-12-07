import { Command } from 'commander'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import bootstrap from './bootstrap/app.js'
import loadTools from './utils/loadTools.js'

/**
 * Entrypoint MCP (container nodemcp, porta publicada para o harness). Unidade de execução: Tool (app/Tools).
 * O entrypoint só repassa name, description e input de cada Tool ao servidor MCP.
 */
bootstrap()

const program = new Command()
program
    .option('--transport <transport>', '"http" (rede) ou "stdio" (processo local)', 'http')
    .option('--port <port>', 'Porta do servidor MCP (transporte http)', '3003')
    .parse(process.argv)

const { transport, port } = program.opts()
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const tools = await loadTools(path.join(__dirname, 'app', 'Tools'))

// No stdio a saída padrão é do protocolo: log só no stderr
const log = (...args) => console.error(...args)

const createServer = () => {
    const server = new McpServer({ name: 'na-regua', version: '1.0.0' })

    for (const tool of tools) {
        server.registerTool(tool.name, { description: tool.description, inputSchema: tool.input }, async (args) => {
            try {
                const result = await tool.handle(args)
                return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
            } catch (error) {
                log(`Erro na Tool ${tool.name}:`, error)
                return { isError: true, content: [{ type: 'text', text: `Erro ao executar ${tool.name}: ${error.message}` }] }
            }
        })
    }

    return server
}

const startStdio = async () => {
    await createServer().connect(new StdioServerTransport())
    log(`MCP (stdio) pronto com ${tools.length} Tools`)
}

const startHttp = () => {
    const app = express()
    app.use(express.json())

    // Sem sessão: cada POST /mcp (JSON-RPC) é independente
    app.post('/mcp', async (request, response) => {
        const server = createServer()
        const httpTransport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })

        response.on('close', () => {
            httpTransport.close()
            server.close()
        })

        await server.connect(httpTransport)
        await httpTransport.handleRequest(request, response, request.body)
    })

    app.all('/mcp', (request, response) => {
        response.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Método não permitido' }, id: null })
    })

    app.listen(Number(port), () => log(`nodemcp: ${tools.length} Tools (${tools.map((tool) => tool.name).join(', ')}) em http://0.0.0.0:${port}/mcp`))
}

const isStdio = transport === 'stdio'

if (isStdio) {
    await startStdio()
}

if (!isStdio) {
    startHttp()
}
