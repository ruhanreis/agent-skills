#!/usr/bin/env node

// Falha quando o conteúdo distribuído de uma skill mudou desde a sua tag mais
// recente sem que a versão do apm.yml tenha sido incrementada. Sem este gate,
// nada impede alterar uma skill e esquecer o incremento, que é justamente o
// que o versionamento individual promete.

import { readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { parse as parseYaml } from 'yaml';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skillsRoot = join(repositoryRoot, '.apm', 'skills');
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

const problems = [];

function git(...args) {
  return execFileSync('git', args, { cwd: repositoryRoot, encoding: 'utf8' }).trim();
}

function gitOrNull(...args) {
  try {
    return git(...args);
  } catch {
    return null;
  }
}

function parseVersion(version) {
  const match = SEMVER.exec(version ?? '');

  if (!match) {
    return null;
  }

  return {
    release: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4] ?? null,
  };
}

// Comparação SemVer reduzida ao que este gate precisa: ordena as três partes
// numéricas e trata qualquer pré-lançamento como anterior ao release puro.
// Não ordena dois pré-lançamentos entre si, caso que o repositório não usa.
function isGreater(candidate, reference) {
  for (let index = 0; index < 3; index += 1) {
    if (candidate.release[index] !== reference.release[index]) {
      return candidate.release[index] > reference.release[index];
    }
  }

  if (candidate.prerelease === reference.prerelease) {
    return false;
  }

  return candidate.prerelease === null;
}

function latestTagFor(skill) {
  const output = gitOrNull('tag', '--list', `${skill}-v*`);

  if (!output) {
    return null;
  }

  const tags = output
    .split('\n')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => ({ tag, parsed: parseVersion(tag.slice(`${skill}-v`.length)) }))
    .filter((entry) => entry.parsed !== null);

  if (tags.length === 0) {
    return null;
  }

  return tags.sort((a, b) => (isGreater(a.parsed, b.parsed) ? -1 : 1))[0];
}

function versionAt(ref, skill) {
  const source =
    ref === null
      ? gitOrNull('show', `:.apm/skills/${skill}/apm.yml`)
      : gitOrNull('show', `${ref}:.apm/skills/${skill}/apm.yml`);

  if (source === null) {
    return null;
  }

  try {
    return parseYaml(source)?.version ?? null;
  } catch {
    return null;
  }
}

function changedFilesSince(tag, skill) {
  const output = gitOrNull('diff', '--name-only', tag, 'HEAD', '--', `.apm/skills/${skill}`);

  return output ? output.split('\n').filter(Boolean) : [];
}

function checkSkill(skill) {
  const latest = latestTagFor(skill);

  if (latest === null) {
    console.log(`- ${skill}: sem tag ainda, nada a comparar`);
    return;
  }

  const changed = changedFilesSince(latest.tag, skill);

  if (changed.length === 0) {
    console.log(`- ${skill}: inalterada desde ${latest.tag}`);
    return;
  }

  const currentRaw = versionAt('HEAD', skill);
  const current = parseVersion(currentRaw);

  if (current === null) {
    problems.push(`${skill}: version inválida ou ausente no apm.yml (${currentRaw})`);
    return;
  }

  if (!isGreater(current, latest.parsed)) {
    const list = changed.map((file) => `    ${file}`).join('\n');
    problems.push(
      `${skill}: ${changed.length} arquivo(s) alterado(s) desde ${latest.tag}, ` +
        `mas a versão continua ${currentRaw}. Incremente o version do apm.yml.\n${list}`,
    );
    return;
  }

  console.log(`- ${skill}: ${currentRaw} > ${latest.tag} (${changed.length} arquivo(s) alterado(s))`);
}

function listSkills() {
  if (!existsSync(skillsRoot)) {
    return [];
  }

  return readdirSync(skillsRoot)
    .filter((entry) => statSync(join(skillsRoot, entry)).isDirectory())
    .sort();
}

const skills = listSkills();

if (gitOrNull('rev-parse', '--git-dir') === null) {
  console.error('Não é um repositório git; o gate de versões precisa do histórico.');
  process.exit(1);
}

for (const skill of skills) {
  checkSkill(skill);
}

if (problems.length === 0) {
  console.log(`\nOK: nenhuma skill alterada sem incremento de versão.`);
  process.exit(0);
}

console.error('');

for (const problem of problems) {
  console.error(problem);
}

console.error(`\n${problems.length} skill(s) alterada(s) sem incremento de versão.`);
process.exit(1);
