# Modelo de dados

Cinco tabelas no Postgres (migrations em `database/migrations/`):

- **1×N:** um usuário tem vários agendamentos, e uma barbearia recebe vários agendamentos.
- **N×N:** `users` ↔ `barbershops` pela tabela pivô `barbershop_clients` ("barbearias que eu frequento"). É ela que libera a sala de chat da barbearia.
- **Imagem:** `users.picture` guarda o nome do arquivo gravado no volume `storage-volume` (`storage/users/`).
- **Chat:** `messages` guarda o histórico de cada sala. Quem grava é o worker da fila `save-message`.

```mermaid
erDiagram
    users ||--o{ appointments : "agenda (1×N)"
    barbershops ||--o{ appointments : "recebe (1×N)"
    users ||--o{ barbershop_clients : "frequenta"
    barbershops ||--o{ barbershop_clients : "é frequentada"
    barbershops ||--o{ messages : "sala do chat"
    users |o--o{ messages : "escreve"

    users {
        int id PK
        varchar name
        varchar email UK
        text password "bcrypt"
        varchar phone "nullable"
        text picture "nullable, nome do arquivo no storage-volume"
        timestamp created_at
        timestamp updated_at
    }

    barbershops {
        int id PK
        varchar name
        text description "nullable"
        varchar address "nullable"
        varchar neighborhood "nullable"
        varchar city "default Piracaia"
        varchar whatsapp "nullable"
        varchar logo "nullable"
        timestamp created_at
        timestamp updated_at
    }

    barbershop_clients {
        int id PK
        int id_user FK
        int id_barbershop FK
        timestamp created_at
    }

    appointments {
        int id PK
        int id_user FK
        int id_barbershop FK
        varchar service
        timestamp scheduled_at
        text notes "nullable"
        timestamp created_at
        timestamp updated_at
    }

    messages {
        int id PK
        int id_barbershop FK
        int id_user FK "nullable (SET NULL)"
        text text
        timestamp sent_at
    }
```

`barbershop_clients` tem `UNIQUE (id_user, id_barbershop)`. Apagar uma barbearia apaga junto os agendamentos, as mensagens e os vínculos dela (`ON DELETE CASCADE`).
