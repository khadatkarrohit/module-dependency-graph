import { existsSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';

const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'];

export function isExternalModule(specifier: string): boolean {
  return !specifier.startsWith('.') && !specifier.startsWith('/');
}

export function resolveImport(specifier: string, fromFile: string): string | null {
  if (isExternalModule(specifier)) return null;

  const fromDir = dirname(fromFile);
  const base = resolve(fromDir, specifier);

  // Try the path as-is first (if it already has an extension)
  if (extname(base) && existsSync(base)) return base;

  // Try adding extensions
  for (const ext of EXTENSIONS) {
    const candidate = base + ext;
    if (existsSync(candidate)) return candidate;
  }

  // Try as a directory with index file
  for (const ext of EXTENSIONS) {
    const candidate = join(base, `index${ext}`);
    if (existsSync(candidate)) return candidate;
  }

  return null;
}
