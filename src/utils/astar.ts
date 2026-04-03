import { Node, HeuristicType } from '../types';

export const ROWS = 15;
export const COLS = 25;

export function createInitialGrid(): Node[][] {
  const grid: Node[][] = [];
  for (let y = 0; y < ROWS; y++) {
    const row: Node[] = [];
    for (let x = 0; x < COLS; x++) {
      row.push({
        x,
        y,
        isWall: false,
        isStart: x === 5 && y === Math.floor(ROWS / 2),
        isEnd: x === COLS - 6 && y === Math.floor(ROWS / 2),
        g: Infinity,
        h: 0,
        f: Infinity,
        parent: null,
        state: 'unvisited',
      });
    }
    grid.push(row);
  }
  return grid;
}

export function cloneGrid(grid: Node[][]): Node[][] {
  return grid.map(row => row.map(node => ({ ...node })));
}

export function manhattanDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function euclideanDistance(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

export function getNeighbors(node: Node, grid: Node[][]): Node[] {
  const neighbors: Node[] = [];
  const { x, y } = node;
  
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
  ];
  
  for (const { dx, dy } of directions) {
    const newX = x + dx;
    const newY = y + dy;
    
    if (newX >= 0 && newX < COLS && newY >= 0 && newY < ROWS) {
      neighbors.push(grid[newY][newX]);
    }
  }
  
  return neighbors;
}

export function* aStarGenerator(
  grid: Node[][],
  startNode: Node,
  endNode: Node,
  heuristic: HeuristicType
): Generator<{ grid: Node[][]; openSet: Node[]; closedSet: Node[]; path: Node[]; finished: boolean; hasPath: boolean }, void, void> {
  const newGrid = cloneGrid(grid);
  const newStart = newGrid[startNode.y][startNode.x];
  const newEnd = newGrid[endNode.y][endNode.x];
  
  newStart.g = 0;
  newStart.f = 0;
  
  const openSet: Node[] = [newStart];
  const closedSet: Node[] = [];
  
  const distFunc = heuristic === 'manhattan' ? manhattanDistance : euclideanDistance;
  
  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift()!;
    
    current.state = 'closed';
    closedSet.push(current);
    
    if (current.x === newEnd.x && current.y === newEnd.y) {
      const path: Node[] = [];
      let node: Node | null = current;
      while (node) {
        path.unshift(node);
        node.state = 'path';
        node = node.parent;
      }
      yield { grid: newGrid, openSet: [...openSet], closedSet: [...closedSet], path, finished: true, hasPath: true };
      return;
    }
    
    const neighbors = getNeighbors(current, newGrid);
    
    for (const neighbor of neighbors) {
      if (neighbor.isWall || neighbor.state === 'closed') continue;
      
      const tentativeG = current.g + 1;
      
      if (tentativeG < neighbor.g) {
        neighbor.parent = current;
        neighbor.g = tentativeG;
        neighbor.h = distFunc(neighbor, newEnd);
        neighbor.f = neighbor.g + neighbor.h;
        
        if (!openSet.includes(neighbor)) {
          openSet.push(neighbor);
          neighbor.state = 'open';
        }
      }
    }
    
    yield { 
      grid: newGrid, 
      openSet: [...openSet], 
      closedSet: [...closedSet], 
      path: [], 
      finished: false, 
      hasPath: false 
    };
  }
  
  yield { grid: newGrid, openSet: [], closedSet, path: [], finished: true, hasPath: false };
}
