#!/usr/bin/env node

import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skillsRoot = join(repositoryRoot, '.apm', 'skills');
const changelogPath = join(repositoryRoot, 'CHANGELOG.md');

const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const RELATIVE_PATH = /^[\w.-]+(?:\/[\w.-]+)+$/;
const REFERENCE_EXTENSIONS = ['.md', '.yaml', '.yml', '.json', '.js', '.mjs', '.cjs', '.txt'];
const ALLOWED_FRONTMATTER_KEYS = ['name', 'description'];

// Só verificar caminhos sob os diretórios de recursos da própria skill. Um
// SKILL.md também cita arquivos do repositório consumidor, como
// `openspec/project.md`, que não existem aqui e não devem ser cobrados.
const RESOURCE_DIRECTORIES = ['agents', 'references', 'scripts', 'assets'];

const problems = [];

function report(file, message) {
  problems.push({ file, message });
}

function relativeToRoot(absolutePath) {
  return absolutePath.slice(repositoryRoot.length + 1).replaceAll('\\', '/');
}

function readYamlFile(absolutePath) {
  const label = relativeToRoot(absolutePath);
  let source;

  try {
    source = readFileSync(absolutePath, 'utf8');
  } catch (error) {
    report(label, `não pôde ser lido: ${error.message}`);
    return null;
  }

  try {
    return parseYaml(source);
  } catch (error) {
    report(label, `YAML inválido: ${error.message}`);
    return null;
  }
}

function checkSemver(label, version, field) {
  if (typeof version !== 'string') {
    report(label, `${field} ausente ou não textual`);
    return;
  }

  if (!SEMVER.test(version)) {
    report(label, `${field} não é SemVer válido: ${version}`);
  }
}

function parseFrontmatter(skillFile) {
  const label = relativeToRoot(skillFile);
  const source = readFileSync(skillFile, 'utf8');
  const match = FRONTMATTER.exec(source);

  if (!match) {
    report(label, 'frontmatter ausente ou não delimitado por ---');
    return null;
  }

  let data;

  try {
    data = parseYaml(match[1]);
  } catch (error) {
    report(label, `frontmatter com YAML inválido: ${error.message}`);
    return null;
  }

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    report(label, 'frontmatter não é um mapeamento');
    return null;
  }

  return { data, body: source.slice(match[0].length) };
}

function checkFrontmatterKeys(label, data) {
  if ('version' in data) {
    report(label, 'frontmatter não deve conter version; a versão pertence ao apm.yml da skill');
  }

  const unexpected = Object.keys(data).filter(
    (key) => !ALLOWED_FRONTMATTER_KEYS.includes(key) && key !== 'version',
  );

  if (unexpected.length > 0) {
    report(label, `frontmatter deve conter somente name e description; encontrado também: ${unexpected.join(', ')}`);
  }

  for (const key of ALLOWED_FRONTMATTER_KEYS) {
    if (typeof data[key] !== 'string' || data[key].trim() === '') {
      report(label, `frontmatter sem ${key} textual`);
    }
  }
}

function collectReferencedPaths(body) {
  const references = new Set();

  for (const [, target] of body.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) {
      continue;
    }

    references.add(target.split(/[#?]/)[0]);
  }

  for (const [, span] of body.matchAll(/`([^`\n]+)`/g)) {
    if (RELATIVE_PATH.test(span) && REFERENCE_EXTENSIONS.some((extension) => span.endsWith(extension))) {
      references.add(span);
    }
  }

  return [...references].filter((reference) =>
    RESOURCE_DIRECTORIES.includes(reference.split('/')[0]),
  );
}

function checkReferencedPaths(skillDirectory, label, body) {
  for (const reference of collectReferencedPaths(body)) {
    if (!existsSync(join(skillDirectory, reference))) {
      report(label, `caminho referenciado não existe: ${reference}`);
    }
  }
}

// O CHANGELOG.md da raiz mantém uma seção `## <skill>` por skill, com as
// versões em ordem decrescente. Ele fica fora de .apm/skills/ porque o
// diretório da skill é a unidade distribuída: um changelog lá dentro seria
// instalado no projeto consumidor junto com as instruções.
function readChangelogSections() {
  if (!existsSync(changelogPath)) {
    report('CHANGELOG.md', 'ausente; o histórico de todas as skills vive nele');
    return null;
  }

  const source = readFileSync(changelogPath, 'utf8');
  const headings = [...source.matchAll(/^## (.+)$/gm)];
  const sections = new Map();

  headings.forEach((heading, index) => {
    const start = heading.index + heading[0].length;
    const end = index + 1 < headings.length ? headings[index + 1].index : source.length;

    sections.set(heading[1].trim(), source.slice(start, end));
  });

  return sections;
}

// Exigir que a entrada mais recente da seção seja a versão declarada no apm.yml
// cobre os dois esquecimentos simétricos: incrementar sem registrar a mudança e
// registrar sem incrementar. Comparar com a primeira entrada, em vez de
// procurar a versão em qualquer ponto da seção, ainda pega a entrada inserida
// fora de ordem.
function checkChangelogEntry(skillName, version) {
  if (changelogSections === null || typeof version !== 'string') {
    return;
  }

  const section = changelogSections.get(skillName);

  if (section === undefined) {
    report('CHANGELOG.md', `sem seção "## ${skillName}"`);
    return;
  }

  const latest = /^### \[([^\]]+)\]/m.exec(section)?.[1] ?? null;

  if (latest === null) {
    report('CHANGELOG.md', `a seção "## ${skillName}" não registra nenhuma versão`);
    return;
  }

  if (latest !== version) {
    report(
      'CHANGELOG.md',
      `a entrada mais recente de ${skillName} é ${latest}, mas o apm.yml declara ${version}`,
    );
  }
}

function rejectUnknownChangelogSections(skillNames) {
  if (changelogSections === null) {
    return;
  }

  for (const name of changelogSections.keys()) {
    if (!skillNames.includes(name)) {
      report('CHANGELOG.md', `seção "## ${name}" não corresponde a nenhuma skill`);
    }
  }
}

function validateSkill(skillName) {
  const skillDirectory = join(skillsRoot, skillName);
  const manifestPath = join(skillDirectory, 'apm.yml');
  const skillFile = join(skillDirectory, 'SKILL.md');
  const manifestLabel = relativeToRoot(manifestPath);
  const skillLabel = relativeToRoot(skillFile);

  if (!existsSync(skillFile)) {
    report(skillLabel, 'SKILL.md ausente');
  }

  if (!existsSync(manifestPath)) {
    report(manifestLabel, 'apm.yml ausente');
  }

  const manifest = existsSync(manifestPath) ? readYamlFile(manifestPath) : null;

  if (manifest) {
    checkSemver(manifestLabel, manifest.version, 'version');
    checkChangelogEntry(skillName, manifest.version);

    if (manifest.name !== skillName) {
      report(manifestLabel, `name (${manifest.name}) difere do nome do diretório (${skillName})`);
    }
  }

  const frontmatter = existsSync(skillFile) ? parseFrontmatter(skillFile) : null;

  if (frontmatter) {
    checkFrontmatterKeys(skillLabel, frontmatter.data);
    checkReferencedPaths(skillDirectory, skillLabel, frontmatter.body);

    if (frontmatter.data.name !== skillName) {
      report(skillLabel, `name (${frontmatter.data.name}) difere do nome do diretório (${skillName})`);
    }

    if (manifest && manifest.description !== frontmatter.data.description) {
      report(manifestLabel, 'description diverge do frontmatter do SKILL.md');
    }
  }

  const interfacePath = join(skillDirectory, 'agents', 'openai.yaml');

  if (existsSync(interfacePath)) {
    readYamlFile(interfacePath);
  }
}

// O repositório não tem mais manifesto agregador: cada skill é um pacote
// independente e não existe versão do conjunto para manter em sincronia.
// Manifestos na raiz voltariam a criar essa obrigação e são recusados aqui.
function rejectAggregateManifests() {
  for (const name of ['apm.yml', 'plugin.json']) {
    if (existsSync(join(repositoryRoot, name))) {
      report(name, 'manifesto agregador na raiz; a versão pertence ao apm.yml de cada skill');
    }
  }
}

function listSkillDirectories() {
  if (!existsSync(skillsRoot)) {
    report('.apm/skills', 'diretório de skills ausente');
    return [];
  }

  return readdirSync(skillsRoot)
    .filter((entry) => statSync(join(skillsRoot, entry)).isDirectory())
    .sort();
}

const skills = listSkillDirectories();
const changelogSections = readChangelogSections();

for (const skill of skills) {
  validateSkill(skill);
}

rejectUnknownChangelogSections(skills);
rejectAggregateManifests();

if (problems.length === 0) {
  console.log(`OK: ${skills.length} skills validadas.`);
  process.exit(0);
}

for (const { file, message } of problems.sort((a, b) => a.file.localeCompare(b.file))) {
  console.error(`${file}: ${message}`);
}

console.error(`\n${problems.length} problema(s) encontrado(s).`);
process.exit(1);
