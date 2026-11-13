#!/usr/bin/env node
import { readdir, readFile, mkdir, copyFile, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const allSkills = (await readdir(join(source, 'skills'), { withFileTypes: true })).filter(x => x.isDirectory()).map(x => x.name).sort();
const agents = { codex: '.agents/skills', claude: '.claude/skills', cursor: '.cursor/skills', copilot: '.github/skills' };
const usage = `Usage: blazor-skills [install|list] [skill ...] [--agent codex,claude,cursor,copilot] [--dir PATH] [--all] [--yes] [--force] [--dry-run]
Defaults: install all skills for codex in current directory. Existing skill files are never overwritten unless --force is supplied.
`;
function fail(msg) { console.error(msg); process.exitCode = 1; }
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(usage); process.exit(0); }
const command = args[0] && !args[0].startsWith('-') && ['list','install'].includes(args[0]) ? args.shift() : 'install';
if (command === 'list') { console.log(allSkills.join('\n')); process.exit(0); }
let dir = process.cwd(), selectedAgents = ['codex'], force = false, dryRun = false, yes = false, all = false;
const names = [];
for (let i=0; i<args.length; i++) {
  const a=args[i];
  if (a==='--dir' || a==='--agent') {
    const v=args[++i]; if (!v || v.startsWith('--')) { fail(`Missing value for ${a}`); process.exit(1); }
    if (a==='--dir') dir=resolve(v); else selectedAgents=v.split(',');
  } else if (a==='--force') force=true;
  else if (a==='--dry-run') dryRun=true;
  else if (a==='--yes') yes=true;
  else if (a==='--all') all=true;
  else if (a.startsWith('-')) { fail(`Unknown option ${a}`); process.exit(1); }
  else names.push(a);
}
if (names.length && all) { fail('Use either explicit skills or --all'); process.exit(1); }
const skills = names.length ? [...new Set(names)] : allSkills;
for (const name of skills) if (!allSkills.includes(name)) { fail(`Unknown skill: ${name}`); process.exit(1); }
for (const agent of selectedAgents) if (!Object.hasOwn(agents,agent)) { fail(`Unsupported agent: ${agent}`); process.exit(1); }
if (!existsSync(dir) || !(await stat(dir)).isDirectory()) { fail(`Target directory does not exist: ${dir}`); process.exit(1); }
if (!yes && !dryRun && process.stdin.isTTY) { fail('Pass --yes to confirm installation (or --dry-run to preview).'); process.exit(1); }
let installed=0, skipped=0;
for (const agent of [...new Set(selectedAgents)]) for (const name of skills) {
  const target = join(dir, agents[agent], name, 'SKILL.md');
  if (existsSync(target) && !force) { console.log(`SKIP ${target} (exists)`); skipped++; continue; }
  console.log(`${dryRun?'PLAN':'WRITE'} ${target}`);
  if (!dryRun) { await mkdir(dirname(target),{recursive:true}); await copyFile(join(source,'skills',name,'SKILL.md'),target); }
  installed++;
}
console.log(`${dryRun?'Planned':'Installed'} ${installed} skill files; skipped ${skipped}.`);
console.log('Project AGENTS.md / CLAUDE.md were not changed. See README for optional agent instructions.');
