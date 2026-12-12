import test from 'node:test';
import assert from 'node:assert/strict';
import { link, mkdtemp, mkdir, symlink, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { execFile, execFileSync } from 'node:child_process';
const cli=resolve('cli/index.mjs');
function run(dir,...args) { return execFileSync(process.execPath,[cli,'install','--dir',dir,'--yes',...args],{encoding:'utf8'}); }
test('selective install, idempotency, no AGENTS overwrite, forced update', async () => {
 const dir=await mkdtemp(join(tmpdir(),'blazor-skills-'));
 try {
  await writeFile(join(dir,'AGENTS.md'),'keep');
  run(dir,'blazor-architecture','--agent','codex,claude');
  for(const path of ['.agents/skills',' .claude/skills'.trim()]) assert.match(await readFile(join(dir,path,'blazor-architecture/SKILL.md'),'utf8'),/name: blazor-architecture/);
  const p=join(dir,'.agents/skills/blazor-architecture/SKILL.md');
  await writeFile(p,'custom');
  assert.match(run(dir,'blazor-architecture'),/SKIP/);
  assert.equal(await readFile(p,'utf8'),'custom');
  run(dir,'blazor-architecture','--force');
  assert.match(await readFile(p,'utf8'),/name: blazor-architecture/);
  assert.equal(await readFile(join(dir,'AGENTS.md'),'utf8'),'keep');
 } finally { await rm(dir,{recursive:true,force:true}); }
});
test('dry run does not write files',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'blazor-skills-'));
 try { run(dir,'--dry-run','--all'); assert.deepEqual(await readdir(dir),[]); }
 finally { await rm(dir,{recursive:true,force:true}); }
});
test('unknown skills and invalid agents fail',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'blazor-skills-'));
 try {
  assert.throws(()=>run(dir,'not-a-skill'),/Command failed/);
  assert.throws(()=>run(dir,'--agent','unknown'),/Command failed/);
 } finally { await rm(dir,{recursive:true,force:true}); }
});

test('install rejects linked directories and dangling skill files in every mode', async () => {
 const dir = await mkdtemp(join(tmpdir(), 'blazor-skills-'));
 const name = 'blazor-architecture';
 const skills = join(dir, '.agents', 'skills');
 const target = join(skills, name, 'SKILL.md');
 try {
  await mkdir(join(dir, 'other'));
  await mkdir(join(dir, '.agents'));
  await symlink(join(dir, 'other'), skills, 'junction');
  for (const flags of [[], ['--force'], ['--dry-run']]) {
   assert.throws(() => run(dir, name, ...flags), /Symlinked destination/);
  }
  assert.deepEqual(await readdir(join(dir, 'other')), []);
  await rm(skills);
  await mkdir(join(skills, name), { recursive: true });
  await symlink(join(dir, 'missing'), target, 'file');
  for (const flags of [[], ['--force'], ['--dry-run']]) {
   assert.throws(() => run(dir, name, ...flags), /Symlinked destination/);
  }
  await rm(target);
  await writeFile(join(dir, 'original'), 'keep');
  await link(join(dir, 'original'), target);
  assert.throws(() => run(dir, name, '--force'), /Unsafe destination file/);
  assert.equal(await readFile(target, 'utf8'), 'keep');
 } finally { await rm(dir, { recursive: true, force: true }); }
});

test('concurrent ordinary installs produce one write and one skip', async () => {
 const dir = await mkdtemp(join(tmpdir(), 'blazor-skills-'));
 try {
  const install = () => promisify(execFile)(process.execPath, [cli, '--dir', dir, '--yes', 'blazor-architecture']);
  const results = await Promise.all([install(), install()]);
  assert.deepEqual(results.map(({ stdout }) => stdout.split(' ')[0]).sort(), ['SKIP', 'WRITE']);
  assert.equal(await readFile(join(dir, '.agents/skills/blazor-architecture/SKILL.md'), 'utf8'),
   await readFile(resolve('skills/blazor-architecture/SKILL.md'), 'utf8'));
 } finally { await rm(dir, { recursive: true, force: true }); }
});
