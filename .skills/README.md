# Skills do Projeto TechSite

Este diretório contém skills (habilidades de revisão e desenvolvimento) utilizadas no projeto TechSite.

## Skills Disponíveis

### code-review-expert

Skill de revisão de código baseado no repositório [sanyuan0704/sanyuan-skills](https://github.com/sanyuan0704/sanyuan-skills).

**Localização:** `.skills/code-review-expert/`

**Status:** Instalação manual necessária (ver `INSTALL.md`)

### Como a skill code-review-expert deve ser usada

1. **Antes de cada alteração significativa de código**, consulte os checklists da skill
2. **Após cada PR ou conjunto de mudanças**, use a skill como guia de revisão
3. **Em decisões arquiteturais**, consulte os padrões recomendados

### Tipos de revisão que ela deve executar

- **Segurança:** Verificar vulnerabilidades (XSS, SQL injection, CSRF, exposição de secrets)
- **Autenticação/Autorização:** Verificar fluxos JWT, middleware de auth, controle de roles
- **Rotas Express:** Verificar validação, tratamento de erros, status HTTP corretos
- **SQLite:** Verificar queries parametrizadas, integridade referencial, migrações
- **Frontend React:** Verificar gerenciamento de estado, efeitos colaterais, acessibilidade
- **Dependências:** Verificar pacotes desatualizados, vulnerabilidades conhecidas, unused deps

### Arquivos ou diretórios que a skill deve evitar

- `node_modules/` — dependências instaladas
- `dist/` / `build/` — artefatos de build
- `.git/` — histórico git
- `backend/db/complaints.db` — banco de dados (não é código-fonte)
- `backend/.env` — variáveis de ambiente (contém secrets)
- `frontend/public/` — assets estáticos

### Regra fundamental

**Nenhuma alteração destrutiva deve ser feita sem revisão humana.**

Isso inclui:
- Remoção de rotas ou endpoints
- Alteração de esquema de banco de dados
- Mudança em lógica de autenticação ou autorização
- Remoção de dependências
- Alteração de variáveis de ambiente
- Qualquer mudança que possa quebrar a aplicação em produção

O assistente de IA deve:
1. Apresentar um plano de alteração antes de executar
2. Aguardar aprovação humana para mudanças destrutivas
3. Documentar cada mudança realizada
4. Criar backups antes de alterações em banco de dados
