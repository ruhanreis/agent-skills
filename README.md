# Agent Skills

Catálogo de skills APM para os fluxos de desenvolvimento do time. Cada skill é
um pacote independente, com versão e ciclo de release próprios.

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
skill mudam. Cada release recebe a tag `<skill>-v<versão>` e uma entrada no
[`CHANGELOG.md`](CHANGELOG.md), que reúne o histórico das sete skills em uma
seção por skill.

Este repositório não distribui um pacote agregador. Não existe `apm.yml` nem
`plugin.json` na raiz, e nenhuma versão descreve o conjunto. Instalar o
repositório inteiro continua funcionando, porque o APM descobre as skills sem
manifesto, mas é conveniência: o que se versiona e se fixa é sempre uma skill.

`security-best-practices` é distribuída sob Apache-2.0, conforme o `LICENSE.txt`
do próprio diretório. As demais seguem a licença MIT do repositório.

As quatro skills originais foram importadas de
[`ruhanreis/stream-processing`](https://github.com/ruhanreis/stream-processing/tree/main/.agents/skills),
no commit `6a6638804d938272905c52c0fc82c23defb4765b`.
As skills `write-bem-css`, `write-modern-react` e `automatic-openspec-flow` foram
desenvolvidas diretamente neste repositório.

## Instalação

Instale o [APM](https://microsoft.github.io/apm/) e, dentro do projeto consumidor, execute uma das formas abaixo.

Uma skill, pelo subdiretório correspondente. É a forma recomendada, e a única
que fixa uma versão:

```bash
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript
```

Uma skill, pela flag `--skill`:

```bash
apm install ruhanreis/agent-skills --skill write-quality-javascript
```

Todas as sete de uma vez, por conveniência:

```bash
apm install ruhanreis/agent-skills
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

Cada release de skill recebe uma tag `<skill>-v<versão>`. Fixe-a no fragmento
para travar a resolução:

```bash
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript#write-quality-javascript-v1.0.0
```

O lockfile do consumidor passa a registrar a versão declarada:

```yaml
name: write-quality-javascript
version: 1.0.0
package_type: hybrid
```

Sem fragmento, o APM resolve o branch padrão e avisa que a dependência está
solta. Não existem tags `v<versão>` neste repositório: elas identificariam um
pacote agregador, que não é distribuído.

## Desenvolvimento

As fontes ficam em `.apm/skills/<nome-da-skill>/`. Cada skill contém um `SKILL.md` e um `apm.yml`, e pode incluir `agents/`, `references/`, `scripts/` ou `assets/` quando necessários.

O fluxo de contribuição — branch, versionamento, changelog, validação e release
— está em [`CONTRIBUTING.md`](CONTRIBUTING.md).

Antes de publicar uma alteração:

```bash
npm install
node scripts/validate-skills.mjs
node scripts/check-skill-versions.mjs
```

`node scripts/validate-skills.mjs` confere os manifestos, o frontmatter, a
validade SemVer das versões, os caminhos referenciados pelas skills, o acordo
entre a entrada mais recente de cada skill no `CHANGELOG.md` e a versão do seu
`apm.yml`, e a ausência de manifestos agregadores na raiz. Ele lista todos os
problemas em uma única execução e sai com código diferente de zero em qualquer
falha.

`node scripts/check-skill-versions.mjs` compara cada skill com a sua tag mais
recente e falha quando há arquivo alterado sem incremento do `version` no
`apm.yml`. Uma skill ainda sem tag é ignorada.

Os dois rodam em CI a cada pull request, por `.github/workflows/validate.yml`.

`apm audit --ci` e `apm pack` não se aplicam aqui. Ambos operam sobre um
manifesto de raiz, que não existe.

Para publicar uma nova versão de uma skill:

1. Alterar a skill e classificar a mudança como `major`, `minor` ou `patch`.
2. Atualizar o `version` no `apm.yml` daquela skill.
3. Registrar a mudança no `CHANGELOG.md`, como uma entrada
   `### [<versão>] - <AAAA-MM-DD>` no topo da seção `## <skill>`.
4. Rodar `node scripts/validate-skills.mjs`.
5. Instalar o diretório da skill em um projeto consumidor temporário e conferir
   os arquivos implantados e a versão registrada no lockfile.
6. Fazer commit, integrar e criar a tag `<skill>-v<versão>`.
