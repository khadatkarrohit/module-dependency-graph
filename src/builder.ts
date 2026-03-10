import { readFileSync } from 'node:fs';
import { isExternalModule, resolveImport } from './resolver.ts';

export interface GraphNode {
  filePath: string;
  imports: GraphNode[];
  circular?: boolean;
}

const IMPORT_REGEX = /(?:from|import)\s+['"]([^'"]+)['"]/g;
const REQUIRE_REGEX = /require\(\s*['"]([^'"]+)['"]\s*\)/g;

export function parseImports(filePath: string): string[] {
  let content: string;
  try {
    content = readFileSync(filePath, 'utf8');
  } catch {
    return [];
  }

  const specifiers: string[] = [];
  let m;

  IMPORT_REGEX.lastIndex = 0;
  while ((m = IMPORT_REGEX.exec(content)) !== null) {
    specifiers.push(m[1]);
  }

  REQUIRE_REGEX.lastIndex = 0;
  while ((m = REQUIRE_REGEX.exec(content)) !== null) {
    specifiers.push(m[1]);
  }

  return specifiers.filter((s) => !isExternalModule(s));
}

export function buildGraph(
  entryPath: string,
  maxDepth: number,
  visited: Set<string> = new Set(),
  stack: Set<string> = new Set()
): GraphNode {
  if (stack.has(entryPath)) {
    return { filePath: entryPath, imports: [], circular: true };
  }

  if (visited.has(entryPath)) {
    return { filePath: entryPath, imports: [] };
  }

  visited.add(entryPath);
  stack.add(entryPath);

  const node: GraphNode = { filePath: entryPath, imports: [] };

  if (maxDepth > 0) {
    const specifiers = parseImports(entryPath);
    for (const specifier of specifiers) {
      const resolved = resolveImport(specifier, entryPath);
      if (!resolved) continue;
      const child = buildGraph(resolved, maxDepth - 1, visited, new Set(stack));
      node.imports.push(child);
    }
  }

  stack.delete(entryPath);
  return node;
}

export function countNodes(node: GraphNode, seen: Set<string> = new Set()): number {
  if (seen.has(node.filePath)) return 0;
  seen.add(node.filePath);
  return 1 + node.imports.reduce((sum, child) => sum + countNodes(child, seen), 0);
}

export function maxDepthOf(node: GraphNode, current = 0): number {
  if (node.imports.length === 0) return current;
  return Math.max(...node.imports.map((child) => maxDepthOf(child, current + 1)));
}

export function countCircular(node: GraphNode, seen: Set<string> = new Set()): number {
  if (seen.has(node.filePath)) return 0;
  seen.add(node.filePath);
  const selfCircular = node.circular ? 1 : 0;
  return selfCircular + node.imports.reduce((sum, child) => sum + countCircular(child, seen), 0);
}
