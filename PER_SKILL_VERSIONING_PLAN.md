# Plano de versionamento individual das skills

## Objetivo

Permitir que cada skill tenha uma versão SemVer própria e possa ser instalada
por uma referência Git independente, sem remover a instalação do pacote
agregador `agent-skills`.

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
- Inicializar as skills existentes em `1.0.0`.
- Manter a versão individual no `apm.yml` da skill.
- Não adicionar `version` ao frontmatter do `SKILL.md`; ele deve continuar
  contendo somente `name` e `description`.
- Incrementar a versão da skill sempre que seu comportamento, suas instruções
  ou seus recursos distribuídos forem alterados.
- Incrementar a versão do agregador quando uma nova versão do pacote completo
  for publicada.
- Usar tags no formato `<skill>-v<versão>`, por exemplo
  `write-quality-javascript-v1.1.0`.
- Reservar tags no formato `v<versão>` para releases do pacote agregador.

## Etapas de implementação

### 1. Inventariar as versões iniciais

Registrar `1.0.0` como versão inicial de:

- `automatic-openspec-flow`;
- `development-flow`;
- `security-best-practices`;
- `write-bem-css`;
- `write-modern-react`;
- `write-quality-javascript`;
- `write-quality-tests`.

Antes da implementação, confirmar se alguma skill ainda deve permanecer em
uma série `0.x` por não ser considerada estável.

### 2. Adicionar um manifesto a cada skill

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
- usar uma descrição coerente com o escopo da skill;
- manter autoria e licença compatíveis com o pacote raiz;
- preservar licenças e atribuições específicas já existentes;
- declarar somente dependências realmente necessárias.

### 3. Atualizar o pacote agregador

- Manter as skills em `.apm/skills/`, que continuará sendo a fonte de verdade.
- Incrementar a versão do agregador de `0.4.0` para `0.5.0`, pois a estrutura
  distribuída será alterada.
- Atualizar `apm.yml` e `plugin.json` da raiz com a mesma versão.
- Manter nome, descrição, autoria, licença, homepage, repositório e palavras
  chave consistentes entre os dois manifestos.

### 4. Atualizar as regras do repositório

Alterar `AGENTS.md` para estabelecer que:

- toda skill deve possuir `SKILL.md` e `apm.yml`;
- cada diretório `.apm/skills/<nome>/` também é um pacote APM instalável;
- a versão individual pertence ao `apm.yml` da skill;
- o manifesto raiz representa o agregador;
- mudanças funcionais exigem incremento SemVer da skill;
- o nome da tag deve corresponder ao nome e à versão declarados;
- `plugin.json` individual só é necessário quando a skill for distribuída
  como plugin próprio.

### 5. Atualizar a documentação

Atualizar `README.md` para:

- adicionar a versão de cada skill ao catálogo;
- explicar a diferença entre versão da skill e versão do agregador;
- documentar a instalação do pacote completo;
- documentar a instalação de uma skill pelo subdiretório virtual;
- documentar a instalação de uma versão específica por tag.

Exemplos esperados:

```bash
# Pacote completo
apm install ruhanreis/agent-skills#v0.5.0

# Skill a partir do repositório
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript

# Versão específica da skill
apm install ruhanreis/agent-skills/.apm/skills/write-quality-javascript#write-quality-javascript-v1.0.0
```

### 6. Automatizar a consistência das versões

Adicionar uma validação determinística que confira:

- existência de `apm.yml` em todo diretório de skill;
- igualdade entre o nome do diretório, o `name` do manifesto e o `name` do
  `SKILL.md`;
- validade SemVer de todas as versões;
- ausência de `version` no frontmatter dos arquivos `SKILL.md`;
- validade do YAML dos manifestos e dos arquivos `agents/openai.yaml`;
- validade do JSON de `plugin.json`;
- existência de todos os caminhos referenciados por `SKILL.md`;
- igualdade da versão do `apm.yml` raiz com a versão de `plugin.json`.

Em uma etapa posterior de CI, comparar cada skill modificada com sua tag mais
recente e falhar quando houver alteração distribuída sem incremento de versão.

### 7. Validar os pacotes individuais

Para cada skill:

- validar o manifesto e o frontmatter;
- executar o empacotamento em modo de simulação;
- instalar o diretório local em um projeto consumidor temporário;
- confirmar que a skill e seus recursos são implantados no caminho esperado;
- confirmar que o lockfile registra a identidade e a versão esperadas.

### 8. Validar o pacote agregador

Executar na raiz:

```bash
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

### 9. Entregar a migração

Depois que todas as validações passarem:

- revisar o status e o diff;
- executar todos os hooks normalmente;
- fazer commit das alterações;
- enviar a branch de trabalho;
- não criar tags ou releases durante a migração sem solicitação explícita.

## Processo para releases futuras

Para publicar uma nova versão de uma skill:

1. Alterar a skill e seus recursos.
2. Classificar a mudança como `major`, `minor` ou `patch`.
3. Atualizar o `version` no `apm.yml` da skill.
4. Executar as validações individuais e do agregador.
5. Fazer commit e integrar a alteração.
6. Criar a tag `<skill>-v<versão>`.
7. Publicar uma nova versão do agregador somente quando for necessário
   distribuir um novo snapshot do conjunto completo.

Exemplo:

```text
write-quality-javascript-v1.1.0
```

Uma release posterior do pacote completo poderá receber:

```text
v0.6.0
```

## Critérios de aceite

- Cada skill possui um `apm.yml` com versão própria.
- Cada skill pode ser instalada por subdiretório e tag individual.
- O pacote completo continua instalável pela referência atual.
- Os arquivos `SKILL.md` permanecem compatíveis com o formato oficial.
- O `apm.yml` e o `plugin.json` da raiz permanecem sincronizados.
- Os manifestos e metadados passam nas validações de YAML e JSON.
- Todos os caminhos referenciados pelas skills existem.
- Auditoria, empacotamento e instalação temporária passam sem erros.
- Nenhum artefato gerado é incluído no commit.
- Nenhuma tag ou release é criada sem autorização explícita.

## Riscos e mitigação

- **Tags Git pertencem ao repositório inteiro:** usar tags prefixadas pelo nome
  da skill e instalar somente o subdiretório virtual correspondente.
- **Divergência entre manifesto e conteúdo:** validar automaticamente nomes,
  versões e alterações desde a última tag.
- **Confusão entre versão individual e agregada:** documentar ambas no catálogo
  e usar convenções de tags diferentes.
- **Quebra do pacote completo:** manter `.apm/skills/` como fonte de verdade e
  testar o bundle agregador em um consumidor temporário.
- **Manifestos aninhados incluídos no bundle:** inspecionar a lista de arquivos
  produzida por `apm pack --dry-run --verbose` e ajustar `includes` se o APM
  tratar os manifestos individuais como recursos distribuídos indesejados.
