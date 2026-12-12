#!/usr/bin/env node
import { constants, copyFile, lstat, mkdir, mkdtemp, readdir, realpath, rm, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { existsSync } from 'node:fs';
import { resolve, join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const allSkills = (
  await readdir(join(source, 'skills'), { withFileTypes: true })
)
  .filter(x => x.isDirectory())
  .map(x => x.name)
  .sort();

const agents = {
  codex: '.agents/skills',
  claude: '.claude/skills',
  cursor: '.cursor/skills',
  copilot: '.github/skills'
};

const usage = `Usage: blazor-skills [install|list] [skill ...] [--agent codex,claude,cursor,copilot] [--dir PATH] [--all] [--yes] [--private-checkout] [--force] [--dry-run]
Pass --yes to install or --dry-run to preview.
--private-checkout installs into a fresh private clone of the selected Git repository.
Defaults: install all skills for codex in ~/.agents/skills. Use --dir . for a project install. Existing skill files are never overwritten unless --force is supplied.
`;

function fail(msg) {
  console.error(msg);
  process.exitCode = 1;
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(usage);
  process.exit(0);
}

const command =
  args[0] && !args[0].startsWith('-') && ['list', 'install'].includes(args[0])
    ? args.shift()
    : 'install';

if (command === 'list') {
  console.log(allSkills.join('\n'));
  process.exit(0);
}

let dir,
  selectedAgents = ['codex'],
  force = false,
  dryRun = false,
  privateCheckout = false,
  yes = false,
  all = false;

const names = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];

  if (a === '--dir' || a === '--agent') {
    const v = args[++i];
    if (!v || v.startsWith('--')) {
      fail(`Missing value for ${a}`);
      process.exit(1);
    }

    if (a === '--dir') dir = resolve(v);
    else selectedAgents = v.split(',');
  } else if (a === '--force') force = true;
  else if (a === '--private-checkout') privateCheckout = true;
  else if (a === '--dry-run') dryRun = true;
  else if (a === '--yes') yes = true;
  else if (a === '--all') all = true;
  else if (a.startsWith('-')) {
    fail(`Unknown option ${a}`);
    process.exit(1);
  } else names.push(a);
}

if (privateCheckout && dryRun) {
  fail('--private-checkout creates a checkout and cannot be combined with --dry-run');
  process.exit(1);
}

if (names.length && all) {
  fail('Use either explicit skills or --all');
  process.exit(1);
}

const skills = names.length ? [...new Set(names)] : allSkills;
for (const name of skills)
  if (!allSkills.includes(name)) {
    fail(`Unknown skill: ${name}`);
    process.exit(1);
  }

for (const agent of selectedAgents)
  if (!Object.hasOwn(agents, agent)) {
    fail(`Unsupported agent: ${agent}`);
    process.exit(1);
  }

const userInstall = dir === undefined && !privateCheckout;
dir ??= userInstall ? homedir() : process.cwd();
if (userInstall) agents.copilot = '.copilot/skills';

if (!existsSync(dir) || !(await stat(dir)).isDirectory()) {
  fail(`Target directory does not exist: ${dir}`);
  process.exit(1);
}

if (!yes && !dryRun) {
  fail('Pass --yes to confirm installation (or --dry-run to preview).');
  process.exit(1);
}

async function destinationExists(path, directory) {
  let entry;
  try {
    entry = await lstat(path);
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }

  if (entry.isSymbolicLink()) throw new Error(`Symlinked destination: ${path}`);
  if (directory) {
    if (!entry.isDirectory() || relative(path, await realpath(path)) !== '') {
      throw new Error(`Invalid destination directory: ${path}`);
    }
  } else if (!entry.isFile() || (force && entry.nlink > 1)) {
    throw new Error(`Unsafe destination file: ${path}`);
  }
  return true;
}

async function installSkill(root, agent, name) {
  let parent = root;
  for (const component of [...agents[agent].split('/'), name]) {
    parent = join(parent, component);
    await destinationExists(parent, true);
  }

  const target = join(parent, 'SKILL.md');
  const exists = await destinationExists(target, false);
  if (!force && exists) return false;

  if (!dryRun) {
    await mkdir(parent, { recursive: true });
    try {
      await copyFile(
        join(source, 'skills', name, 'SKILL.md'),
        target,
        force ? 0 : constants.COPYFILE_EXCL
      );
    } catch (error) {
      if (
        !force &&
        error.code === 'EEXIST' &&
        await destinationExists(target, false)
      ) return false;
      throw error;
    }
  }
  return true;
}

let checkout;
let installed = 0, skipped = 0;

try {
  if (privateCheckout) {
    const repository = await realpath(dir);
    checkout = await mkdtemp(join(await realpath(tmpdir()), 'blazor-checkout-'));
    execFileSync('git', ['clone', '--no-local', '--template=', '--', repository, checkout], {
      cwd: checkout,
      stdio: ['ignore', 'ignore', 'pipe']
    });
    dir = checkout;
  }

  const root = await realpath(dir);
  for (const agent of [...new Set(selectedAgents)])
    for (const name of skills) {
      const target = join(dir, agents[agent], name, 'SKILL.md');
      if (await installSkill(root, agent, name)) {
        console.log(`${dryRun ? 'PLAN' : 'WRITE'} ${target}`);
        installed++;
      } else {
        console.log(`SKIP ${target} (exists)`);
        skipped++;
      }
    }
} catch (error) {
  if (checkout) await rm(checkout, { recursive: true, force: true });
  fail(error.message);
  process.exit(1);
}

if (checkout) console.log(`Private checkout: ${checkout}`);
console.log(`${dryRun ? 'Planned' : 'Installed'} ${installed} skill files; skipped ${skipped}.`);
console.log('Project AGENTS.md / CLAUDE.md were not changed. See README for optional agent instructions.');
