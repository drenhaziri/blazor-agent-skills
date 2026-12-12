import test from 'node:test';
import assert from 'node:assert/strict';
import { link, mkdtemp, mkdir, stat, symlink, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { execFile, execFileSync, spawnSync } from 'node:child_process';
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
test('noninteractive installs require --yes and allow previews without it', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'blazor-skills-'));
  const invoke = (...args) => spawnSync(process.execPath, [cli, ...args], {
    cwd: dir, stdio: 'pipe', encoding: 'utf8'
  });
  try {
    const install = invoke();
    assert.equal(install.status, 1);
    assert.match(install.stderr, /Pass --yes/);
    assert.deepEqual(await readdir(dir), []);

    const preview = invoke('--dry-run');
    assert.equal(preview.status, 0);
    assert.match(preview.stdout, /^PLAN /m);
    assert.deepEqual(await readdir(dir), []);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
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

test('private checkout installs only into a fresh clone and cleans up failures', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'blazor-private-test-'));
  const temp = join(dir, 'temp');
  const repo = join(dir, 'repo');
  const install = (...flags) => execFileSync(process.execPath, [
    cli, 'install', '--dir', repo, '--yes', '--private-checkout', 'blazor-architecture', ...flags
  ], { encoding: 'utf8', env: { ...process.env, TMPDIR: temp, TEMP: temp, TMP: temp } });
  try {
    await mkdir(temp);
    await mkdir(repo);
    assert.throws(() => install('--dry-run'), /cannot be combined/);
    assert.throws(() => install(), /git clone/);
    assert.deepEqual((await readdir(temp)).filter(name => name.startsWith('blazor-checkout-')), []);

    execFileSync('git', ['init', '--quiet', repo]);
    await writeFile(join(repo, 'tracked'), 'committed');
    execFileSync('git', ['-C', repo, 'add', 'tracked']);
    execFileSync('git', ['-C', repo, '-c', 'user.name=Test', '-c', 'user.email=test@example.com',
      '-c', 'commit.gpgsign=false', 'commit', '--quiet', '-m', 'initial']);
    await writeFile(join(repo, 'tracked'), 'local edit');

    const output = install();
    const [, checkout] = output.match(/^Private checkout: (.+)$/m);
    assert.equal(await readFile(join(checkout, 'tracked'), 'utf8'), 'committed');
    assert.match(await readFile(join(checkout, '.agents/skills/blazor-architecture/SKILL.md'), 'utf8'),
      /name: blazor-architecture/);
    assert.deepEqual((await readdir(repo)).sort(), ['.git', 'tracked']);
    if (process.platform !== 'win32') assert.equal((await stat(checkout)).mode & 0o077, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
