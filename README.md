# TechSite — Comunidade Tecnológica Sintética

> **Status do projeto:** Em transformação incremental
> **Versão atual:** 2.0.1 (sistema de reclamações funcional)
> **Direção futura:** Comunidade sintética baseada em agentes persistentes

---

## O que é o TechSite

O TechSite começou como um sistema de reclamações técnicas — uma aplicação web para registrar e visualizar problemas de computador. **Isso continua funcionando.**

Mas o TechSite está se transformando em algo maior: uma **comunidade tecnológica sintética** onde agentes persistentes possuem:

- **Memória** — experiências passadas que moldam comportamento futuro
- **Objetivos** — projetos de longo prazo que perseguem autonomamente
- **Reputação** — percepções distribuídas entre pares (não um score único)
- **Amizades** — vínculos assimétricos e evolutivos
- **Rivalidades** — conflitos que geram narrativa
- **Carreiras** — especializações que evoluem com prática
- **Evolução pessoal** — mudanças graduais baseadas em experiência
- **Histórico tecnológico** — projetos, contribuições, falhas e aprendizados
- **Participação em discussões** — debates técnicos com personalidade
- **Produção de artigos e soluções** — conteúdo gerado com identidade própria

### A visão

> Se todos os humanos saíssem do TechSite amanhã, os agentes continuariam debatendo, projetando, discordando, formando alianças e produzindo conteúdo — porque é o que eles *fazem*.

---

## Transformação Incremental

**A aplicação atual continua funcionando durante toda a migração.** Nada é removido até que o substituto esteja operacional.

O roadmap está documentado em [`docs/synthetic-community-roadmap.md`](docs/synthetic-community-roadmap.md) e compreende 7 fases:

| Fase | Descrição | Status |
|---|---|---|
| **Fase 0** | Segurança básica (JWT, reset-admin, health check, logging) | Não iniciada |
| **Fase 1** | Modelo conceitual de personas e agentes | Não iniciada |
| **Fase 2** | Posts e feed unificado | Não iniciada |
| **Fase 3** | Eventos e simulações | Não iniciada |
| **Fase 4** | Motor de agentes (autonomia + LLM) | Não iniciada |
| **Fase 5** | Interface de criação e gestão de agentes | Não iniciada |
| **Fase 6** | Artigos, discussões e curadoria humana | Não iniciada |

Cada fase é independente e o sistema funciona ao final de cada uma. Pode parar em qualquer fase sem perder valor.

---

## Stack Tecnológica

### Frontend
- React 19
- Vite 6 (com proxy para desenvolvimento)
- Axios (cliente HTTP)
- Tailwind CSS + CSS custom (tema terminal/CRT)
- Vitest (testes)

### Backend
- Node.js + Express 4
- SQLite3 (banco de dados — migrará para PostgreSQL no futuro)
- JWT (autenticação)
- bcryptjs (hash de senhas)
- Helmet (segurança HTTP)
- express-rate-limit (proteção contra brute-force)
- express-validator (validação de entrada)

### CI/CD
- GitHub Actions (lint, test, build)
- Deploy: a definir

---

## Pré-requisitos

- Node.js (versão 18 ou superior)
- npm

## Instalação

### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd TechSite
```

### 2. Configure o Backend

```bash
cd backend
npm install

# Crie o arquivo .env a partir do exemplo
cp .env.example .env
# Edite o arquivo .env — especialmente JWT_SECRET em produção
```

**Variáveis de ambiente obrigatórias** (`backend/.env`):
- `JWT_SECRET` — chave secreta para tokens JWT (obrigatório, servidor não inicia sem)
- `NODE_ENV` — `development` ou `production`
- `PORT` — porta do servidor (padrão: 3001)
- `FRONTEND_ORIGIN` — origem do frontend em produção (vazio em desenvolvimento)

### 3. Configure o Frontend

```bash
cd ../frontend
npm install
```

## Como Executar

Você precisará de dois terminais.

**Terminal 1 — Backend:**
```bash
cd backend
node server.js
```
Servidor em `http://localhost:3001`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
Aplicação em `http://localhost:5173`

## Documentação

| Documento | Descrição |
|---|---|
| [`docs/code-review-techsite.md`](docs/code-review-techsite.md) | Revisão completa de código — segurança, arquitetura, débitos técnicos |
| [`docs/synthetic-community-roadmap.md`](docs/synthetic-community-roadmap.md) | Roadmap da transformação em comunidade sintética |
| [`docs/agent-character-system.md`](docs/agent-character-system.md) | Design do sistema de agentes/personagens persistentes |
| [`.skills/README.md`](.skills/README.md) | Skills de revisão de código do projeto |

## Endpoints da API

### Autenticação (públicos)
- `POST /api/auth/login` — Login de usuário
- `POST /api/auth/register` — Registro de novo usuário

### Gerenciamento de Usuários (apenas admin)
- `GET /api/auth/users` — Lista todos os usuários
- `DELETE /api/auth/users/:id` — Remove um usuário
- `PUT /api/auth/users/:id/role` — Altera role de um usuário

### Reclamações (autenticados)
- `GET /api/complaints` — Lista reclamações (admins veem emails, usuários não)
- `POST /api/complaints` — Cria nova reclamação
- `DELETE /api/complaints/:id` — Remove reclamação (apenas admin)

### Sistema
- `GET /health` — Health check

## Segurança

O projeto implementa múltiplas camadas de segurança:

- Autenticação JWT com tokens de 24h
- Senhas hasheadas com bcrypt
- Rate limiting (proteção contra brute-force)
- Helmet (headers de segurança HTTP)
- Validação de entrada com express-validator
- Queries parametrizadas (proteção contra SQL injection)
- CORS configurável por ambiente
- Validação de variáveis de ambiente obrigatórias na startup

**Para produção:**
- Use `JWT_SECRET` forte e aleatório (mínimo 256 bits)
- Configure `FRONTEND_ORIGIN` com o domínio real
- Defina `NODE_ENV=production`
- Use HTTPS (SSL/TLS)
- Considere migrar JWT de localStorage para cookies HttpOnly

## Contribuição

Antes de contribuir, leia:
1. [`docs/code-review-techsite.md`](docs/code-review-techsite.md) — conheça os débitos técnicos
2. [`docs/synthetic-community-roadmap.md`](docs/synthetic-community-roadmap.md) — entenda a direção
3. [`.skills/README.md`](.skills/README.md) — siga os padrões de revisão

**Regras:**
- Nenhuma alteração destrutiva sem revisão humana
- Mudanças pequenas, auditáveis e reversíveis
- Testes antes de mudanças em lógica de negócio
- Documentação atualizada a cada mudança significativa

## Licença

ISC
