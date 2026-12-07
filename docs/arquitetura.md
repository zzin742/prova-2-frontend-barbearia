# Arquitetura

Tudo sobe com `docker compose up -d --build`. Cada caixa abaixo é um serviço do `docker-compose.yml`.

## Containers, redes e portas

```mermaid
flowchart LR
    browser(["Navegador"])
    harness(["Harness de IA<br/>(Claude, Cursor...)"])

    subgraph edge["edge-network (fronteira)"]
        nginx["nginx-container<br/>:8080 publicada"]
        grafana["grafana-container<br/>:3002 publicada"]
        hmr["nodevitehmr-container<br/>:5172 (só profile dev)"]
    end

    subgraph ponte["nas duas redes (ponte)"]
        web["nodeweb-container<br/>_web.js · Controller"]
        ws["nodewebsocket-container<br/>_websocket.js · Event"]
        mcp["nodemcp-container<br/>_mcp.js · Tool<br/>:3003 publicada"]
    end

    subgraph data["data-network (dados, sem porta publicada)"]
        wsave["nodeworkersavemessage-container<br/>_worker.js --queue save-message · Job"]
        wsync["nodeworkersyncelastic-container<br/>_worker.js --queue sync-elastic · Job"]
        cmd["nodecommand-container<br/>_command.js · Command<br/>(docker compose run --rm)"]
        pg[("postgres-container")]
        es[("elasticsearch-container")]
        redis[("redis-container")]
        rabbit[("rabbitmq-container<br/>painel :15672 publicado")]
        prom["prometheus-container"]
    end

    vite["nodevitecompiler-container<br/>vite build --watch<br/>(sem rede)"]
    pub[["public-volume"]]
    sto[["storage-volume"]]

    browser -->|"/ (estáticos)"| nginx
    browser -->|":3002"| grafana
    harness -->|"POST /mcp"| mcp
    vite -->|escreve| pub
    pub -->|lê :ro| nginx
    nginx -->|"/api/* (tira o /api)"| web
    nginx -->|"/socket.io/"| ws

    web --> pg
    web --> redis
    web --> es
    web -->|"SyncElasticJob"| rabbit
    web --- sto
    ws --> pg
    ws <-->|"exchange notifications"| rabbit
    ws -->|"SaveMessageJob"| rabbit
    rabbit -->|"fila save-message"| wsave
    rabbit -->|"fila sync-elastic"| wsync
    wsave --> pg
    wsync --> pg
    wsync -->|"único que escreve no índice"| es
    mcp --> pg
    mcp --> es
    cmd --> pg
    cmd --> redis
    cmd --> rabbit
    prom -->|"pull /metrics"| web
    grafana --> prom
```

| Container | edge-network | data-network | Porta publicada |
| --- | --- | --- | --- |
| nginx | sim | não | 8080 |
| nodevitecompiler | não | não | não (`network_mode: none`) |
| nodeweb, nodewebsocket | sim | sim (ponte) | não |
| nodemcp | sim | sim (ponte) | 3003 |
| nodeworkersavemessage, nodeworkersyncelastic, nodecommand | não | sim | não |
| postgres, elasticsearch, redis | não | sim | não |
| rabbitmq | não | sim | só o painel 15672 |
| prometheus | não | sim | não |
| grafana | sim | sim | 3002 |
| nodevitehmr (profile `dev`) | sim | não | 5172 |

## Os 5 entrypoints

| Entrypoint | Container | Unidade de execução | Pasta |
| --- | --- | --- | --- |
| `_web.js` | nodeweb | Controller | `app/Http/Controllers` |
| `_websocket.js` | nodewebsocket | Event | `app/Events` |
| `_worker.js --queue <fila>` | nodeworkersavemessage, nodeworkersyncelastic | Job | `app/Jobs` |
| `_command.js <comando>` | nodecommand | Command | `app/Commands` |
| `_mcp.js` | nodemcp | Tool | `app/Tools` |

Os entrypoints só carregam as unidades. A regra de negócio fica em `app/Services`, e todos reaproveitam os mesmos Services.

## O caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    participant A as Navegador A
    participant N as nginx
    participant W as nodewebsocket
    participant X as RabbitMQ<br/>exchange notifications
    participant Q as fila dinâmica<br/>(uma por websocket)
    participant B as Navegador B
    participant S as fila save-message
    participant K as nodeworkersavemessage
    participant P as Postgres

    A->>N: chat:message { roomId, text } (cookie auth_token no handshake)
    N->>W: /socket.io/ (Upgrade)
    W->>X: publica chat:message
    X->>Q: fanout para a fila de cada servidor websocket
    Q->>W: consome
    W-->>A: chat:message (room:roomId)
    W-->>B: chat:message (room:roomId)
    W->>S: SaveMessageJob.dispatch
    S->>K: consome
    K->>P: INSERT INTO messages
```
