// algorithms/bfs.js — Breadth-First Search

/**
 * BFS guarantees the shortest path on an unweighted grid.
 *
 * @param {Array}  grid      - 2D cell grid
 * @param {Object} startCell - { row, col }
 * @param {Object} endCell   - { row, col }
 * @returns {{ visitedOrder: Array, path: Array }}
 *   visitedOrder: cells in the order they were explored
 *   path: cells forming the shortest path (start→end), or [] if none
 */
function bfs(grid, startCell, endCell) {
  const visitedOrder = [];
  const cameFrom = {};
  const queue = [startCell];
  const seen = new Set();

  seen.add(`${startCell.row},${startCell.col}`);

  while (queue.length > 0) {
    const current = queue.shift();

    if (current !== startCell && current !== endCell) {
      visitedOrder.push(current);
    }

    if (current.row === endCell.row && current.col === endCell.col) {
      const path = reconstructPath(cameFrom, startCell, endCell);
      return { visitedOrder, path };
    }

    const neighbors = getNeighbors(grid, current.row, current.col);
    for (const neighbor of neighbors) {
      const key = `${neighbor.row},${neighbor.col}`;
      if (!seen.has(key) && !neighbor.isWall) {
        seen.add(key);
        cameFrom[key] = current;
        queue.push(neighbor);
      }
    }
  }

  return { visitedOrder, path: [] }; // No path found
}