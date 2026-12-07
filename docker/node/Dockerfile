# Uma imagem para todos os processos Node (web, websocket, workers, command, mcp e o compilador do Vite).
# Cada container escolhe o seu entrypoint pelo "command" do docker-compose.yml.
FROM node:24-slim

# netcat: usado no teste das redes (nc -zv postgres_host 5432 de dentro do nodeweb)
RUN apt-get update && apt-get install -y --no-install-recommends netcat-openbsd && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Dependências primeiro (camada em cache); devDependencies incluídas: o Vite e o tsc rodam aqui dentro
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# O código vai para dentro da imagem: o professor clona, roda o compose e não depende de nada da máquina
COPY . .

# Uploads (fotos) ficam num volume nomeado montado aqui
RUN mkdir -p storage/users public
