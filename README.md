# Agent Skills

Pacote APM com skills compartilhadas para os fluxos de desenvolvimento do time.

## Skills incluídas

| Skill | Versão | Uso |
| --- | --- | --- |
| `development-flow` | 1.0.0 | Aplicar gates de branch, validação, auditoria, commit e push. |
| `security-best-practices` | 1.0.0 | Criar e revisar JavaScript ou TypeScript para Node.js com práticas seguras. |
| `write-quality-javascript` | 1.0.0 | Criar, revisar e refatorar JavaScript claro, seguro e testável. |
| `write-quality-tests` | 1.0.0 | Criar e revisar testes orientados a comportamento com Arrange, Act e Assert. |
| `write-bem-css` | 1.0.0 | Criar, revisar e refatorar CSS modular seguindo a convenção BEM. |
| `write-modern-react` | 1.0.0 | Criar, revisar e refatorar interfaces React modernas, acessíveis e sustentáveis. |
| `automatic-openspec-flow` | 1.0.0 | Conduzir o ciclo OpenSpec da proposta ao arquivamento sem parar entre as etapas. |

Cada skill possui versão SemVer própria, declarada no `apm.yml` do seu diretório
e incrementada quando o comportamento, as instruções ou os recursos daquela
skill mudam. O pacote agregador tem uma versão separada, no `apm.yml` da raiz,
que identifica um snapshot do conjunto completo. As duas usam convenções de tag
distintas: `<skill>-v<versão>` para uma skill e `v<versão>` para o agregador.

`security-best-practices` é distribuída sob Apache-2.0, conforme o `LICENSE.txt`
do próprio diretório. As demais seguem a licença MIT do repositório.

As quatro skills originais foram importadas de
[`ruhanreis/stream-processing`](https://github.com/ruhanreis/stream-processing/tree/main/.agents/skills),
no commit `6a6638804d938272905c52c0fc82c23defb4765b`.
As skills `write-bem-css`, `write-modern-react` e `automatic-openspec-flow` foram
desenvolvidas diretamente neste repositório.

## Instalação

Instale o [APM](https://microsoft.github.io/apm/) e, dentro do projeto consumidor, execute uma das formas abaixo.

Pacote completo, com as sete skills:

```bash
apm install ruhanreis/agent-skills
```

Uma skill isolada, pelo subdiretório correspondente:

```bash
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript
```

Uma skill isolada, pela flag `--skill`:

```bash
apm install ruhanreis/agent-skills --skill write-quality-javascript
```

O APM registra a dependência em `apm.yml`, fixa a resolução em `apm.lock.yaml` e disponibiliza as skills no local reconhecido pelo agente configurado no projeto consumidor.

### Escolhendo o harness

Sem `--target`, o APM depende de detecção automática e procura por `.claude/` ou
`CLAUDE.md`, `.github/copilot-instructions.md` e `.codex/`. Em um projeto sem
nenhum desses sinais ele encerra com código 2 sem instalar nada. Nesse caso,
declare os alvos explicitamente:

```bash
apm install ruhanreis/agent-skills --target claude,copilot,codex
```

| Target | Local de instalação |
| --- | --- |
| `claude` | `.claude/skills/<skill>/` |
| `copilot` | `.agents/skills/<skill>/` |
| `codex` | `.agents/skills/<skill>/` |

Copilot e Codex compartilham o mesmo diretório convergido e não geram duplicação.

### Fixando uma versão

O repositório ainda não possui tags publicadas, então nenhuma referência fixada
está disponível hoje. Depois que a primeira release for criada, o formato será:

```bash
# Snapshot do conjunto completo
apm install ruhanreis/agent-skills#v0.5.0

# Versão específica de uma skill
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript#write-quality-javascript-v1.0.0
```

## Desenvolvimento

As fontes ficam em `.apm/skills/<nome-da-skill>/`. Cada skill contém um `SKILL.md` e um `apm.yml`, e pode incluir `agents/`, `references/`, `scripts/` ou `assets/` quando necessários.

Antes de publicar uma alteração:

```bash
npm install
node scripts/validate-skills.mjs
apm audit --ci
apm pack --dry-run --verbose
```

`node scripts/validate-skills.mjs` confere os manifestos, o frontmatter, a
validade SemVer das versões, os caminhos referenciados pelas skills e a
sincronia entre o `apm.yml` da raiz e o `plugin.json`. Ele lista todos os
problemas em uma única execução e sai com código diferente de zero em qualquer
falha.

Para gerar o bundle distribuível:

```bash
apm pack --archive
```

Os artefatos gerados ficam em `build/` e não devem ser versionados.
