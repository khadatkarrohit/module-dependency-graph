import pc from 'picocolors';
import type { GraphNode } from './builder.ts';
import { countCircular, countNodes, maxDepthOf } from './builder.ts';

export function printTree(root: GraphNode, entryPath: string): void {
  console.log('');
  const shown = new Set<string>();
  printNode(root, '', true, shown, entryPath);
  console.log('');

  const total = countNodes(root);
  const depth = maxDepthOf(root);
  const circular = countCircular(root);

  const circularLabel = circular > 0
    ? pc.red(`${circular} circular`)
    : pc.green('0 circular');

  console.log(
    pc.dim(
      `${total} module${total !== 1 ? 's' : ''} | max depth: ${depth} | ${circularLabel} dependenc${circular !== 1 ? 'ies' : 'y'}`
    )
  );
  console.log('');
}

function printNode(
  node: GraphNode,
  prefix: string,
  isLast: boolean,
  shown: Set<string>,
  entryPath: string
): void {
  const connector = isLast ? '└── ' : '├── ';
  const label = prefix === '' ? '' : connector;

  if (node.circular) {
    console.log(`${prefix}${label}${pc.red(node.filePath)} ${pc.dim('(circular)')}`);
    return;
  }

  const alreadyShown = shown.has(node.filePath) && node.filePath !== entryPath;

  if (alreadyShown) {
    console.log(`${prefix}${label}${pc.dim(node.filePath)} ${pc.dim('(already shown)')}`);
    return;
  }

  shown.add(node.filePath);
  console.log(`${prefix}${label}${pc.cyan(node.filePath)}`);

  const children = node.imports;
  for (let i = 0; i < children.length; i++) {
    const childIsLast = i === children.length - 1;
    const childPrefix = prefix === ''
      ? (childIsLast ? '    ' : '│   ')
      : prefix + (isLast ? '    ' : '│   ');
    printNode(children[i], childPrefix, childIsLast, shown, entryPath);
  }
}

export function printJson(root: GraphNode): void {
  console.log(JSON.stringify(root, null, 2));
}
