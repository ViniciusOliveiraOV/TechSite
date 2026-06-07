# Code Review — TechSite

> **Documento interno.** Sujeito a mudanças frequentes. Reflete o estado atual da análise técnica.

**Data:** 07/06/2026
**Revisor:** OWL (via análise estática da codebase)
**Escopo:** Revisão completa de segurança, arquitetura, código e processos

---

## Resumo Executivo

O TechSite é uma aplicação web full-stack funcional de sistema de reclamações técnicas. A base é sólida para um projeto em estágio inicial: stack moderna (React 19, Vite 6, Express 4), middlewares de segurança implementados (Helmet, rate-limit, express-validator), autenticação JWT funcional e queries parametrizadas contra SQL injection.

Porém, a aplicação possui **3 achados críticos** que devem ser resolvidos antes de qualquer evolução para a fase de comunidade sintética, além de achados moderados e menores que afetam manutenibilidade, segurança em produção e qualidade de código.

**Risco geral atual: MODERADO-ALTO** (funcional para desenvolvimento, não pronto para produção).

---

## Achados Críticos

### CRIT-01: Rota `/api/auth/reset-admin` exposta sem autenticação

**Arquivo:** `backend/routes/auth.js` (linhas 252-270)
**Severidade:** CRÍTICA

A rota `POST /api/auth/reset-admin` permite deletar e recriar o usuário admin com senha fixa `admin123` **sem qualquer autenticação**. Qualquer pessoa com acesso à API pode resetar o admin a qualquer momento.

```javascript
// VULNERÁVEL — sem auth
router.post('/reset-admin', (req, res) => {
  const adminPassword = bcrypt.hashSync('admin123', 10);
  db.run(`DELETE FROM users WHERE username = 'admin'`, ...);
  db.run(`INSERT INTO users ...`, ['admin', adminPassword, 'admin'], ...);
});
```

**Impacto:** Comprometimento total do sistema. Atacante pode assumir o admin e deletar todos os dados.

**Remediação:** Remover a rota imediatamente. Se necessário manter para desenvolvimento, proteger com:
- Middleware de autenticação admin
- Verificação de `NODE_ENV !== 'production'`
- Token de segurança adicional

---

### CRIT-02: `JWT_SECRET` sem validação de startup

**Arquivo:** `backend/server.js` (linha 106), `backend/middleware/auth.js` (linha 17), `backend/routes/auth.js` (linha 145)
**Severidade:** CRÍTICA

O `JWT_SECRET` é usado em múltiplos arquivos via `process.env.JWT_SECRET`, mas **não há validação na inicialização do servidor**. Se a variável não estiver definida, o servidor inicia normalmente e:
- Tokens são assinados com `undefined` (válidos mas inseguros)
- Qualquer string pode ser um token válido
- A aplicação parece funcionar mas está completamente vulnerável

Além disso, **não existe arquivo `.env.example`** no backend para documentar as variáveis necessárias.

**Remediação:**
```javascript
// No topo de server.js, antes de tudo:
const REQUIRED_ENV = ['JWT_SECRET'];
for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    console.error(`FATAL: ${key} não definida. Abortando.`);
    process.exit(1);
  }
}
```

---

### CRIT-03: Senha padrão `admin123` hardcoded e salt rounds reduzidos

**Arquivo:** `backend/routes/auth.js` (linhas 71, 172)
**Severidade:** CRÍTICA

A senha padrão `admin123` está hardcoded no código-fonte em dois pontos:
- Linha 71: criação do admin na inicialização do banco
- Linha 172: rota de registro (salt rounds reduzido para 10)

Além disso, os comentários indicam "Reduced salt rounds for development" — se esse código for para produção sem ajuste, a segurança do hash fica comprometida.

**Remediação:**
- Mover senha padrão para variável de ambiente (`DEFAULT_ADMIN_PASSWORD`)
- Usar salt rounds mínimo de 12 em produção
- Forçar troca de senha no primeiro login

---

## Achados Moderados

### MOD-01: JWT armazenado em localStorage (vulnerável a XSS)

**Arquivo:** `frontend/src/api.js` (linha 10), `frontend/src/Login.jsx` (linha 18)
**Severidade:** MODERADA

O token JWT é armazenado em `localStorage`, que é acessível por qualquer JavaScript na página. Se houver qualquer vulnerabilidade XSS (incluindo via dependências de terceiros), o token pode ser roubado.

**Remediação:** Migrar para cookies `HttpOnly` + `Secure` + `SameSite=Strict`. Requer mudanças no backend (Set-Cookie no login) e frontend (remover interceptor de Authorization).

---

### MOD-02: Logs de debug em produção

**Arquivo:** `backend/middleware/auth.js` (linhas 6, 9, 22), `backend/routes/complaints.js` (linhas 8, 24, 54-56, 58, 64, 71, 81), `backend/routes/auth.js` (linhas 159, 163)
**Severidade:** MODERADA

Diversos `console.log` expõem informações sensíveis:
- Headers de autenticação (parcialmente)
- Dados de requisição (body com senhas em texto claro no register)
- Caminho do banco de dados
- Tokens JWT parciais

Em produção, esses logs podem ir para sistemas de monitoramento e expor dados sensíveis.

**Remediação:**
- Usar biblioteca de logging estruturado (pino ou winston)
- Nunca logar senhas, tokens ou dados pessoais
- Desabilitar logs debug em produção via nível de log

---

### MOD-03: CORS permissivo em desenvolvimento

**Arquivo:** `backend/server.js` (linhas 49-71)
**Severidade:** MODERADA

Em desenvolvimento (sem `FRONTEND_ORIGIN` definido), o CORS aceita qualquer origem:
```javascript
if (!process.env.FRONTEND_ORIGIN && !isProd) {
  return callback(null, true); // Aceita qualquer origem
}
```

Se `NODE_ENV` não estiver explicitamente configurado, o modo production não ativa e o CORS fica aberto.

**Remediação:**
- Definir `NODE_ENV=development` explicitamente em `.env`
- Em produção, rejeitar se `FRONTEND_ORIGIN` não estiver definido
- Remover o fallback permissivo

---

### MOD-04: Validação de entrada fraca para senhas

**Arquivo:** `backend/routes/auth.js` (linhas 39-54)
**Severidade:** MODERADA

A validação de senha aceita mínimo de 4 caracteres sem requisitos de complexidade:
```javascript
body('password')
  .isLength({ min: 4, max: 128 })
```

Os requisitos de complexidade (maiúscula, minúscula, número) estão comentados "para desenvolvimento".

**Remediação:** Reativar validação de complexidade. Mínimo de 8 caracteres com pelo menos 3 dos 4 tipos (maiúscula, minúscula, número, especial).

---

### MOD-05: Sem tratamento de erros global no Express

**Arquivo:** `backend/server.js`
**Severidade:** MODERADA

Não há middleware de tratamento de erros global (`app.use((err, req, res, next) => ...)`). Erros não tratados podem:
- Expor stack traces em respostas HTTP
- Deixar requisições penduradas (memory leak)
- Causar crash do servidor sem log adequado

**Remediação:**
```javascript
// Após todas as rotas
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});
```

---

### MOD-06: Sem health check endpoint

**Arquivo:** `backend/server.js`
**Severidade:** MODERADA

Não existe endpoint de health check (`/health` ou `/status`). Sem isso:
- Load balancers não podem verificar se o servidor está saudável
- Monitoramento é difícil
- Deploy sem downtime (rolling update) não é possível

**Remediação:**
```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
```

---

### MOD-07: `reportWebVitals` legado do CRA conflita com Vite

**Arquivo:** `frontend/src/index.js` (linha 17), `frontend/src/reportWebVitals.js`
**Severidade:** MODERADA

O arquivo `index.js` (CRA legacy) chama `reportWebVitals()` que importa `web-vitals` — uma dependência que não está no `package.json`. O `main.jsx` (Vite) não usa isso, mas o arquivo legado ainda existe e pode causar confusão.

**Remediação:** Remover `frontend/src/index.js` e `frontend/src/reportWebVitals.js` (são resquícios do Create React App).

---

### MOD-08: Dois arquivos de configuração ESLint conflitantes

**Arquivo:** `eslint.config.js` (raiz) e `frontend/eslint.config.js`
**Severidade:** MODERADA

Existem dois arquivos de configuração ESLint:
- `eslint.config.js` (raiz) — configuração flat do ESLint 9 para JS/JSX
- `frontend/eslint.config.js` — configuração diferente, também flat, mas com plugins React

O workflow do GitHub Actions usa `npm run lint` no diretório `frontend`, que pode usar a config errada. Além disso, o backend não tem ESLint configurado.

**Remediação:**
- Consolidar configuração ESLint na raiz com suporte a ambos os projetos
- Adicionar ESLint ao backend
- Remover `frontend/eslint.config.js` (manter uma única fonte de verdade)

---

## Achados Menores

### MIN-01: `csurf` instalado mas não utilizado

**Arquivo:** `backend/package.json` (linha 15)
**Severidade:** BAIXA

O pacote `csurf` está nas dependências mas está comentado no código. O `api.js` do frontend configura `withCredentials: true` para CSRF mas o backend não implementa.

**Remediação:** Remover `csurf` das dependências ou implementar CSRF corretamente.

---

### MIN-02: `index.css` legado conflita com Tailwind

**Arquivo:** `frontend/src/index.css`
**Severidade:** BAIXA

O `index.css` contém estilos legados do CRA (`font-family: -apple-system`, `background-color: lightcyan`) que conflitam com o tema terminal/CRT do `App.css`. O `main.jsx` importa `index.css`, então esses estilos são aplicados.

**Remediação:** Limpar `index.css` para conter apenas resets necessários ou remover o import de `index.css` em `main.jsx`.

---

### MIN-03: Teste legado do CRA em `App.test.js`

**Arquivo:** `frontend/src/App.test.js`
**Severidade:** BAIXA

O teste verifica por "learn react" — texto que não existe mais no App. O teste falha silenciosamente.

**Remediação:** Remover `App.test.js` ou atualizar para testar o componente real.

---

### MIN-04: `tsconfig.json` na raiz sem uso

**Arquivo:** `tsconfig.json` (raiz)
**Severidade:** BAIXA

O projeto não usa TypeScript, mas existe um `tsconfig.json` na raiz. Isso pode causar confusão.

**Remediação:** Remover ou documentar que é para uso futuro.

---

### MIN-05: Sem `.gitignore` para o banco de dados

**Arquivo:** `.gitignore`
**Severidade:** BAIXA

O banco de dados `backend/db/complaints.db` não está no `.gitignore`. Se não for intencional, pode ser commitado.

**Remediação:** Adicionar `backend/db/*.db` ao `.gitignore`.

---

### MIN-06: Sem limitação de taxa específica para registro de reclamações

**Arquivo:** `backend/routes/complaints.js`
**Severidade:** BAIXA

Não há rate limiting específico para `POST /complaints`. O rate limiter global (100 req/15min) pode ser insuficiente para prevenir spam de reclamações.

**Remediação:** Adicionar rate limiter específico para criação de reclamações (ex: 10 por minuto).

---

### MIN-07: `console.log` no frontend em produção

**Arquivo:** `frontend/src/App.jsx` (linhas 54, 56, 60, 64, 80, 107, 109, 111, 113, 116), `frontend/src/api.js` (linha 16)
**Severidade:** BAIXA

Múltiplos `console.log` no frontend expõem dados de requisições e respostas no console do navegador.

**Remediação:** Remover ou usar `console.debug` com flag de desenvolvimento.

---

### MIN-08: Sem validação de email no backend

**Arquivo:** `backend/routes/complaints.js` (linha 44)
**Severidade:** BAIXA

O campo `email` é aceito sem validação de formato. O frontend usa `type="email"` mas isso não é validado no backend.

**Remediação:** Adicionar `body('email').isEmail()` na validação.

---

### MIN-09: Deploy workflow é placeholder

**Arquivo:** `.github/workflows/deploy.yml`
**Severidade:** BAIXA

O workflow de deploy apenas executa `echo "Deploying to production..."`. Sem deploy real configurado.

**Remediação:** Configurar deploy real quando a infraestrutura estiver pronta.

---

### MIN-10: Sem `package-lock.json` ou `yarn.lock`

**Severidade:** BAIXA

Não há lockfiles commitados. Isso pode causar inconsistências entre ambientes.

**Remediação:** Commit o lockfile do gerenciador de pacotes utilizado.

---

## Riscos de Segurança — Resumo

| Risco | Severidade | Status |
|---|---|---|
| Rota reset-admin sem auth | CRÍTICA | Aberto |
| JWT_SECRET sem validação | CRÍTICA | Aberto |
| Senha padrão hardcoded | CRÍTICA | Aberto |
| JWT em localStorage (XSS) | MODERADA | Aberto |
| Logs com dados sensíveis | MODERADA | Aberto |
| CORS permissivo | MODERADA | Aberto |
| Validação de senha fraca | MODERADA | Aberto |
| Sem error handler global | MODERADA | Aberto |
| Sem health check | MODERADA | Aberto |
| Sem `.gitignore` para .db | BAIXA | Aberto |
| Sem lockfile | BAIXA | Aberto |

---

## Plano de Correção por Fases

### Fase 0 — Segurança Básica (URGENTE)

**Objetivo:** Fechar vulnerabilidades críticas antes de qualquer outra mudança.

1. Remover ou proteger rota `/api/auth/reset-admin`
2. Adicionar validação de `JWT_SECRET` na startup
3. Criar `backend/.env.example`
4. Adicionar `backend/db/*.db` ao `.gitignore`
5. Adicionar health check endpoint
6. Adicionar error handler global
7. Remover `console.log` com dados sensíveis do auth middleware
8. Remover arquivos legados (`frontend/src/index.js`, `frontend/src/reportWebVitals.js`, `frontend/src/App.test.js`)

### Fase 1 — Consolidação

**Objetivo:** Limpar dívida técnica e preparar base para evolução.

1. Consolidar ESLint (remover configs conflitantes)
2. Limpar `index.css` legado
3. Remover `csurf` não utilizado
4. Adicionar ESLint ao backend
5. Adicionar validação de email nas reclamações
6. Adicionar rate limiting específico para POST /complaints
7. Mover senha padrão para variável de ambiente
8. Commit lockfile

### Fase 2 — Hardening

**Objetivo:** Preparar para produção.

1. Migrar JWT de localStorage para cookies HttpOnly
2. Implementar logging estruturado (pino)
3. Reativar validação de complexidade de senha
4. Configurar CORS restritivo em produção
5. Adicionar testes no backend
6. Configurar deploy real

### Fase 3 — Evolução para Comunidade Sintética

**Objetivo:** Iniciar a transformação para comunidade de agentes.

1. Implementar modelo de dados de agentes/personas
2. Implementar sistema de memória
3. Implementar sistema de posts generalizado
4. Implementar feed unificado

---

## Arquivos que Devem ser Alterados Primeiro

1. `backend/routes/auth.js` — Remover rota reset-admin, mover senha para env
2. `backend/server.js` — Adicionar validação de JWT_SECRET, error handler, health check
3. `.gitignore` — Adicionar `backend/db/*.db`
4. Criar `backend/.env.example`

## Arquivos que NÃO Devem ser Tocados Ainda

1. `frontend/src/App.jsx` — Funcional, mudanças são para Fase 3+
2. `frontend/src/ComplaintForm.jsx` — Funcional, será generalizado na Fase 3
3. `frontend/src/ComplaintList.jsx` — Funcional, será substituído pelo Feed na Fase 3
4. `frontend/src/UserManagement.jsx` — Funcional, será expandido na Fase 3
5. `backend/db/complaints.db` — NUNCA modificar diretamente
6. `.env` — NUNCA modificar (contém secrets)

---

## Oportunidades de Refatoração Incremental

1. **Extrair conexão SQLite para módulo separado** — Atualmente `new sqlite3.Database()` é instanciado em múltiplos arquivos. Um módulo `db/connection.js` centralizaria isso.

2. **Extrair `require('../middleware/auth')` inline** — Em `complaints.js` e `auth.js`, o middleware é importado inline com `require('../middleware/auth').authenticateToken`. Importar no topo do arquivo é mais limpo.

3. **Criar camada de serviço** — Separar lógica de negócio das rotas. `routes/complaints.js` mistura HTTP com acesso a banco. Um `services/complaints.js` isolaria a lógica.

4. **Tipagem JSDoc** — Adicionar anotações JSDoc para melhor IDE support sem migrar para TypeScript.

5. **Constants file** — Extrair valores mágicos (`'admin123'`, `'24h'`, `'10mb'`) para um arquivo de constantes.

---

## Conclusão

O TechSite tem uma base funcional e uma direção arquitetural clara para a transformação em comunidade sintética. Porém, as 3 vulnerabilidades críticas (reset-admin sem auth, JWT_SECRET sem validação, senha hardcoded) devem ser resolvidas **imediatamente** antes de qualquer evução.

A Fase 0 de segurança básica pode ser completada em 1-2 horas de trabalho focado e não requer mudanças arquiteturais significativas. Após isso, o projeto estará pronto para a consolidação (Fase 1) e subsequente evolução para a comunidade sintética.
