import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { describe, it, before, after } from 'node:test';
import { isExternalModule, resolveImport } from '../src/resolver.ts';

const testDir = join(tmpdir(), 'resolver-test');
const utilsFile = join(testDir, 'utils.ts');
const indexFile = join(testDir, 'index.ts');

before(() => {
  mkdirSync(testDir, { recursive: true });
  writeFileSync(utilsFile, 'export const x = 1;');
  writeFileSync(indexFile, 'export const y = 2;');
});

after(() => {
  rmSync(testDir, { recursive: true, force: true });
});

describe('isExternalModule', () => {
  it('identifies npm packages as external', () => {
    assert.ok(isExternalModule('react'));
    assert.ok(isExternalModule('commander'));
    assert.ok(isExternalModule('@types/node'));
  });

  it('identifies relative paths as internal', () => {
    assert.ok(!isExternalModule('./utils'));
    assert.ok(!isExternalModule('../helpers'));
    assert.ok(!isExternalModule('/absolute/path'));
  });
});

describe('resolveImport', () => {
  it('resolves ./utils to utils.ts', () => {
    const result = resolveImport('./utils', indexFile);
    assert.equal(result, utilsFile);
  });

  it('resolves explicit .ts extension', () => {
    const result = resolveImport('./utils.ts', indexFile);
    assert.equal(result, utilsFile);
  });

  it('returns null for external modules', () => {
    const result = resolveImport('react', indexFile);
    assert.equal(result, null);
  });

  it('returns null for non-existent file', () => {
    const result = resolveImport('./nonexistent', indexFile);
    assert.equal(result, null);
  });
});
