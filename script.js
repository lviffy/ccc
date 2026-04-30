let grid = [];
let rows = 31;
let cols = 31;
let startCell = null;
let endCell = null;
let mode = 'start';
let algo = 'bfs';
let isSolving = false;

const canvas = document.getElementById('mazeCanvas');
const overlay = document.getElementById('canvasOverlay');
const hint = document.getElementById('canvasHint');
const statusPill = document.getElementById('statusPill');
const statusText = document.getElementById('statusText');
const statVisited = document.getElementById('statVisited');
const statPath = document.getElementById('statPath');
const statTime = document.getElementById('statTime');
const statAlgo = document.getElementById('statAlgo');

// --- UTILS ---
function setStatus(text, type = '') {
  statusText.textContent = text;
  statusPill.className = 'status-pill' + (type ? ' ' + type : '');
}

function formatTime(ms) {
  if (ms === '—') return '—';
  const rounded = Math.round(ms);
  if (rounded < 1000) return `${rounded}ms`;
  const s = Math.floor(rounded / 1000);
  const rem = rounded % 1000;
  return `${s}s ${rem}ms`;
}

function updateStats({visited = '—', path = '—', time = '—', algo = '—'} = {}) {
  statVisited.textContent = visited;
  statPath.textContent = path;
  statTime.textContent = time;
  statAlgo.textContent = algo;
}

function logEvent(msg, type = 'info') {
  const container = document.getElementById('logContainer');
  if (!container) return;
  const entry = document.createElement('div');
  entry.className = 'log-entry ' + type;
  
  const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  entry.innerHTML = `<span class="log-time">[${time}]</span> ${msg}`;
  
  container.appendChild(entry);
  container.scrollTop = container.scrollHeight;
}

function getCellAt(x, y) {
  const rect = canvas.getBoundingClientRect();
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;
  const col = Math.floor((x - rect.left) / cellW);
  const row = Math.floor((y - rect.top) / cellH);
  if (row >= 0 && row < rows && col >= 0 && col < cols) return grid[row][col];
  return null;
}

// --- GRID & CANVAS ---
function resizeCanvas() {
  // Responsive: fill parent, keep square
  const container = canvas.parentElement;
  const wrapper = container.parentElement;
  
  // Temporarily clear inline size so wrapper can shrink to its flex limits
  container.style.width = '0px';
  container.style.height = '0px';
  
  // padding for hint text and visual breathing room
  const padding = 60; 
  const size = Math.max(100, Math.floor(Math.min(wrapper.clientWidth, wrapper.clientHeight) - padding));
  
  // Make the container a perfect square
  container.style.width = size + 'px';
  container.style.height = size + 'px';
  container.style.flexShrink = '0';
  
  // Internal canvas resolution
  canvas.width = size;
  canvas.height = size;
  
  // Canvas CSS stretches to fill container
  canvas.style.width = '100%';
  canvas.style.height = '100%';
}

function drawGrid() {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = grid[r][c];
      let color = getCellColor(cell);
      ctx.fillStyle = color;
      ctx.fillRect(c * cellW, r * cellH, cellW, cellH);
      // Draw grid lines
      ctx.strokeStyle = 'rgba(36,36,36,0.7)';
      ctx.lineWidth = 1;
      ctx.strokeRect(c * cellW, r * cellH, cellW, cellH);
    }
  }
}

function getCellColor(cell) {
  if (cell.isStart) return '#4ade80';
  if (cell.isEnd) return '#f87171';
  if (cell.isWall) return '#000000';
  if (cell.isPath) return '#facc15';
  if (cell.isVisited) return '#60a5fa';
  return '#1a1a1a';
}

function resetGrid() {
  grid = createGrid(rows, cols);
  startCell = grid[1][1];
  endCell = grid[rows - 2][cols - 2];
  startCell.isStart = true;
  endCell.isEnd = true;
}

// --- MAZE GENERATION ---
function handleGenerateMaze() {
  isSolving = false;
  setStatus('GENERATING', 'running');
  logEvent('Generating maze...', 'info');
  updateStats();
  const result = generateMaze(rows, cols);
  grid = result.grid;
  startCell = result.startCell;
  endCell = result.endCell;
  overlay.classList.add('hidden');
  drawGrid();
  setStatus('READY', '');
  hint.textContent = 'Click to set START point';
  logEvent(`Generated ${rows}×${cols} maze`, 'success');
}

// --- SOLVE ---
async function handleSolve() {
  if (isSolving) return;
  setStatus('SOLVING', 'running');
  logEvent(`Solving with ${algo.toUpperCase()}...`, 'info');
  updateStats();
  isSolving = true;
  statAlgo.textContent = algo.toUpperCase();
  let result, t0 = performance.now();
  if (algo === 'bfs') {
    result = bfs(grid, startCell, endCell);
  } else if (algo === 'dijkstra') {
    result = dijkstra(grid, startCell, endCell);
  } else if (algo === 'astar') {
    result = astar(grid, startCell, endCell);
  }
  let t1 = performance.now();

  // Background compute stats for all algorithms for comparison
  let allStats = {};
  for (let a of ['bfs', 'dijkstra', 'astar']) {
    let res, time;
    if (a === algo) {
      res = result;
      time = Math.round(t1 - t0);
    } else {
      let st = performance.now();
      res = (a === 'bfs') ? bfs(grid, startCell, endCell) :
            (a === 'dijkstra') ? dijkstra(grid, startCell, endCell) :
            astar(grid, startCell, endCell);
      let et = performance.now();
      time = Math.round(et - st);
    }
    allStats[a] = {
      time: time,
      visited: res.visitedOrder.length,
      path: res.path.length
    };
  }

  // Update stats and log immediately so user doesn't wait for animation
  updateStats({
    visited: result.visitedOrder.length,
    path: result.path.length,
    time: '0ms', // Will be updated by live timer
    algo: algo.toUpperCase()
  });

  let summary = result.path.length > 0 
    ? `[${algo.toUpperCase()}] Path: ${result.path.length} | Visited: ${result.visitedOrder.length} | Time: ${formatTime(t1 - t0)}`
    : `[${algo.toUpperCase()}] No path found (Visited: ${result.visitedOrder.length})`;
  logEvent(summary, result.path.length > 0 ? 'success' : 'warning');

  let comp = `<div style="margin-top:4px; border-top:1px dashed var(--border-2); padding-top:6px;">
    <div style="font-weight:700;margin-bottom:4px;color:var(--text)">Algorithm Comparison:</div>
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:4px;">
      <div>BFS</div><div style="text-align:right">${allStats.bfs.visited} vis (${formatTime(allStats.bfs.time)})</div>
      <div>DIJKSTRA</div><div style="text-align:right">${allStats.dijkstra.visited} vis (${formatTime(allStats.dijkstra.time)})</div>
      <div>A*</div><div style="text-align:right">${allStats.astar.visited} vis (${formatTime(allStats.astar.time)})</div>
    </div>
  </div>`;
  logEvent(comp, 'info');

  // Start live timer for animation duration
  let animStart = performance.now();
  let statTimeEl = document.getElementById('statTime');
  let liveTimer = setInterval(() => {
    let elapsed = performance.now() - animStart;
    statTimeEl.textContent = formatTime(elapsed);
  }, 47);

  // Animate visited cells
  for (let i = 0; i < result.visitedOrder.length; i++) {
    if (!isSolving) { clearInterval(liveTimer); return; }
    const cell = result.visitedOrder[i];
    grid[cell.row][cell.col].isVisited = true;
    if (i % 2 === 0) { // speed up for large mazes
      drawGrid();
      await new Promise(res => setTimeout(res, 6));
    }
  }
  drawGrid();
  // Animate path
  for (let i = 0; i < result.path.length; i++) {
    if (!isSolving) { clearInterval(liveTimer); return; }
    const cell = result.path[i];
    grid[cell.row][cell.col].isPath = true;
    drawGrid();
    await new Promise(res => setTimeout(res, 18));
  }
  
  clearInterval(liveTimer);
  statTimeEl.textContent = formatTime(performance.now() - animStart);
  
  setStatus('DONE', 'done');
  isSolving = false;
}

// --- RESET ---
function handleReset() {
  isSolving = false;
  setStatus('READY', '');
  updateStats();
  resetGrid();
  overlay.classList.remove('hidden');
  drawGrid();
  hint.textContent = 'Click to set START point';
  logEvent(`Reset grid to ${rows}×${cols}`, 'info');
}

// --- UI EVENT HOOKUP ---
window.addEventListener('DOMContentLoaded', () => {
  // Responsive canvas
  resizeCanvas();
  window.addEventListener('resize', () => {
    resizeCanvas();
    drawGrid();
  });

  // Initial grid
  resetGrid();
  drawGrid();

  // Size buttons
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const size = parseInt(btn.dataset.size);
      rows = cols = size;
      handleReset();
    });
  });

  // Algorithm buttons
  document.querySelectorAll('.algo-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      algo = btn.dataset.algo;
    });
  });

  // Mode buttons
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      hint.textContent =
        mode === 'start' ? 'Click to set START point' :
        mode === 'end' ? 'Click to set END point' :
        mode === 'wall' ? 'Click/drag to DRAW WALLS' :
        'Click/drag to ERASE WALLS';
    });
  });

  // Action buttons
  document.getElementById('btnGenerate').addEventListener('click', handleGenerateMaze);
  document.getElementById('btnSolve').addEventListener('click', handleSolve);
  document.getElementById('btnReset').addEventListener('click', handleReset);

  // Canvas interaction
  let isMouseDown = false;
  canvas.addEventListener('mousedown', e => { isMouseDown = true; handleCanvasClick(e); });
  canvas.addEventListener('mouseup', () => { isMouseDown = false; });
  canvas.addEventListener('mouseleave', () => { isMouseDown = false; });
  canvas.addEventListener('mousemove', e => { if (isMouseDown) handleCanvasClick(e, true); });
  canvas.addEventListener('click', e => handleCanvasClick(e));
});

function handleCanvasClick(e, isDrag = false) {
  if (isSolving) return;
  const cell = getCellAt(e.clientX, e.clientY);
  if (!cell) return;
  if (mode === 'start' && !cell.isWall && !cell.isEnd) {
    startCell.isStart = false;
    cell.isStart = true;
    startCell = cell;
    hint.textContent = 'Click to set END point';
    mode = 'end';
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.mode === 'end') btn.classList.add('active');
    });
  } else if (mode === 'end' && !cell.isWall && !cell.isStart) {
    endCell.isEnd = false;
    cell.isEnd = true;
    endCell = cell;
    hint.textContent = 'Click/drag to DRAW WALLS';
    mode = 'wall';
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.mode === 'wall') btn.classList.add('active');
    });
  } else if (mode === 'wall' && !cell.isStart && !cell.isEnd) {
    cell.isWall = true;
  } else if (mode === 'erase' && cell.isWall) {
    cell.isWall = false;
  }
  // Reset visited/path state on edit
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    grid[r][c].isVisited = false;
    grid[r][c].isPath = false;
  }
  drawGrid();
}
