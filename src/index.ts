#!/usr/bin/env node
import { resolve } from 'node:path';
import { Command } from 'commander';
import { buildGraph } from './builder.ts';
import { printJson, printTree } from './printer.ts';

const program = new Command();

program
  .name('module-dependency-graph')
  .description('Visualize import dependency tree and detect circular dependencies')
  .version('1.0.0')
  .argument('<entry>', 'entry file to start from (e.g. src/index.ts)')
  .option('--depth <n>', 'max depth to traverse', '10')
  .option('--json', 'output graph as JSON')
  .option('--circular-only', 'only show circular dependency information')
  .action((entryPath: string, opts: { depth: string; json?: boolean; circularOnly?: boolean }) => {
    const resolvedEntry = resolve(entryPath);
    const maxDepth = parseInt(opts.depth, 10);

    const graph = buildGraph(resolvedEntry, maxDepth);

    if (opts.json) {
      printJson(graph);
    } else {
      printTree(graph, resolvedEntry);
    }
  });

program.parse();
