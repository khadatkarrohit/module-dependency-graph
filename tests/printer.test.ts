import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { GraphNode } from '../src/builder.ts';
import { countCircular, countNodes, maxDepthOf } from '../src/builder.ts';

describe('countNodes', () => {
  it('counts single node', () => {
    const graph: GraphNode = { filePath: '/a.ts', imports: [] };
    assert.equal(countNodes(graph), 1);
  });

  it('counts nested nodes', () => {
    const graph: GraphNode = {
      filePath: '/a.ts',
      imports: [
        { filePath: '/b.ts', imports: [] },
        { filePath: '/c.ts', imports: [{ filePath: '/d.ts', imports: [] }] },
      ],
    };
    assert.equal(countNodes(graph), 4);
  });

  it('does not double-count repeated nodes', () => {
    const shared: GraphNode = { filePath: '/shared.ts', imports: [] };
    const graph: GraphNode = {
      filePath: '/a.ts',
      imports: [
        { filePath: '/b.ts', imports: [shared] },
        { filePath: '/c.ts', imports: [shared] },
      ],
    };
    assert.equal(countNodes(graph), 4); // a, b, c, shared
  });
});

describe('maxDepthOf', () => {
  it('returns 0 for leaf node', () => {
    const graph: GraphNode = { filePath: '/a.ts', imports: [] };
    assert.equal(maxDepthOf(graph), 0);
  });

  it('returns correct depth for nested graph', () => {
    const graph: GraphNode = {
      filePath: '/a.ts',
      imports: [
        { filePath: '/b.ts', imports: [{ filePath: '/c.ts', imports: [] }] },
      ],
    };
    assert.equal(maxDepthOf(graph), 2);
  });
});

describe('countCircular', () => {
  it('returns 0 for non-circular graph', () => {
    const graph: GraphNode = {
      filePath: '/a.ts',
      imports: [{ filePath: '/b.ts', imports: [] }],
    };
    assert.equal(countCircular(graph), 0);
  });

  it('counts circular nodes', () => {
    const graph: GraphNode = {
      filePath: '/a.ts',
      imports: [{ filePath: '/b.ts', imports: [], circular: true }],
    };
    assert.equal(countCircular(graph), 1);
  });
});
