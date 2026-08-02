# Plano de versionamento individual das skills

## Objetivo

Permitir que cada skill tenha uma versão SemVer própria e possa ser instalada
por uma referência Git independente.

Esta migração não remove a instalação do pacote agregador `agent-skills`. A
descontinuação do agregador é desejável e sua principal condição já está
satisfeita — a etapa 1 comprovou a instalação individual por subdiretório em
Claude, Copilot e Codex —, mas continua sendo entrega posterior e condicional,
pendente das demais condições registradas adiante.

A etapa 1 também reposicionou a justificativa. As skills **já são instaláveis
individualmente hoje**, sem nenhum manifesto próprio; o que falta é identidade
de versão, hoje registrada no lockfile como `version: unknown`. É esse o
problema que a migração resolve.

## Arquitetura proposta

Transformar cada diretório atual de skill em um pacote APM instalável,
adicionando um `apm.yml` ao lado do `SKILL.md`:

```text
agent-skills/
├── apm.yml
├── plugin.json
└── .apm/
    └── skills/
        ├── write-quality-javascript/
        │   ├── apm.yml
        │   ├── SKILL.md
        │   ├── agents/
        │   └── references/
        ├── write-quality-tests/
        │   ├── apm.yml
        │   └── SKILL.md
        └── ...
```

O `apm.yml` da raiz continuará representando o pacote agregador. O manifesto
presente no diretório de cada skill representará somente aquela skill.

## Política de versionamento

- Usar SemVer para o pacote agregador e para cada skill.
- Inicializar as skills existentes em `1.0.0`, conforme confirmado na etapa 2.
- Manter a versão individual no `apm.yml` da skill.
- Não adicionar `version` ao frontmatter do `SKILL.md`; ele deve continuar
  contendo somente `name` e `description`.
- Incrementar a versão da skill sempre que seu comportamento, suas instruções
  ou seus recursos distribuídos forem alterados.
- Incrementar a versão do agregador quando a estrutura distribuída do conjunto
  mudar, criando a tag correspondente no momento em que o snapshot for de fato
  publicado. A migração incrementa o agregador para `0.5.0` porque acrescenta
  sete arquivos ao bundle, mas não cria a tag.
- Usar tags no formato `<skill>-v<versão>`, por exemplo
  `write-quality-javascript-v1.1.0`.
- Reservar tags no formato `v<versão>` para releases do pacote agregador.

## Etapas de implementação

### 1. Validar as premissas de instalação do APM — concluída

> Executada em 26/07/2026. Resultado e correções decorrentes registrados
> adiante. As demais etapas partem destes fatos, não das suposições originais.

Escopo original da etapa: executá-la antes de alterar qualquer arquivo,
instalar o CLI, criar um repositório descartável com um `apm.yml` em
subdiretório e confirmar:

- se `apm install <owner>/<repo>/<caminho>` resolve um subdiretório virtual;
- se uma tag prefixada pelo nome da skill funciona como referência de
  instalação;
- se `apm pack --dry-run --verbose` na raiz trata os manifestos aninhados como
  recursos distribuídos indesejados enquanto `includes` estiver em `auto`.

Registrar o resultado antes de prosseguir. Verificar o comportamento dos
manifestos aninhados aqui, e não ao final, evita descobrir a incompatibilidade
depois de escrever sete manifestos e a documentação.

Se a instalação por subdiretório não for suportada, manter a distribuição
individual pelo comando já documentado no `README.md`:

```bash
apm install ruhanreis/agent-skills --skill write-quality-javascript
```

Nesse caso, as versões individuais continuam válidas como metadado e como base
das tags, mas o critério de instalação por subdiretório deixa de valer e a
documentação deve descrever somente o comando suportado.

O resultado desta etapa também determina o futuro do agregador:

- **Instalação por subdiretório suportada:** o agregador passa a ser opcional e
  sua descontinuação pode ser avaliada na entrega condicional descrita adiante.
- **Instalação por subdiretório não suportada:** o agregador deixa de ser
  opcional. Ele se torna o único mecanismo de distribuição e a descontinuação
  sai de pauta.

Em nenhuma hipótese remover o manifesto raiz durante esta migração. Ele é hoje
o único caminho de instalação comprovado, e substituí-lo por um comportamento
ainda não testado pode deixar o repositório sem nenhuma forma de instalação
funcional.

#### Resultado da execução

Executado em 26/07/2026 com `apm-cli` 0.26.0, instalado por `pip install
apm-cli` em um venv temporário, sem instalação global. O ambiente intercepta
TLS com certificado próprio; foi necessário `--use-feature=truststore` para o
`pip` usar o repositório de certificados do Windows.

**1. Instalação por subdiretório: suportada, e já funciona hoje.**

```bash
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript
```

Instalou a skill a partir do repositório real, sem nenhum `apm.yml` na skill,
implantando `SKILL.md`, `agents/` e `references/` em `.agents/skills/`. O APM
classifica o diretório como `claude_skill` e gera o manifesto automaticamente.

Consequência: os manifestos individuais **não são necessários para tornar as
skills instaláveis** — isso já é possível. O que eles acrescentam é identidade
de versão, e só isso. No lockfile, a instalação atual registra:

```yaml
name: write-quality-javascript
version: unknown
is_virtual: true
package_type: claude_skill
```

O `version: unknown` é o problema real que esta migração resolve. O objetivo do
plano continua válido, mas a justificativa muda: é versionamento e fixação,
não instalabilidade.

**2. Efeito do manifesto aninhado: muda o tipo de pacote.**

Com `apm.yml` ao lado do `SKILL.md`, o diretório deixa de ser `CLAUDE_SKILL` e
passa a `HYBRID`. Verificado no código do resolvedor: havendo `apm.yml` no
caminho instalado, o pacote é construído por `APMPackage.from_apm_yml` e a
versão passa a vir do manifesto. Pacotes `HYBRID` continuam sendo tratados como
skill na integração, então a implantação em `.agents/skills/` é preservada.

Ressalva: isso foi confirmado por leitura do código, não por execução, porque
o parser de dependências do APM rejeita URLs `file://` — em Windows, o `C:` é
interpretado como porta — e o repositório ainda não tem manifestos publicados.

**3. Manifestos aninhados entram no bundle.** Confirmado empiricamente:

| Cenário | Arquivos empacotados |
| --- | --- |
| Repositório atual | 24 |
| Com os sete `apm.yml` | 31 |

Os sete manifestos aparecem como `skills/<nome>/apm.yml` na saída de
`apm pack --dry-run --verbose`. A estrutura distribuída do agregador muda de
fato, e quem instalar o pacote completo receberá um arquivo novo dentro de cada
skill.

**4. Não existe nenhuma tag nem release no repositório.** Portanto o comando
hoje documentado no `README.md`, `apm install ruhanreis/agent-skills#v0.4.0`,
falha. É um defeito atual, independente desta migração.

**5. A flag `--skill` existe** em 0.26.0 e é persistida em `apm.yml`, o que
mantém o caminho alternativo viável.

**6. Referência por fragmento: verificada; tag prefixada: risco residual.** A
instalação por subdiretório fixada em `#docs/per-skill-versioning-plan` resolveu
para `@3bfa9dc7`. O fragmento é resolução genérica de ref do git, inclusive com
barra no nome — caso mais difícil que uma tag prefixada. Falta apenas exercitar
uma tag `<skill>-v<versão>` real, o que ocorrerá naturalmente na primeira
release.

**7. O APM tem `--check-versions`, mas ele não se aplica aqui.** O gate valida
versões conforme `marketplace.versioning.strategy` (`lockstep`, `tag_pattern`,
`per_package`) e só atua sobre pacotes de caminho local declarados em um bloco
`marketplace`, inexistente neste repositório. Avaliação completa em
"Alternativa avaliada: bloco marketplace".

**8. A instalação funciona em Claude, Copilot e Codex.** Verificado por
instalação real, por skill e pelo agregador:

| Target | Implantação |
| --- | --- |
| `claude` | `.claude/skills/<skill>/` |
| `copilot` | `.agents/skills/<skill>/` |
| `codex` | `.agents/skills/<skill>/` |

`apm install ruhanreis/agent-skills --target claude,copilot,codex` integrou as
sete skills em `.agents/skills/` e `.claude/skills/`, sem duplicação entre
Copilot e Codex, que compartilham o diretório convergido.

Dois pontos práticos: sem `--target`, o APM depende de detecção automática
(`.claude/` ou `CLAUDE.md`, `.github/copilot-instructions.md`, `.codex/`) e sai
com código 2 quando não há o que detectar; e o `targets: [agent-skills]` do
`apm.yml` raiz não restringe o consumidor — governa apenas os primitivos do
próprio pacote.

#### Correções decorrentes

- **A etapa 5 estava certa no plano original e eu estava errado ao contestá-la.**
  O incremento do agregador se justifica: a estrutura distribuída muda mesmo,
  de 24 para 31 arquivos. Restam duas saídas — incrementar para `0.5.0` e
  publicar a tag junto, ou ajustar `includes` para excluir os manifestos
  aninhados do bundle e manter `0.4.0`.
- **A etapa 3 permanece integral.** O gate nativo `--check-versions` só age
  sobre pacotes locais de um bloco `marketplace`, inexistente aqui, e portanto
  não cobre nada deste repositório.
- **O bloco `marketplace` fica fora de escopo,** conforme avaliação registrada
  em "Alternativa avaliada: bloco marketplace".
- **Corrigir o `README.md`**, que documenta uma tag inexistente.
- **Documentar `--target` e a detecção automática no `README.md`**, ponto onde
  um consumidor novo tropeça antes de qualquer questão de versionamento.

### 2. Definir as versões iniciais — aguardando decisão

Confirmar, antes de fixar qualquer número, se alguma skill deve permanecer em
uma série `0.x` por não ser considerada estável. É a única decisão que bloqueia
o início da execução.

Recomendação: inicializar todas em `1.0.0`, inclusive `automatic-openspec-flow`,
apesar de ter sido adicionada recentemente. A série `0.x` do agregador já
sinaliza a instabilidade do conjunto, e misturar séries entre skills irmãs cria
uma diferença que precisa ser justificada em cada revisão.

Skills a versionar:

- `automatic-openspec-flow`;
- `development-flow`;
- `security-best-practices`;
- `write-bem-css`;
- `write-modern-react`;
- `write-quality-javascript`;
- `write-quality-tests`.

### 3. Automatizar a consistência das versões

O gate nativo `apm pack --check-versions` **não substitui** esta etapa. Ele só
atua sobre pacotes de caminho local declarados em um bloco `marketplace`, que
este repositório não possui. Sem adotar o marketplace, ele não valida nada
aqui; e adotar um canal de distribuição inteiro para obter uma verificação não
se justifica. A validação própria continua necessária integralmente.

Escrever a validação antes dos manifestos. Ela fornece retorno imediato durante
a criação dos sete arquivos e obriga a decidir quais regras valem de fato.

Criar `scripts/validate-skills.mjs`, executável com
`node scripts/validate-skills.mjs`. Usar Node 20, já disponível, e um
`package.json` mínimo com `yaml` como única dependência de desenvolvimento:
a validade do YAML é critério de aceite e expressão regular não valida YAML.

A validação deve conferir:

- existência de `apm.yml` em todo diretório de skill;
- igualdade entre o nome do diretório, o `name` do manifesto e o `name` do
  `SKILL.md`;
- validade SemVer de todas as versões;
- ausência de `version` no frontmatter dos arquivos `SKILL.md`;
- presença exclusiva de `name` e `description` no frontmatter;
- validade do YAML dos manifestos e dos arquivos `agents/openai.yaml`;
- validade do JSON de `plugin.json`;
- existência de todos os caminhos referenciados por `SKILL.md`;
- igualdade da versão do `apm.yml` raiz com a versão de `plugin.json`.

Listar todos os erros encontrados em uma única execução e sair com código
diferente de zero quando houver qualquer falha.

O gate que compara cada skill modificada com sua tag mais recente e falha
quando houver alteração distribuída sem incremento de versão depende de um
diretório `.github/`, ainda inexistente. Tratá-lo como entrega posterior, fora
do escopo desta migração.

### 4. Adicionar um manifesto a cada skill

Criar um `apm.yml` em cada diretório `.apm/skills/<skill>/`.

Usar como base:

```yaml
name: write-quality-javascript
version: 1.0.0
description: Write, review, refactor, and debug maintainable JavaScript
author:
  name: Ruhan
license: MIT
targets:
  - agent-skills
dependencies:
  apm: []
  mcp: []
includes: auto
```

Para cada manifesto:

- manter o `name` idêntico ao nome do diretório e ao campo `name` do
  `SKILL.md`;
- reaproveitar a `description` do frontmatter do `SKILL.md`, mantendo as duas
  fontes coerentes sem esforço adicional;
- manter autoria compatível com o pacote raiz;
- declarar em `license` a licença real da skill, e não `MIT` por inércia:
  `security-best-practices` possui `LICENSE.txt` próprio e o manifesto precisa
  refleti-lo;
- preservar licenças e atribuições específicas já existentes;
- declarar somente dependências realmente necessárias.

### 5. Atualizar o pacote agregador

- Manter as skills em `.apm/skills/`, que continuará sendo a fonte de verdade.
- Manter nome, descrição, autoria, licença, homepage, repositório e palavras
  chave consistentes entre `apm.yml` e `plugin.json`.

A etapa 1 mediu o efeito real e a execução confirmou: o bundle passa de 24 para
31 arquivos, porque os sete manifestos aninhados são empacotados.

**A saída de manter `0.4.0` ajustando `includes` não existe.** O campo é
*include-only*: aceita `auto` ou uma lista de caminhos do repositório, e não
oferece nenhuma forma de exclusão. Verificado em `models/apm_package.py`, que
rejeita qualquer valor fora desses dois formatos, e em
`bundle/plugin_exporter.py`, que para cada caminho declarado de diretório faz
`rglob("*")` e recolhe todo arquivo abaixo dele — o `apm.yml` aninhado
inclusive. Excluir os manifestos exigiria enumerar os 24 arquivos restantes um a
um e reeditar o manifesto raiz a cada novo `references/`, criando exatamente a
superfície de divergência que a etapa 3 existe para evitar.

Decisão adotada: **incrementar o agregador para `0.5.0` sem criar a tag agora.**
A tag `v0.5.0` sai na primeira release efetiva do conjunto. Isso não reintroduz
o defeito do `#v0.4.0`, porque a etapa 7 remove do `README.md` toda referência
fixada e passa a apresentar o formato de tag como exemplo futuro, não como
comando disponível.

Efeito colateral verificado: o ferramental da etapa 3 não polui o bundle. A
descoberta automática do `apm pack` varre somente `.apm/skills/`, então
`package.json`, `scripts/` e `node_modules/` ficam de fora dos 31 arquivos.

### 6. Atualizar as regras do repositório

Alterar `AGENTS.md` para estabelecer que:

- toda skill deve possuir `SKILL.md` e `apm.yml`;
- cada diretório `.apm/skills/<nome>/` também é um pacote APM instalável;
- a versão individual pertence ao `apm.yml` da skill;
- o manifesto raiz representa o agregador;
- mudanças funcionais exigem incremento SemVer da skill;
- o nome da tag deve corresponder ao nome e à versão declarados;
- `plugin.json` individual só é necessário quando a skill for distribuída
  como plugin próprio.

### 7. Atualizar a documentação

Atualizar `README.md` para:

- adicionar a versão de cada skill ao catálogo;
- explicar a diferença entre versão da skill e versão do agregador;
- documentar a instalação do pacote completo;
- documentar a instalação de uma skill por subdiretório, forma confirmada na
  etapa 1;
- documentar a instalação de uma versão específica por tag;
- documentar `--target` e a detecção automática de harness.

Documentar apenas comandos verificados, e somente com referências que existam
de fato. O repositório não possui nenhuma tag, então **remover o `#v0.4.0` hoje
presente no `README.md`** até que uma tag seja criada.

```bash
# Pacote completo
apm install ruhanreis/agent-skills

# Skill a partir do repositório
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript

# Escolhendo o harness explicitamente
apm install ruhanreis/agent-skills --target claude,copilot,codex

# Versão específica da skill -- somente depois que a tag existir
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript#write-quality-javascript-v1.0.0
```

O último exemplo só funciona depois que as tags `<skill>-v1.0.0` existirem, e a
etapa 10 não as cria. Apresentá-lo como formato de referência, não como comando
já disponível.

### 8. Validar os pacotes individuais

Para cada skill:

- validar o manifesto e o frontmatter com `node scripts/validate-skills.mjs`;
- executar o empacotamento em modo de simulação;
- instalar o diretório local em um projeto consumidor temporário;
- confirmar que a skill e seus recursos são implantados no caminho esperado;
- confirmar que o lockfile registra a identidade e a versão esperadas.

### 9. Validar o pacote agregador

Executar na raiz:

```bash
node scripts/validate-skills.mjs
apm audit --ci
apm pack --dry-run --verbose
apm pack --archive
```

Instalar o arquivo gerado em um projeto consumidor temporário e confirmar:

- presença das sete skills;
- ausência de colisões;
- preservação de `agents/`, `references/`, `scripts/` e `assets/`;
- integridade do lockfile;
- compatibilidade do comando de instalação do pacote completo.

Não versionar artefatos de `build/`, `dist/` ou `apm_modules/`.

### 10. Entregar a migração

Depois que todas as validações passarem:

- revisar o status e o diff;
- executar todos os hooks normalmente;
- fazer commit das alterações;
- enviar a branch de trabalho;
- não criar tags ou releases durante a migração sem solicitação explícita.

## Execução paralela

As etapas 3 a 7 não formam uma cadeia. Elas escrevem em conjuntos de arquivos
disjuntos e podem correr em ondas, desde que as decisões abertas sejam
resolvidas antes de qualquer escrita.

### Decisões que precedem a execução

- **Versões iniciais, da etapa 2.** Determina o conteúdo dos sete manifestos.
- **Destino do agregador, da etapa 5.** Incrementar para `0.5.0` acompanhado da
  tag, ou manter `0.4.0` ajustando `includes` para excluir os manifestos
  aninhados.

A segunda decisão está registrada na etapa 5, mas precisa ser tomada junto com a
primeira: ela muda o que a etapa 3 valida, o que a etapa 5 escreve e o que a
etapa 7 documenta. Adiá-la obriga a revisitar três etapas.

### Onda 1 — quatro trilhas independentes

| Trilha | Etapa | Arquivos escritos |
| --- | --- | --- |
| A | 3 | `scripts/validate-skills.mjs`, `package.json` |
| B | 4 | `.apm/skills/<skill>/apm.yml`, sete arquivos novos |
| C | 6 | `AGENTS.md` |
| D | 7 | `README.md` |

Nenhuma trilha escreve em arquivo tocado por outra, então elas admitem
paralelismo real, sem coordenação e sem conflito de merge.

A trilha A é a única com volume de trabalho relevante e é a candidata natural a
execução separada. A trilha B são sete manifestos de doze linhas, cada um com a
`description` copiada do frontmatter correspondente; dividi-la em sete tarefas
custa mais do que executá-la de uma vez. As trilhas C e D editam um arquivo cada.

A etapa 3 manda escrever a validação antes dos manifestos. Sob execução
paralela isso deixa de ser ordem de início e passa a ser ordem de conclusão: a
trilha A precisa terminar antes da primeira execução do validador, não antes de
a trilha B começar.

### Onda 2 — depende da onda 1

- **Etapa 5**, que precisa dos manifestos da trilha B caso a decisão seja
  ajustar `includes`.
- **Etapa 8**, que precisa das trilhas A e B.

As duas são independentes entre si e podem correr em paralelo. As sete
validações individuais da etapa 8, porém, compartilham o cache do APM e o mesmo
CLI; executá-las em série evita contenção por um ganho que não existe, já que
são instalações curtas.

### Onda 3 — sequencial

Etapa 9 e depois etapa 10. A etapa 9 consome o resultado de todas as anteriores
e não paraleliza.

### Caminho crítico

```text
decisões -> trilha A -> etapa 8 -> etapa 9 -> etapa 10
```

As trilhas B, C e D saem do caminho crítico inteiramente. O ganho da
paralelização é retirar as etapas 6 e 7 da fila, não acelerar a validação, que
permanece serial e domina o tempo total.

### Obstáculo previsto na etapa 8 — não se materializou

A etapa 1 registrou que o parser de dependências do APM rejeita URLs `file://`
no Windows, porque interpreta o `C:` como porta, e a etapa 8 depende de instalar
o diretório local em um consumidor temporário. A execução mostrou que a restrição
não alcança este caso: o APM aceita um caminho absoluto simples, sem esquema, e
resolve o pacote como `source: local`. As sete skills foram instaladas assim, sem
necessidade de publicar a branch antes da etapa 10.

A ordem original das etapas permanece válida.

## Processo para releases futuras

Para publicar uma nova versão de uma skill:

1. Alterar a skill e seus recursos.
2. Classificar a mudança como `major`, `minor` ou `patch`.
3. Atualizar o `version` no `apm.yml` da skill.
4. Executar `node scripts/validate-skills.mjs` e as validações do agregador.
5. Fazer commit e integrar a alteração.
6. Criar a tag `<skill>-v<versão>`.
7. Publicar uma nova versão do agregador somente quando for necessário
   distribuir um novo snapshot do conjunto completo.

Exemplo:

```text
write-quality-javascript-v1.1.0
```

Como o agregador passa a `0.5.0` na migração sem tag correspondente, a primeira
release efetiva do pacote completo deverá criar:

```text
v0.5.0
```

## Entregas posteriores — concluídas

As três saíram. Nada permanece fora de escopo:

1. ~~Fluxo de CI em `.github/`.~~ Entregue como
   `.github/workflows/validate.yml`, executando os dois validadores a cada pull
   request e em cada push para `main`. Usa `fetch-depth: 0`, porque o gate de
   versões precisa do histórico e das tags.
2. ~~Gate que compare cada skill modificada com sua tag mais recente.~~
   Entregue como `scripts/check-skill-versions.mjs`. Para cada skill, localiza a
   tag `<skill>-v*` mais alta, lista os arquivos alterados desde ela e exige que
   o `version` do `apm.yml` seja maior. Skill sem tag é ignorada.
3. ~~Descontinuação do agregador.~~ Executada, conforme registrado adiante.

Este gate é o que dá consequência ao versionamento individual. Sem ele, nada
impedia alterar uma skill e esquecer o incremento, e a versão declarada deixaria
de descrever o conteúdo distribuído.

## Descontinuação do agregador — executada

> Executada em 02/08/2026, logo após a migração. As condições foram verificadas
> e satisfeitas; o resultado está registrado adiante e corrige uma premissa
> central desta seção.

### Resultado da execução

**A premissa de risco desta seção estava errada.** O texto abaixo afirmava que o
manifesto raiz era "o único caminho de instalação comprovado" e que removê-lo
deixaria o repositório sem forma de instalação funcional. Verificado contra uma
branch real sem `apm.yml` na raiz, as três formas continuam funcionando:

| Comando | Sem manifesto raiz |
| --- | --- |
| `.../.apm/skills/<skill>` | funciona, registra `version: 1.0.0` |
| `ruhanreis/agent-skills` | funciona, integra as sete skills |
| `ruhanreis/agent-skills --skill <skill>` | funciona |

O APM descobre as skills varrendo o repositório, sem depender de manifesto. A
remoção nunca colocou a instalação em risco.

O que de fato se perde é o ferramental de publicação do agregador, tudo do lado
do repositório e nada do lado do consumidor:

- `apm pack` erra com "nothing to pack" e deixa de gerar bundle e `plugin.json`;
- `apm audit --ci` falha uma checagem, sinalizando manifesto deletado;
- a regra de sincronia entre `apm.yml` raiz e `plugin.json` perde objeto.

### Decisões tomadas

- **Consumidores:** nenhum projeto ativo instalava o pacote completo, o que
  satisfez a terceira condição sem necessidade de migração.
- **Tags:** as sete tags `<skill>-v1.0.0` foram criadas e a instalação fixada
  por tag prefixada foi validada em consumidor real, satisfazendo a segunda
  condição e exercitando o único mecanismo do plano que seguia sem verificação.
- **`plugin.json`:** removido junto com o `apm.yml` raiz, resolvendo a decisão
  pendente. O repositório deixa de ter qualquer identidade agregada.

O `scripts/validate-skills.mjs` passou a recusar manifestos na raiz, para que a
remoção não seja desfeita por descuido.

### Registro original

Entrega condicional, posterior e separada da migração.

Com versões individuais funcionando, o agregador passa a custar mais do que
entrega: um número de versão que precisa ser justificado a cada mudança,
sincronia obrigatória entre `apm.yml` e `plugin.json`, duas convenções de tag
convivendo no mesmo repositório e o risco de manifestos aninhados poluírem o
bundle. O benefício restante é instalar as sete skills com um único comando.

Executar somente se todas as condições forem verdadeiras:

- a instalação por subdiretório foi comprovada na etapa 1 — **satisfeita**;
- as tags individuais foram criadas e validadas em um consumidor real;
- nenhum projeto ativo depende de `apm install ruhanreis/agent-skills`, ou
  todos foram migrados.

Passos:

1. Levantar os consumidores atuais do pacote completo.
2. Publicar uma versão do agregador anunciando a descontinuação no `README.md`,
   mantendo-o funcional.
3. Migrar os consumidores para instalações individuais.
4. Remover o `apm.yml` raiz e decidir o destino do `plugin.json`.
5. Atualizar `AGENTS.md`, que hoje trata o `apm.yml` raiz como manifesto
   primário do pacote.

Manter o agregador enquanto qualquer condição não for satisfeita. A remoção é
o passo mais difícil de reverter do plano e não deve anteceder a comprovação
do mecanismo que o substitui.

## Alternativa avaliada: bloco marketplace

O APM oferece um modelo nativo de registro curado, o bloco `marketplace` em
`apm.yml`, com `versioning.strategy` em `lockstep`, `tag_pattern` ou
`per_package`, `build.tagPattern` e o gate `apm pack --check-versions`. A
estratégia `tag_pattern` com `tagPattern: "{name}-v{version}"` produz
exatamente a convenção que este plano adotou à mão.

Avaliado e **descartado por ora**, pelos seguintes motivos:

- muda o gesto de instalação do consumidor para `apm marketplace add` seguido
  de `apm install <pacote>@<marketplace>`, enquanto a instalação por
  subdiretório já funciona e não depende do marketplace;
- exige gerar e versionar `.claude-plugin/marketplace.json`, mantido em sincronia
  com o manifesto;
- exige manter uma lista `packages:` em paralelo aos sete diretórios, criando
  uma nova superfície de divergência — justamente o que a etapa 3 existe para
  evitar;
- o único ganho concreto seria `--check-versions`, o que significaria adotar um
  canal de distribuição inteiro em troca de uma verificação.

Como a convenção de tags escolhida é idêntica à que o `tag_pattern` gera,
migrar para o marketplace depois não exige renomear nenhuma tag. A porta fica
aberta sem custo.

Contraponto a considerar: a documentação do APM recomenda `lockstep` — uma
versão única para todos os pacotes — como padrão para monorepos pequenos, e
sugere `tag_pattern` apenas quando se passa a publicar notas de release por
pacote. Com sete skills, este repositório é um monorepo pequeno pelo critério
deles. Vale confirmar que as skills mudam em cadências realmente distintas
antes de assumir o custo do versionamento individual.

## Decisões pendentes — resolvidas

Ambas foram decididas na execução da descontinuação:

- **Uso atual do `plugin.json`:** removido junto com o `apm.yml` raiz. O
  repositório deixa de ter qualquer identidade agregada, e o
  `scripts/validate-skills.mjs` passou a recusar os dois arquivos na raiz para
  que a decisão não seja desfeita por descuido.
- **Consumidores do pacote completo:** nenhum projeto ativo instalava
  `apm install ruhanreis/agent-skills`. A condição foi satisfeita sem
  necessidade de migrar ninguém e, de todo modo, o comando continua funcionando
  sem o manifesto raiz.

## Critérios de aceite

- ~~As premissas de instalação do APM foram verificadas e registradas.~~
  **Satisfeito na etapa 1.**
- Cada skill possui um `apm.yml` com versão própria.
- Cada skill instalada por subdiretório passa a registrar no lockfile a versão
  declarada, em vez de `version: unknown`.
- Cada skill pode ser instalada individualmente com a versão fixada por tag.
- As sete tags `<skill>-v1.0.0` existem e resolvem em um consumidor real,
  registrando o `resolved_ref` correspondente no lockfile.
- A instalação funciona em Claude, Copilot e Codex.
- O repositório inteiro continua instalável, como conveniência sem versão.
- O repositório não possui `apm.yml` nem `plugin.json` na raiz, e o validador
  recusa a reintrodução de qualquer um dos dois.
- Os arquivos `SKILL.md` permanecem compatíveis com o formato oficial.
- `node scripts/validate-skills.mjs` passa sem erros.
- Os manifestos e metadados passam nas validações de YAML.
- Todos os caminhos referenciados pelas skills existem.
- A instalação em consumidor temporário passa sem erros. Auditoria e
  empacotamento deixaram de se aplicar: ambos operam sobre o manifesto raiz.
- O `README.md` documenta somente comandos de instalação verificados.
- Nenhum artefato gerado é incluído no commit.
- Nenhuma tag ou release é criada sem autorização explícita. As sete tags de
  `1.0.0` foram criadas mediante autorização registrada.

## Riscos e mitigação

- ~~**Suporte do APM a subdiretórios não confirmado.**~~ Retirado: a etapa 1
  comprovou a instalação por subdiretório e por fragmento de ref, em Claude,
  Copilot e Codex. Resta exercitar uma tag prefixada real na primeira release.
- **Remoção prematura do agregador:** o manifesto raiz é hoje o único caminho
  de instalação comprovado. Removê-lo antes de a instalação individual estar
  validada em um consumidor real deixaria o repositório sem forma de instalação
  funcional. Tratar a descontinuação como entrega separada e condicional.
- **Versão publicada sem tag correspondente:** incrementar o agregador sem
  criar a tag faz o `README.md` documentar um comando que falha. Acoplar
  incremento e tag no mesmo momento.
- **Tags Git pertencem ao repositório inteiro:** usar tags prefixadas pelo nome
  da skill e instalar somente o subdiretório virtual correspondente.
- **Divergência entre manifesto e conteúdo:** validar automaticamente nomes,
  versões e alterações desde a última tag.
- **Confusão entre versão individual e agregada:** documentar ambas no catálogo
  e usar convenções de tags diferentes.
- **Quebra do pacote completo:** manter `.apm/skills/` como fonte de verdade e
  testar o bundle agregador em um consumidor temporário.
- **Manifestos aninhados incluídos no bundle:** confirmado na etapa 1 e na
  execução — o pacote passa de 24 para 31 arquivos. Mitigado incrementando o
  agregador para `0.5.0`. A alternativa de excluí-los por `includes` foi
  descartada por não existir no APM, conforme a etapa 5.
