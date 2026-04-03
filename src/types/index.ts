export interface Node {
  x: number;
  y: number;
  isWall: boolean;
  isStart: boolean;
  isEnd: boolean;
  g: number;
  h: number;
  f: number;
  parent: Node | null;
  state: 'unvisited' | 'open' | 'closed' | 'path';
}

export type HeuristicType = 'manhattan' | 'euclidean';

export interface GridState {
  grid: Node[][];
  path: Node[];
  openSet: Node[];
  closedSet: Node[];
  isRunning: boolean;
  isFinished: boolean;
  hasPath: boolean;
}
