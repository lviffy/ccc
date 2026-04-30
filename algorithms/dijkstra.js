// algorithms/dijkstra.js — Dijkstra's Shortest Path

/**
 * Dijkstra's algorithm using a min-heap (priority queue).
 * Respects cell.weight for weighted grids (all weights=1 behaves like BFS).
 *
 * @param {Array}  grid
 * @param {Object} startCell
 * @param {Object} endCell
 * @returns {{ visitedOrder: Array, path: Array }}
 */
function dijkstra(grid, startCell, endCell) {
  const visitedOrder = [];
  const cameFrom = {};
  const dist = {};
  const rows = grid.length;
  const cols = grid[0].length;

  // Init all distances to Infinity
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      dist[`${r},${c}`] = Infinity;

  const startKey = `${startCell.row},${startCell.col}`;
  dist[startKey] = 0;

  // Simple priority queue using sorted array
  // Each entry: { cell, dist }
  const pq = [{ cell: startCell, dist: 0 }];
  const settled = new Set();

  while (pq.length > 0) {
    // Get minimum-distance entry
    pq.sort((a, b) => a.dist - b.dist);
    const { cell: current, dist: currentDist } = pq.shift();
    const currentKey = `${current.row},${current.col}`;

    if (settled.has(currentKey)) continue;
    settled.add(currentKey);

    if (current !== startCell && current !== endCell) {
      visitedOrder.push(current);
    }

    if (current.row === endCell.row && current.col === endCell.col) {
      const path = reconstructPath(cameFrom, startCell, endCell);
      return { visitedOrder, path };
    }

    const neighbors = getNeighbors(grid, current.row, current.col);
    for (const neighbor of neighbors) {
      const nKey = `${neighbor.row},${neighbor.col}`;
      if (neighbor.isWall || settled.has(nKey)) continue;

      const newDist = currentDist + (neighbor.weight || 1);
      if (newDist < dist[nKey]) {
        dist[nKey] = newDist;
        cameFrom[nKey] = current;
        pq.push({ cell: neighbor, dist: newDist });
      }
    }
  }

  return { visitedOrder, path: [] };
}