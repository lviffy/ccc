// algorithms/dfs_maze.js — Recursive Backtracking Maze Generation

/**
 * Generate a maze using Recursive Backtracking (DFS).
 *
 * Strategy: Start with all cells as walls.
 * Carve passages by visiting cells in a DFS pattern,
 * connecting them when they are 2 steps apart (so walls remain between paths).
 *
 * @param {number} rows - must be odd for clean grid
 * @param {number} cols - must be odd for clean grid
 * @returns {{ grid: Array, startCell: Object, endCell: Object }}
 */
function generateMaze(rows, cols) {
  // Ensure odd dimensions for proper maze structure
  const R = rows % 2 === 0 ? rows - 1 : rows;
  const C = cols % 2 === 0 ? cols - 1 : cols;

  // Start fully walled
  const grid = createGrid(R, C);
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      grid[r][c].isWall = true;

  // DFS stack-based carving
  const startR = 1, startC = 1;
  grid[startR][startC].isWall = false;

  const stack = [[startR, startC]];
  const visited = new Set();
  visited.add(`${startR},${startC}`);

  const directions = [
    [-2, 0], [2, 0], [0, -2], [0, 2]
  ];

  while (stack.length > 0) {
    const [cr, cc] = stack[stack.length - 1];

    // Shuffle directions for randomness
    const shuffled = [...directions].sort(() => Math.random() - 0.5);
    let moved = false;

    for (const [dr, dc] of shuffled) {
      const nr = cr + dr;
      const nc = cc + dc;
      const key = `${nr},${nc}`;

      if (nr > 0 && nr < R - 1 && nc > 0 && nc < C - 1 && !visited.has(key)) {
        // Carve passage between current and neighbor
        grid[cr + dr / 2][cc + dc / 2].isWall = false;
        grid[nr][nc].isWall = false;

        visited.add(key);
        stack.push([nr, nc]);
        moved = true;
        break;
      }
    }

    if (!moved) stack.pop();
  }

  // Place start (top-left open cell) and end (bottom-right open cell)
  const startCell = grid[1][1];
  startCell.isStart = true;

  const endCell = grid[R - 2][C - 2];
  endCell.isEnd = true;

  return { grid, startCell, endCell };
}