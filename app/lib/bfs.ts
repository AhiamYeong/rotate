import { type Operation, type ShapeState, OPERATIONS, applyOperation, stateToKey } from './operations';

export interface BFSResult {
  path: Operation[];
  found: boolean;
}

export function bfs(start: ShapeState, target: ShapeState): BFSResult {
  const targetKey = stateToKey(target);
  const startKey = stateToKey(start);

  if (startKey === targetKey) {
    return { path: [], found: true };
  }

  const queue: Array<{ state: ShapeState; path: Operation[] }> = [
    { state: start, path: [] },
  ];
  const visited = new Set<string>([startKey]);

  while (queue.length > 0) {
    const { state, path } = queue.shift()!;

    if (path.length >= 16) continue;

    for (const op of OPERATIONS) {
      const next = applyOperation(state, op);
      const key = stateToKey(next);

      if (key === targetKey) {
        return { path: [...path, op], found: true };
      }

      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ state: next, path: [...path, op] });
      }
    }
  }

  return { path: [], found: false };
}
