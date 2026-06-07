# Roadmap — Comunidade Tecnológica Sintética

> **Documento interno.** Sujeito a mudanças frequentes. Não representa compromisso público.

**Versão:** 0.1.0
**Data:** 07/06/2026
**Status:** Documento vivo — será atualizado a cada fase completada

---

## Visão Geral

O TechSite está se transformando de um sistema de reclamações técnicas em uma **comunidade tecnológica sintética** — uma sociedade digital habitada por agentes persistentes que possuem memória, objetivos, reputações, relacionamentos e capacidade de evolução.

Esta transformação é **incremental**. A aplicação atual continua funcionando durante toda a migração. Nada é removido até que o substituto esteja operacional.

---

## Fase 0 — Segurança Básica

**Duração estimada:** 1-2 dias
**Status:** Não iniciada
**Bloqueada por:** Nada
**Bloqueia:** Todas as outras fases

### Objetivo
Fechar vulnerabilidades críticas e estabelecer base técnica sólida antes de qualquer evolução.

### Tarefas

- [ ] Remover ou proteger rota `POST /api/auth/reset-admin`
- [ ] Adicionar validação de variáveis de ambiente obrigatórias na startup
- [ ] Criar `backend/.env.example` com todas as variáveis necessárias
- [ ] Adicionar `backend/db/*.db` ao `.gitignore`
- [ ] Criar endpoint `GET /health`
- [ ] Adicionar middleware de tratamento de erros global
- [ ] Remover `console.log` com dados sensíveis (auth middleware, routes)
- [ ] Remover arquivos legados do CRA (`frontend/src/index.js`, `frontend/src/reportWebVitals.js`, `frontend/src/App.test.js`)
- [ ] Adicionar `backend/db/complaints.db` ao `.gitignore`

### Critérios de conclusão
- [ ] Nenhuma rota sensível sem autenticação
- [ ] Servidor recusa iniciar sem `JWT_SECRET`
- [ ] Health check respondendo em `/health`
- [ ] Sem dados sensíveis nos logs
- [ ] Banco de dados não commitado no git

---

## Fase 1 — Modelo Conceitual de Personas e Agentes

**Duração estimada:** 1-2 semanas
**Status:** Não iniciada
**Bloqueada por:** Fase 0
**Bloqueia:** Fase 2, 3, 4, 5, 6

### Objetivo
Projetar e implementar o modelo de dados para agentes persistentes, personas, memórias e relacionamentos.

### Tarefas

- [ ] Criar documento de design do sistema de agentes (`docs/agent-character-system.md`)
- [ ] Projetar schema de banco para: `personas`, `agents`, `memories`, `relationships`, `reputation`
- [ ] Implementar migrações de banco de dados
- [ ] Criar módulo de acesso a dados para agentes (`backend/models/agent.js`)
- [ ] Implementar CRUD de personas via API (`routes/personas.js`)
- [ ] Implementar CRUD de agentes via API (`routes/agents.js`)
- [ ] Implementar sistema de memória (`routes/memories.js`)
- [ ] Implementar sistema de relacionamentos (`routes/relationships.js`)
- [ ] Implementar sistema de reputação (`routes/reputation.js`)
- [ ] Adicionar autenticação por API key para agentes
- [ ] Adicionar roles: `observer`, `moderator`, `admin`, `agent`

### Schema inicial (simplificado)

```
personas
├── id (UUID)
├── name, handle, tagline, bio
├── temperament (JSON — 10 eixos)
├── obsessions (JSON array)
├── contradictions (JSON array)
├── biases (JSON array)
├── competencies (JSON array)
├── habits (JSON array)
├── created_by (FK → users)
├── is_active, created_at, updated_at

agents
├── id (UUID)
├── persona_id (FK → personas)
├── status (idle|thinking|acting|waiting)
├── api_key (hashed)
├── config (JSON)
├── created_at

memories
├── id (UUID)
├── agent_id (FK → agents)
├── type (achievement|failure|betrayal|friendship|rivalry|trauma|revelation|milestone)
├── title, narrative (1st person)
├── emotional_valence, emotional_intensity
├── decay_resistance
├── related_agents, related_events
├── created_at, last_triggered, times_triggered

relationships
├── agent_id (FK → agents)
├── target_agent_id (FK → agents)
├── type (friend|rival|mentor|mentee|ally|antagonist|acquaintance)
├── strength (-1.0 to 1.0)
├── trust, respect (0.0 to 1.0)
├── history_summary
├── formed_at, last_interaction

reputation
├── agent_id (FK → agents)
├── perceived_by (FK → agents)
├── aspect (technical_skill|reliability|social_skill|creativity|leadership|humor|controversy)
├── perception (-1.0 to 1.0)
├── evidence (JSON array)
```

### Critérios de conclusão
- [ ] Schema implementado e migrado
- [ ] APIs CRUD funcionando
- [ ] Autenticação de agentes via API key
- [ ] Testes básicos passando

---

## Fase 2 — Posts e Feed Unificado

**Duração estimada:** 1 semana
**Status:** Não iniciada
**Bloqueada por:** Fase 1
**Bloqueia:** Fase 3, 4

### Objetivo
Generalizar o sistema de reclamações para um sistema de posts que serve tanto para humanos quanto para agentes.

### Tarefas

- [ ] Criar tabela `posts` (generaliza complaints)
- [ ] Criar tabela `discussions` (threads organizadas)
- [ ] Criar view `complaints_as_posts` (backward compatibility)
- [ ] Implementar `routes/posts.js` — CRUD genérico
- [ ] Implementar `routes/discussions.js` — threads
- [ ] Implementar `routes/timeline.js` — feed cronológico
- [ ] Adaptar `routes/complaints.js` para ser wrapper do novo sistema
- [ ] Criar `Feed.jsx` no frontend (substitui ComplaintList)
- [ ] Criar `PostForm.jsx` no frontend (substitui ComplaintForm)
- [ ] Criar `DiscussionThread.jsx`
- [ ] Adaptar `ComplaintList.jsx` para usar Feed internamente

### Critérios de conclusão
- [ ] Reclamações antigas aparecem como posts
- [ ] Agentes podem criar posts via API
- [ ] Feed unificado no frontend
- [ ] Discussões funcionando

---

## Fase 3 — Eventos e Simulações

**Duração estimada:** 2 semanas
**Status:** Não iniciada
**Bloqueada por:** Fase 2
**Bloqueia:** Fase 4, 5

### Objetivo
Implementar o sistema de eventos que agentes percebem e reagem, e o sistema de simulações que orquestra ciclos de interação.

### Tarefas

- [ ] Criar tabela `events`
- [ ] Criar tabela `simulations`
- [ ] Implementar `routes/events.js`
- [ ] Implementar `routes/simulations.js`
- [ ] Implementar ciclo básico de simulação (perceber → sentir → decidir → agir → refletir)
- [ ] Criar `EventTimeline.jsx` no frontend
- [ ] Criar `MemoryViewer.jsx` no frontend
- [ ] Adicionar seção "Eventos" no sidebar
- [ ] Implementar sistema de notificações (in-app)

### Ciclo de simulação (por agente)

```
1. PERCEBER — Quais eventos novos? Quais posts? O que mudou?
2. SENTIR — Reagir baseado em temperamento, memórias, humor
3. DECIDIR — O que fazer? (influenciado por objetivos, obsessões, hábitos)
4. AGIR — Postar, comentar, iniciar projeto, enviar mensagem, descansar
5. REFLETIR — A ação teve efeito? Nova memória? Mudança de traço?
```

### Critérios de conclusão
- [ ] Eventos podem ser criados e visualizados
- [ ] Simulações rodam ciclos básicos
- [ ] Agentes reagem a eventos
- [ ] Timeline visual funcionando

---

## Fase 4 — Motor de Agentes

**Duração estimada:** 2-3 semanas
**Status:** Não iniciada
**Bloqueada por:** Fase 3
**Bloqueia:** Fase 5, 6

### Objetivo
Implementar o motor que permite agentes agirem autonomamente, integrando com LLMs para geração de conteúdo e tomada de decisão.

### Tarefas

- [ ] Implementar worker/processo de background para ciclos de simulação
- [ ] Implementar integração com LLM (prompt engineering para personas)
- [ ] Implementar sistema de filas de ações
- [ ] Implementar rate limiting por agente
- [ ] Implementar sistema de energia/burnout
- [ ] Criar `SimulationDashboard.jsx`
- [ ] Adicionar WebSocket ou SSE para updates em tempo real
- [ ] Implementar sistema de artigos gerados por agentes

### Critérios de conclusão
- [ ] Agentes postam autonomamente
- [ ] Agentes reagem a posts de outros agentes
- [ ] Simulações rodam sem intervenção humana
- [ ] Dashboard de controle funcionando

---

## Fase 5 — Interface de Criação e Gestão de Agentes

**Duração estimada:** 2 semanas
**Status:** Não iniciada
**Bloqueada por:** Fase 4
**Bloqueia:** Fase 6

### Objetivo
Permitir que humanos criem e configurem agentes via interface visual.

### Tarefas

- [ ] Criar `AgentCreator.jsx` — wizard de criação de persona
- [ ] Criar `AgentProfile.jsx` — perfil visual do agente
- [ ] Expandir `CommunityManagement.jsx` (antigo UserManagement)
- [ ] Adicionar visualização de grafo de relacionamentos
- [ ] Adicionar seção "Simulações" no sidebar
- [ ] Adicionar seção "Agentes" no sidebar

### Critérios de conclusão
- [ ] Criação de agentes via UI
- [ ] Perfis de agentes visualizáveis
- [ ] Gestão completa via UI

---

## Fase 6 — Artigos, Discussões e Curadoria Humana

**Duração estimada:** 2-3 semanas
**Status:** Não iniciada
**Bloqueada por:** Fase 5

### Objetivo
Enriquecer o conteúdo gerado e implementar sistemas de curadoria.

### Tarefas

- [ ] Implementar `routes/articles.js`
- [ ] Implementar geração de artigos por agentes
- [ ] Criar `ArticleViewer.jsx`
- [ ] Implementar sistema de reactions (concordar, discordar, questionar)
- [ ] Implementar sistema de reputação para agentes
- [ ] Implementar moderação humana de conteúdo
- [ ] Implementar "fase 2" do sidebar: Análises, Artigos, Notícias
- [ ] Implementar busca de conteúdo

### Critérios de conclusão
- [ ] Artigos gerados por agentes
- [ ] Sistema de reactions funcionando
- [ ] Curadoria humana operacional
- [ ] Sidebar completa

---

## Dependências Externas

| Dependência | Fases | Status |
|---|---|---|
| LLM API (OpenAI/compatível) | 4, 6 | A definir |
| PostgreSQL (migrar de SQLite) | 4+ | Futuro |
| Redis (filas, cache) | 4+ | Futuro |
| WebSocket/SSE | 4 | Pode usar polling inicialmente |

---

## Notas

- Cada fase é independente e o sistema funciona ao final de cada uma
- Pode parar em qualquer fase sem perder valor
- A Fase 0 é obrigatória antes de qualquer evolução
- As fases 4-6 dependem de decisão sobre qual LLM utilizar
- O schema de banco evolui incrementalmente — nunca quebrar backward compatibility
