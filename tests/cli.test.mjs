import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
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
