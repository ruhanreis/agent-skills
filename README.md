# Agent Skills

Pacote APM com skills compartilhadas para os fluxos de desenvolvimento do time.

## Skills incluídas

| Skill | Uso |
| --- | --- |
| `development-flow` | Aplicar gates de branch, validação, auditoria, commit e push. |
| `security-best-practices` | Criar e revisar JavaScript ou TypeScript para Node.js com práticas seguras. |
| `write-quality-javascript` | Criar, revisar e refatorar JavaScript claro, seguro e testável. |
| `write-quality-tests` | Criar e revisar testes orientados a comportamento com Arrange, Act e Assert. |
| `write-bem-css` | Criar, revisar e refatorar CSS modular seguindo a convenção BEM. |
| `write-modern-react` | Criar, revisar e refatorar interfaces React modernas, acessíveis e sustentáveis. |
| `automatic-openspec-flow` | Conduzir o ciclo OpenSpec da proposta ao arquivamento sem parar entre as etapas. |

As quatro skills originais foram importadas de
[`ruhanreis/stream-processing`](https://github.com/ruhanreis/stream-processing/tree/main/.agents/skills),
no commit `6a6638804d938272905c52c0fc82c23defb4765b`.
As skills `write-bem-css`, `write-modern-react` e `automatic-openspec-flow` foram
desenvolvidas diretamente neste repositório.

## Instalação

Instale o [APM](https://microsoft.github.io/apm/) e, dentro do projeto consumidor, execute:

```bash
apm install ruhanreis/agent-skills
```

Depois que uma release for publicada, prefira fixar a tag:

```bash
apm install ruhanreis/agent-skills#v0.4.0
```

Para instalar somente uma skill:

```bash
apm install ruhanreis/agent-skills#v0.4.0 --skill write-quality-javascript
```

O APM registra a dependência em `apm.yml`, fixa a resolução em `apm.lock.yaml` e disponibiliza as skills no local reconhecido pelo agente configurado no projeto consumidor.

## Desenvolvimento

As fontes ficam em `.apm/skills/<nome-da-skill>/`. Cada skill contém um `SKILL.md` e pode incluir `agents/`, `references/`, `scripts/` ou `assets/` quando necessários.

Antes de publicar uma alteração:

```bash
apm audit --ci
apm pack --dry-run --verbose
```

Para gerar o bundle distribuível:

```bash
apm pack --archive
```

Os artefatos gerados ficam em `build/` e não devem ser versionados.
