// utils/grid.js — Grid creation and utilities

/**
 * Create a 2D grid of cell objects.
 * Each cell: { row, col, isWall, isStart, isEnd, isVisited, isPath, weight }
 */
function createGrid(rows, cols) {
  const grid = [];
  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < cols; c++) {
      grid[r][c] = {
        row: r,
        col: c,
        isWall: false,
        isStart: false,
        isEnd: false,
        isVisited: false,
        isPath: false,
        weight: 1,
      };
    }
  }
  return grid;
}

/**
 * Deep-clone a grid (structural copy, not reference).
 */
function cloneGrid(grid) {
  return grid.map(row => row.map(cell => ({ ...cell })));
}

/**
 * Reset only visualization state (visited/path) — keeps walls, start, end.
 */
function resetVisualization(grid) {
  for (const row of grid) {
    for (const cell of row) {
      cell.isVisited = false;
      cell.isPath    = false;
    }
  }
}

/**
 * Get valid orthogonal neighbors (no diagonals).
 */
function getNeighbors(grid, row, col) {
  const neighbors = [];
  const rows = grid.length;
  const cols = grid[0].length;
  const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
  for (const [dr, dc] of dirs) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      neighbors.push(grid[nr][nc]);
    }
  }
  return neighbors;
}

/**
 * Manhattan distance heuristic.
 */
function manhattan(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

/**
 * Reconstruct path from `cameFrom` map, walking back from end to start.
 * Returns ordered array from start → end.
 */
function reconstructPath(cameFrom, startNode, endNode) {
  const path = [];
  let current = endNode;
  while (current) {
    path.unshift(current);
    const key = `${current.row},${current.col}`;
    current = cameFrom[key] || null;
    if (current && current.row === startNode.row && current.col === startNode.col) {
      path.unshift(startNode);
      break;
    }
  }
  return path;
}