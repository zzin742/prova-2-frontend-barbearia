import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { io } from "socket.io-client"
import { listMyBarbershops } from "../api/meApi"
import { listRoomMessages } from "../api/barbershopsApi"
import { useAxios } from "../hooks/useAxios"
import { getErrorMessage } from "../utils/errors"
import { formatTime } from "../utils/format"
import { mountPage } from "../utils/mount"
import Layout from "../components/Layout"
import Status from "../components/Status"
import Avatar from "../components/Avatar"
import type { Barbershop } from "../types/models"
import type { ChatSocket, OnlineUser } from "../types/chat"

type Line =
    | { kind: "message"; key: string; userId: number | null; name: string; text: string; sentAt: number }
    | { kind: "notice"; key: string; text: string; sentAt: number }

type Me = { userId: number; name: string }

const TYPING_SHOW_MS = 2500
const TYPING_EMIT_MS = 1200

/** V9 · Chat da sala: uma sala por barbearia que eu frequento (N×N). Os 3 Events: join, message, typing. */
function ChatPage() {
    const { data: rooms, isLoading, error } = useAxios<Barbershop[]>((signal) => listMyBarbershops(signal), [])
    const [roomId, setRoomId] = useState<number | null>(null)
    const [me, setMe] = useState<Me | null>(null)
    const [lines, setLines] = useState<Line[]>([])
    const [online, setOnline] = useState<OnlineUser[]>([])
    const [typing, setTyping] = useState<Record<number, string>>({})
    const [text, setText] = useState<string>("")
    const [isConnected, setIsConnected] = useState<boolean>(false)
    const [chatError, setChatError] = useState<string>("")
    const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(false)

    const socketRef = useRef<ChatSocket | null>(null)
    const roomRef = useRef<number | null>(null)
    const bottomRef = useRef<HTMLDivElement>(null)
    const lastTypingRef = useRef<number>(0)
    const typingTimers = useRef<Map<number, number>>(new Map())

    /** Uma conexão por página: o cookie auth_token vai no handshake (withCredentials). Limpeza: desconecta. */
    useEffect(() => {
        const socket: ChatSocket = io({ withCredentials: true, transports: ["websocket"] })
        socketRef.current = socket
        const timers = typingTimers.current

        const isCurrentRoom = (id: number) => id === roomRef.current

        socket.on("connect", () => {
            setIsConnected(true)
            setChatError("")
            const current = roomRef.current
            if (current) {
                socket.emit("chat:join", { roomId: current })
            }
        })
        socket.on("disconnect", () => setIsConnected(false))
        socket.on("connect_error", (err) => {
            setIsConnected(false)
            setChatError(`Sem conexão com o chat: ${err.message}`)
        })

        socket.on("chat:joined", ({ userId, name }) => setMe({ userId, name }))
        socket.on("chat:error", ({ message }) => setChatError(message))

        socket.on("chat:online", ({ roomId: id, users }) => {
            if (isCurrentRoom(id)) {
                setOnline(users)
            }
        })

        socket.on("chat:notice", ({ roomId: id, text: notice, sentAt }) => {
            if (!isCurrentRoom(id)) {
                return
            }
            setLines((current) => [...current, { kind: "notice", key: `n-${sentAt}-${current.length}`, text: notice, sentAt }])
        })

        socket.on("chat:message", ({ roomId: id, userId, name, text: body, sentAt }) => {
            if (!isCurrentRoom(id)) {
                return
            }
            setLines((current) => [...current, { kind: "message", key: `m-${sentAt}-${userId}-${current.length}`, userId, name, text: body, sentAt }])
            setTyping(({ [userId]: _removed, ...rest }) => rest)
        })

        socket.on("chat:typing", ({ roomId: id, userId, name }) => {
            if (!isCurrentRoom(id)) {
                return
            }
            setTyping((current) => ({ ...current, [userId]: name }))
            window.clearTimeout(timers.get(userId))
            timers.set(userId, window.setTimeout(() => {
                setTyping(({ [userId]: _gone, ...rest }) => rest)
            }, TYPING_SHOW_MS))
        })

        return () => {
            timers.forEach((timer) => window.clearTimeout(timer))
            socket.disconnect()
            socketRef.current = null
        }
    }, [])

    /** Trocou de sala: carrega o histórico (REST) e entra (chat:join). */
    useEffect(() => {
        roomRef.current = roomId
        setLines([])
        setOnline([])
        setTyping({})
        setChatError("")

        if (!roomId) {
            return
        }

        const controller = new AbortController()

        const loadHistory = async () => {
            setIsHistoryLoading(true)
            try {
                const history = await listRoomMessages(roomId, controller.signal)
                const previous: Line[] = history.map(({ id, userId, name, text: body, sentAt }) => ({ kind: "message", key: `h-${id}`, userId, name, text: body, sentAt }))
                setLines((current) => [...previous, ...current])
            } catch (err) {
                setChatError(getErrorMessage(err))
            }
            setIsHistoryLoading(controller.signal.aborted)
        }

        loadHistory()
        socketRef.current?.emit("chat:join", { roomId })

        return () => controller.abort()
    }, [roomId])

    /** Rola até a última mensagem. */
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
    }, [lines])

    const handleRoom = (id: number) => () => setRoomId(id)

    const handleText = (event: ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value)
        const now = Date.now()
        const isTimeToEmit = now - lastTypingRef.current > TYPING_EMIT_MS
        if (roomId && isTimeToEmit) {
            lastTypingRef.current = now
            socketRef.current?.emit("chat:typing", { roomId })
        }
    }

    const handleSend = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const body = text.trim()
        if (!roomId || !body) {
            return
        }
        socketRef.current?.emit("chat:message", { roomId, text: body })
        setText("")
        lastTypingRef.current = 0
    }

    const room = rooms?.find(({ id }) => id === roomId) ?? null
    const typingNames = Object.entries(typing).filter(([id]) => Number(id) !== me?.userId).map(([, name]) => name)
    const typingText = typingNames.length === 1 ? `${typingNames[0]} está digitando…` : `${typingNames.join(", ")} estão digitando…`

    return (
        <Layout current="/chat" title="Chat da barbearia" subtitle="Converse com quem frequenta a mesma barbearia"
            actions={<span className={isConnected ? "dot is-on" : "dot"}>{isConnected ? "Conectado" : "Desconectado"}</span>}>
            <Status isLoading={isLoading} error={error} />
            {rooms && rooms.length === 0 ? (
                <p className="empty">Você ainda não frequenta nenhuma barbearia. <a href="/minhas-barbearias">Escolha as suas</a> para entrar nas salas.</p>
            ) : null}

            {rooms && rooms.length > 0 ? (
                <div className="chat">
                    <aside className="card chat-rooms">
                        <h2>Salas</h2>
                        <ul>
                            {rooms.map(({ id, name, neighborhood, logo }) => (
                                <li key={id}>
                                    <button type="button" className={id === roomId ? "room is-active" : "room"} onClick={handleRoom(id)}>
                                        <img className="shop-logo" src={logo ?? "/img/logo.png"} alt="" width={36} height={36} />
                                        <span><strong>{name}</strong><small className="muted">{neighborhood ?? ""}</small></span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </aside>

                    <section className="card chat-main">
                        {room ? (
                            <>
                                <header className="chat-head">
                                    <strong>{room.name}</strong>
                                    <span className="muted small">{online.length} online</span>
                                </header>
                                <div className="chat-lines">
                                    <Status isLoading={isHistoryLoading} error={chatError} loadingText="Carregando o histórico…" />
                                    {lines.map((line) => line.kind === "notice" ? (
                                        <p key={line.key} className="notice">{line.text}</p>
                                    ) : (
                                        <div key={line.key} className={line.userId === me?.userId ? "bubble is-mine" : "bubble"}>
                                            <span className="bubble-name">{line.name}</span>
                                            <span>{line.text}</span>
                                            <time>{formatTime(line.sentAt)}</time>
                                        </div>
                                    ))}
                                    <div ref={bottomRef} />
                                </div>
                                <p className="typing">{typingNames.length > 0 ? typingText : " "}</p>
                                <form className="chat-form" onSubmit={handleSend}>
                                    <input value={text} onChange={handleText} placeholder="Escreva uma mensagem…" maxLength={500} disabled={!isConnected} />
                                    <button type="submit" className="btn btn-primary" disabled={!isConnected || !text.trim()}>Enviar</button>
                                </form>
                            </>
                        ) : <p className="empty">Escolha uma sala ao lado.</p>}
                    </section>

                    <aside className="card chat-online">
                        <h2>Online</h2>
                        {online.length === 0 ? <p className="muted small">{room ? "Ninguém por enquanto." : "—"}</p> : null}
                        <ul>
                            {online.map(({ userId, name }) => (
                                <li key={userId} className="online-user"><Avatar name={name} size={28} />{name}{userId === me?.userId ? <small className="muted"> (você)</small> : null}</li>
                            ))}
                        </ul>
                    </aside>
                </div>
            ) : null}
        </Layout>
    )
}

mountPage(ChatPage)
