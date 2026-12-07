# Prova 2 · Frontend · UNIFAAT 2026.2

**Na Régua**: barbearias de Piracaia e região. O cliente se cadastra, marca as barbearias que frequenta, agenda horários, busca barbearias e conversa no chat de cada barbearia.

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | José Henrique Teixeira Luiz | 3225002 | https://github.com/zzin742 | tudo: API, websocket, workers, MCP, Docker, observabilidade e as 9 views |

## Tema

Barbearias. Entidades: `users`, `barbershops`, `appointments` (e `messages` do chat). Relação N×N: `users` ↔ `barbershops` ("barbearias que frequento", pivô `barbershop_clients`). Relação 1×N: um usuário tem vários `appointments`. Imagem: campo `picture` de `users`.

## Domínio

| Entidade | Papel na prova |
| --- | --- |
| `users` | usuários (login, perfil, foto) |
| `appointments` | entidade do usuário, **1×N** (`/me/appointments`) |
| `barbershops` | terceira entidade, CRUD completo, indexada no Elasticsearch |
| `barbershop_clients` | pivô da **N×N** usuário ↔ barbearia ("barbearias que frequento") |
| `messages` | histórico do chat; a **sala** é a barbearia, e só entra quem tem a N×N |

Diagramas: [docs/modelo.md](docs/modelo.md) (entidades) e [docs/arquitetura.md](docs/arquitetura.md) (containers, redes, entrypoints e o caminho da mensagem do chat).

## Como subir (do zero)

Precisa só de Docker com Compose. Deixe pelo menos 4 GB de memória para o Docker: o Elasticsearch usa 512 MB.

```bash
git clone https://github.com/zzin742/prova-2-frontend-barbearia.git
cd prova-2-frontend-barbearia

# 1. Variáveis (os valores do exemplo funcionam localmente)
cp .env.example .env

# 2. Sobe tudo: API, websocket, workers, MCP, bancos, Prometheus, Grafana e o build do Vite
docker compose up -d --build

# 3. Tabelas, dados de demonstração e índice do Elasticsearch
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

O build do frontend roda **dentro** do container `nodevitecompiler-container` (`vite build --watch`) e grava no volume `public-volume`, que o Nginx serve. Não existe `npm run build` na máquina, e a pasta `public/` não vai para o git. Na primeira subida, espere uns 20 s pelo build antes de abrir o site.

Variáveis do `.env` que **precisam ser preenchidas**: nenhuma (os valores do `.env.example` funcionam; troque as senhas e o `JWT_SECRET` se for publicar).

Para apagar tudo e recriar do zero: `docker compose down -v`, depois os passos 2 e 3.

## Endereços

| O quê | Endereço | Login |
| --- | --- | --- |
| **Aplicação** | http://localhost:8080 | `jose@naregua.com.br` / `senha123` |
| Segunda conta (chat em outra aba ou janela anônima) | http://localhost:8080 | `rafael@naregua.com.br` / `senha123` |
| Grafana (painel "Na Régua · API, cache e jobs") | http://localhost:3002 | `admin` / `admin` |
| Painel do RabbitMQ | http://localhost:15672 | `RABBITMQ_USER` / `RABBITMQ_PASSWORD` do `.env` |
| Servidor MCP | http://localhost:3003/mcp | — |

## Usuário de teste

E-mail: `jose@naregua.com.br` · Senha: `senha123`

Todo usuário do seed tem a senha `senha123`. José e Rafael frequentam a barbearia **Corte & Prosa**, então os dois entram na mesma sala de chat.

## Portas publicadas

| Porta | Container | Por quê |
| --- | --- | --- |
| 8080 | nginx | a aplicação |
| 3003 | nodemcp | o harness de IA conecta no MCP |
| 3002 | grafana | o painel |
| 15672 | rabbitmq | **só o painel** de gerenciamento, para ver as filas `save-message` e `sync-elastic` e o exchange `notifications`. A porta AMQP (5672) não é publicada |
| 5172 | nodevitehmr | **só com `--profile dev`**: o servidor de HMR do Vite precisa falar direto com o navegador para recarregar o módulo. Não sobe no `docker compose up` padrão |

Postgres, Elasticsearch, Redis e a porta AMQP do RabbitMQ **não têm `ports:`**: só a `data-network` chega neles.

## Modo de desenvolvimento (HMR)

```bash
docker compose --profile dev up -d nodevitehmr-container
# http://localhost:5172/login.html  (o Vite repassa /api e /socket.io ao nginx)
```

## Commands

Rodam num container efêmero, que some ao terminar: `docker compose run --rm nodecommand-container node _command.js <comando>`. Sem comando, lista os disponíveis.

| Comando | O que faz |
| --- | --- |
| `migrate` | roda as migrations pendentes (`database/migrations/`) |
| `migrate:rollback` | desfaz a última migration |
| `seed` | limpa e popula todas as tabelas (24 usuários, 12 barbearias, N×N, agendamentos, mensagens) |
| `reindex` | despacha um `SyncElasticJob` por barbearia (quem indexa é o worker `sync-elastic`) |

## As 9 views

| View | Endereço | API |
| --- | --- | --- |
| V1 · Login e cadastro | `/login` | `POST /login`, `POST /users` |
| V2 · Clientes (paginada, selo HIT/MISS) | `/usuarios` | `GET /users?page=&limit=` |
| V3 · Meu perfil | `/perfil` | `GET /me`, `PUT /me` |
| V4 · Minha foto | `/foto` | `POST /me/picture`, `GET /me/picture` (blob) |
| V5 · Meus agendamentos | `/agendamentos` | `/me/appointments` (CRUD) |
| V6 · Barbearias (CRUD) | `/barbearias` | `/barbershops` (CRUD) |
| V7 · Barbearias que frequento (N×N) | `/minhas-barbearias` | `GET /barbershops`, `POST /me/barbershops`, `DELETE /me/barbershops/:id` |
| V8 · Busca | `/busca` | `GET /search/barbershops?q=` |
| V9 · Chat da barbearia | `/chat` | websocket `chat:join`, `chat:message`, `chat:typing` + `GET /barbershops/:id/messages` |

O frontend fica em `resources/` (React + TypeScript `strict`, uma entrada HTML por view). Para conferir a tipagem: `docker compose run --rm nodecommand-container npx tsc --noEmit`.

## Como provar cada servidor

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira e dados) | `docker network inspect naregua-edge-network naregua-data-network` | lista da seção 5 abaixo |
| Banco escondido | `nc -zv localhost 5432` (e 9200, 6379, 5672) | recusa |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` | o site volta sozinho (depois rode migrate, seed e reindex) |
| Fila e worker | `docker compose logs nodeworkersyncelastic-container nodeworkersavemessage-container` | `SyncElasticJob` e `SaveMessageJob` rodando |
| Websocket | duas janelas (José e Rafael) na sala Corte & Prosa | mensagem e "digitando…" nas duas |
| Elasticsearch | tela Buscar, digite `navalah` | Navalha & Cia mesmo com erro de digitação |
| Cache Redis | `curl -i` na listagem duas vezes (ou o selo da tela Clientes) | `X-Cache: MISS` e depois `HIT` |
| MCP | `curl` do `tools/list` (seção 3) | 4 Tools |
| Observabilidade | Grafana, painel "Na Régua · API, cache e jobs" | gráficos com tráfego |

### Saídas coletadas

Todas as saídas abaixo foram coletadas com o projeto rodando, depois de `docker compose down -v` e de subir de novo pelos passos acima.

### 1. Workers (um por fila)

Mensagem enviada no chat, gravada pelo worker da fila `save-message`:

```text
$ docker compose logs --no-log-prefix --tail 3 nodeworkersavemessage-container
nodeworker: fila "save-message", Jobs conhecidos: SaveMessageJob, SyncElasticJob
[save-message] mensagem 6 da sala 1 (usuário 2) gravada
[save-message] Job executado: SaveMessageJob
```

Barbearia criada, editada e excluída pela API (V6), indexada pelo worker da fila `sync-elastic`:

```text
$ docker compose logs --no-log-prefix --tail 6 nodeworkersyncelastic-container
[sync-elastic] barbearia 18: created
[sync-elastic] Job executado: SyncElasticJob
[sync-elastic] barbearia 18: updated
[sync-elastic] Job executado: SyncElasticJob
[sync-elastic] barbearia 18: deleted
[sync-elastic] Job executado: SyncElasticJob
```

### 2. Chat em duas abas

José (esquerda) e Rafael (direita, outra janela) na sala da Corte & Prosa: os dois aparecem online, o "está digitando…" chega na outra aba e a mensagem aparece nas duas.

| José | Rafael |
| --- | --- |
| ![chat do José](docs/img/chat-jose.png) | ![chat do Rafael](docs/img/chat-rafael.png) |

Regras conferidas:

- Entrar numa sala que não frequenta: `chat:error` "Você só entra na sala de uma barbearia que frequenta".
- Conectar com cookie inválido: o handshake recusa com `connect_error` "Não autorizado: Token inválido".

### 3. Servidor MCP

`tools/list`:

```bash
curl -s -X POST http://localhost:3003/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

```text
buscar_barbearias - Busca barbearias por texto livre no Elasticsearch (nome, bairro, cidade, descrição...)
listar_barbearias - Lista as barbearias cadastradas no Postgres, em ordem alfabética, com id, endereço...
proximos_agendamentos_da_barbearia - Mostra os próximos horários já marcados numa barbearia (data, hora e serviço)...
ultimas_mensagens_da_sala - Mostra as últimas mensagens do chat da sala de UMA barbearia (autor, texto e horário)...
```

`tools/call`:

```bash
curl -s -X POST http://localhost:3003/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_barbearias","arguments":{"texto":"bigode"}}}'
```

```text
data: {"result":{"content":[{"type":"text","text":"{\n  \"total\": 1,\n  \"resultados\": [\n    {\n      \"id\": 4,
      \"name\": \"Dom Bigode\", \"description\": \"Barbearia raiz: cadeira antiga, toalha quente e barba na navalha.\", ...
```

**Pergunta feita à IA** (Claude Code, com o MCP em `http://localhost:3003/mcp`): *"Quais são os próximos horários marcados na barbearia Dom Bigode?"*. A IA chamou `buscar_barbearias` (`{"texto": "Dom Bigode"}`) para achar o id e depois `proximos_agendamentos_da_barbearia` (`{"barbearia_id": 4}`):

```text
Próximos horários na Dom Bigode (Piracaia):
- Qui 10/12, 11:00: Corte + Barba
- Qui 10/12, 14:00: Sobrancelha
- Dom 13/12, 10:30: Luzes
...
```

Para ligar no seu harness: `claude mcp add --transport http naregua http://localhost:3003/mcp`.

### 4. Observabilidade

O Prometheus coleta `http://nodeweb_host:3000/metrics` pela `data-network` (Status > Targets: `up`). De fora, o `/metrics` não abre:

```text
$ curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/metrics
404
$ curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/api/metrics
404
```

Painel provisionado por arquivo (`docker/grafana/provisioning/dashboards/na-regua.json`), com tráfego: requisições por segundo por rota, taxa de erro 4xx/5xx, taxa de acerto do cache, HIT × MISS por entidade, Jobs despachados e latência p95.

![Painel do Grafana](docs/img/grafana.png)

### 5. Redes e portas

`docker network inspect` (só os nomes):

```text
$ docker network inspect naregua-edge-network --format '{{range .Containers}}{{.Name}}{{"\n"}}{{end}}'
grafana-container
nginx-container
nodemcp-container
nodeweb-container
nodewebsocket-container

$ docker network inspect naregua-data-network --format '{{range .Containers}}{{.Name}}{{"\n"}}{{end}}'
elasticsearch-container
grafana-container
nodemcp-container
nodeweb-container
nodewebsocket-container
nodeworkersavemessage-container
nodeworkersyncelastic-container
postgres-container
prometheus-container
rabbitmq-container
redis-container
```

O `nodevitecompiler-container` não aparece em nenhuma (`network_mode: none`). O `nodecommand-container` entra na `data-network` só enquanto um comando roda.

Do host, os bancos recusam:

```text
$ nc -zv localhost 5432   # Postgres
nc: connectx to localhost port 5432 (tcp) failed: Connection refused
$ nc -zv localhost 9200   # Elasticsearch
nc: connectx to localhost port 9200 (tcp) failed: Connection refused
$ nc -zv localhost 6379   # Redis
nc: connectx to localhost port 6379 (tcp) failed: Connection refused
$ nc -zv localhost 5672   # RabbitMQ (AMQP)
nc: connectx to localhost port 5672 (tcp) failed: Connection refused
```

De dentro do Nginx (só fronteira), o Postgres nem existe. De dentro do `nodeweb` (ponte), conecta:

```text
$ docker compose exec nginx-container nc -zv -w 2 postgres_host 5432
nc: bad address 'postgres_host'
$ docker compose exec nodeweb-container nc -zv -w 2 postgres_host 5432
Connection to postgres_host (172.29.0.4) 5432 port [tcp/*] succeeded!
```

### 6. Cache (Redis)

```text
$ curl -s -D - -o /dev/null -b "auth_token=$TOKEN" "http://localhost:8080/api/users?page=1&limit=3" | grep X-Cache
X-Cache: MISS
$ curl -s -D - -o /dev/null -b "auth_token=$TOKEN" "http://localhost:8080/api/users?page=1&limit=3" | grep X-Cache
X-Cache: HIT
```

Qualquer escrita (cadastro, `PUT /me`, foto, CRUD de barbearia) apaga as chaves da entidade e a próxima leitura volta a ser `MISS`. A V2 e a V6 mostram o selo.

![Lista de clientes com o selo do cache](docs/img/usuarios.png)

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada do que a prova pede ficou de fora. Observações:

- O `nodecommand-container` não aparece no `docker network inspect` com a stack parada: ele só existe enquanto um comando roda (`docker compose run --rm`).
- O websocket não expõe `/metrics`; o painel conta os Jobs despachados pela API (`SyncElasticJob`). Os `SaveMessageJob` aparecem nos logs do worker.

## Estrutura

```text
├── _web.js _websocket.js _worker.js _command.js _mcp.js   # os 5 entrypoints
├── app/
│   ├── Commands/   Events/Chat/   Jobs/   Tools/            # as unidades de execução
│   ├── Http/Controllers/   Http/Middlewares/
│   ├── Models/   Services/                                  # regra de negócio só nos Services
├── bootstrap/   database/ (connections, migrations, seeds, relations)   routes/   utils/
├── resources/      # Vite: 9 entradas .html, css/ e js/ (api, components, hooks, pages, types, utils)
├── docker/         # Dockerfiles (node, nginx), prometheus, grafana (provisioning)
├── docs/           # modelo.md, arquitetura.md, img/
├── docker-compose.yml   vite.config.js   tsconfig.json   .env.example   .env.docker
```
