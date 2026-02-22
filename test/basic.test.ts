import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function run(cmd: string, cwd: string) {
  return execSync(cmd, { cwd, stdio: 'pipe' }).toString('utf8');
}

describe('repoops', () => {
  it('generates workflows for stale preset and validates YAML', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'repoops-'));
    fs.mkdirSync(path.join(tmp, '.github', 'workflows'), { recursive: true });

    // run built CLI via tsx-less approach: use node on built dist after build
    run('npm run build', process.cwd());

    const out = run(`node dist/index.js init --preset stale --repo-root ${tmp}`, process.cwd());
    expect(out).toContain("Wrote");

    const validateOut = run(`node dist/index.js validate --repo-root ${tmp}`, process.cwd());
    expect(validateOut).toContain('OK');
  });
});
