# Agent Skills Marketplace

Marketplace agregador APM com grupos instaláveis de skills compartilhadas para os fluxos de desenvolvimento do time.

## Skills incluídas

| Skill | Uso |
| --- | --- |
| `development-flow` | Aplicar gates de branch, validação, auditoria, commit e push. |
| `security-best-practices` | Criar e revisar JavaScript ou TypeScript para Node.js com práticas seguras. |
| `write-quality-javascript` | Criar, revisar e refatorar JavaScript claro, seguro e testável. |
| `write-quality-tests` | Criar e revisar testes orientados a comportamento com Arrange, Act e Assert. |
| `write-bem-css` | Criar, revisar e refatorar CSS modular seguindo a convenção BEM. |
| `write-modern-react` | Criar, revisar e refatorar interfaces React modernas, acessíveis e sustentáveis. |

As quatro skills originais foram importadas de
[`ruhanreis/stream-processing`](https://github.com/ruhanreis/stream-processing/tree/main/.agents/skills),
no commit `6a6638804d938272905c52c0fc82c23defb4765b`.
As skills `write-bem-css` e `write-modern-react` foram desenvolvidas diretamente neste repositório.

## Grupos disponíveis

| Pacote | Skills incluídas |
| --- | --- |
| `development-workflow` | `development-flow` |
| `javascript-quality` | `write-quality-javascript`, `write-quality-tests` |
| `node-security` | `security-best-practices` |
| `react-frontend` | `write-quality-javascript`, `write-quality-tests`, `write-modern-react`, `write-bem-css` |
| `all-skills` | Todas as skills do catálogo |

## Instalação pelo marketplace

Instale o [APM](https://microsoft.github.io/apm/), registre este marketplace uma vez e instale somente o grupo necessário:

```bash
apm marketplace add ruhanreis/agent-skills
apm install react-frontend@agent-skills
```

Outros exemplos:

```bash
apm install development-workflow@agent-skills
apm install javascript-quality@agent-skills
apm install node-security@agent-skills
apm install all-skills@agent-skills
```

Os grupos são combináveis. Cada instalação é adicionada ao `apm.yml` do projeto consumidor e fixada no `apm.lock.yaml`.

## Instalação direta

O pacote raiz continua disponível para compatibilidade e instala todas as skills:

```bash
apm install ruhanreis/agent-skills
```

Para fixar uma release:

```bash
apm install ruhanreis/agent-skills#v0.4.0
```

Para instalar somente uma skill:

```bash
apm install ruhanreis/agent-skills#v0.4.0 --skill write-quality-javascript
```

O APM disponibiliza as skills no local reconhecido pelo agente configurado no projeto consumidor.

## Desenvolvimento

As fontes canônicas ficam em `.apm/skills/<nome-da-skill>/`. Cada skill contém um `SKILL.md` e pode incluir `agents/`, `references/`, `scripts/` ou `assets/` quando necessários.

Cada grupo possui um pacote em `plugins/<nome-do-grupo>/`. Esses pacotes referenciam diretamente os diretórios canônicos por caminhos relativos, portanto não existem cópias das skills para sincronizar. Quando o grupo vem do marketplace remoto, o APM mantém essas dependências dentro do mesmo repositório e commit. O `marketplace` declarado no `apm.yml` raiz publica os grupos para os formatos Claude/APM e Codex.

Antes de publicar uma alteração:

```bash
apm audit --ci
apm pack --dry-run --verbose
apm marketplace check
```

Para gerar o bundle distribuível:

```bash
apm pack --archive
```

Bundles intermediários gerados em `build/` não devem ser versionados. Os índices do marketplace gerados em `.claude-plugin/marketplace.json` e `.agents/plugins/marketplace.json` devem ser versionados em uma publicação.
