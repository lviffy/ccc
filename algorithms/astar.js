// algorithms/astar.js — A* Pathfinding Algorithm

/**
 * A* pathfinding algorithm for grid-based pathfinding.
 * Uses Manhattan distance as heuristic.
 *
 * @param {Array}  grid
 * @param {Object} startCell
 * @param {Object} endCell
 * @returns {{ visitedOrder: Array, path: Array }}
 */
function astar(grid, startCell, endCell) {
  const visitedOrder = [];
  const cameFrom = {};
  const gScore = {};
  const fScore = {};
  const rows = grid.length;
  const cols = grid[0].length;

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      gScore[`${r},${c}`] = Infinity;
      fScore[`${r},${c}`] = Infinity;
    }

  const startKey = `${startCell.row},${startCell.col}`;
  gScore[startKey] = 0;
  fScore[startKey] = heuristic(startCell, endCell);

  const openSet = [{ cell: startCell, f: fScore[startKey] }];
  const openSetKeys = new Set([startKey]);

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const { cell: current } = openSet.shift();
    const currentKey = `${current.row},${current.col}`;
    openSetKeys.delete(currentKey);

    if (current !== startCell && current !== endCell) {
      visitedOrder.push(current);
    }

    if (current.row === endCell.row && current.col === endCell.col) {
      const path = reconstructPath(cameFrom, startCell, endCell);
      return { visitedOrder, path };
    }

    const neighbors = getNeighbors(grid, current.row, current.col);
    for (const neighbor of neighbors) {
      if (neighbor.isWall) continue;
      const nKey = `${neighbor.row},${neighbor.col}`;
      const tentativeG = gScore[currentKey] + (neighbor.weight || 1);
      if (tentativeG < gScore[nKey]) {
        cameFrom[nKey] = current;
        gScore[nKey] = tentativeG;
        fScore[nKey] = tentativeG + heuristic(neighbor, endCell);
        if (!openSetKeys.has(nKey)) {
          openSet.push({ cell: neighbor, f: fScore[nKey] });
          openSetKeys.add(nKey);
        }
      }
    }
  }
  return { visitedOrder, path: [] };
}

function heuristic(a, b) {
  // Manhattan distance
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

// Helper for reconstructing path from cameFrom
function reconstructPath(cameFrom, startCell, endCell) {
  const path = [];
  let current = endCell;
  const startKey = `${startCell.row},${startCell.col}`;
  const endKey = `${endCell.row},${endCell.col}`;
  while (`${current.row},${current.col}` !== startKey) {
    path.push(current);
    const key = `${current.row},${current.col}`;
    if (!cameFrom[key]) return [];
    current = cameFrom[key];
  }
  path.push(startCell);
  return path.reverse();
}

// Expose astar to global scope
window.astar = astar;
