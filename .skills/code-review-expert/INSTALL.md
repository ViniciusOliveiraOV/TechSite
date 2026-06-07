# Code Review Expert — Instalação Manual

Esta skill não pôde ser instalada automaticamente via `npx skills add` porque o comando requer interação do usuário (modo interativo sem flag `--yes`).

## Como instalar manualmente

Opção 1 — Via npx com flag --yes:
```bash
npx skills add sanyuan0704/sanyuan-skills --path skills/code-review-expert --yes
```

Opção 2 — Clone manual:
```bash
git clone https://github.com/sanyuan0704/sanyuan-skills.git /tmp/sanyuan-skills
cp -r /tmp/sanyuan-skills/skills/code-review-expert /home/hermes/workspace/TechSite/.skills/code-review-expert
rm -rf /tmp/sanyuan-skills
```

Opção 3 — Download via curl:
```bash
cd /home/hermes/workspace/TechSite/.skills/code-review-expert
curl -sL https://raw.githubusercontent.com/sanyuan0704/sanyuan-skills/main/skills/code-review-expert/SKILL.md -o SKILL.md
curl -sL https://raw.githubusercontent.com/sanyuan0704/sanyuan-skills/main/skills/code-review-expert/rules/project-security.md -o rules/project-security.md
# (repetir para arquivos necessários)
```

## Uso

Após instalada, utilize os checklists e guias desta skill para revisar cada alteração de código no TechSite. A skill fornece:
- Checklists de segurança
- Padrões de revisão de código
- Guias de boas práticas para Node.js/React
