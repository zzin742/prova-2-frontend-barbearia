/**
 * Event: a unidade de execução do entrypoint websocket.
 * name é o nome que viaja pelo túnel (socket.emit('chat:message', ...)).
 * handle(payload, context): o context traz só o socket de quem enviou, o notify (publica no exchange)
 * e a presença. O Event não conhece o entrypoint nem o RabbitMQ.
 */
export function createEvent({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Event precisa receber um name válido.')
    }

    if (typeof handle !== 'function') {
        throw new Error('Event precisa receber um handle(payload, context) válido.')
    }

    return { name, handle }
}
