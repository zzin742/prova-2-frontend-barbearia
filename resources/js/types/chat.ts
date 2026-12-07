import type { Socket } from "socket.io-client"

/**
 * Os eventos do websocket, tipados nas duas direções.
 * O Socket do Socket.IO recebe as duas interfaces como parâmetros de tipo.
 */

export type OnlineUser = { userId: number; name: string }

export type ChatMessagePayload = { roomId: number; userId: number; name: string; text: string; sentAt: number }

export interface ClientToServerEvents {
    "chat:join": (payload: { roomId: number }) => void
    "chat:message": (payload: { roomId: number; text: string }) => void
    "chat:typing": (payload: { roomId: number }) => void
}

export interface ServerToClientEvents {
    "chat:joined": (payload: { roomId: number; userId: number; name: string }) => void
    "chat:message": (payload: ChatMessagePayload) => void
    "chat:typing": (payload: { roomId: number; userId: number; name: string }) => void
    "chat:online": (payload: { roomId: number; users: OnlineUser[] }) => void
    "chat:notice": (payload: { roomId: number; text: string; sentAt: number }) => void
    "chat:error": (payload: { message: string }) => void
}

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>
