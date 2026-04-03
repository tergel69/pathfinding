'use client';

import { useState, useCallback, useRef, useMemo } from 'react';
import { Node, HeuristicType } from '@/types';
import { createInitialGrid, aStarGenerator } from '@/utils/astar';
import Grid from '@/components/Grid';

function updateGridCell(
  grid: Node[][],
  x: number,
  y: number,
  updater: (node: Node) => Node
): Node[][] {
  const nextGrid = grid.map(row => row.slice());
  nextGrid[y] = nextGrid[y].slice();
  nextGrid[y][x] = updater(nextGrid[y][x]);
  return nextGrid;
}

export default function PathfindingVisualizer() {
  const initialGrid = useMemo(() => createInitialGrid(), []);
  const [grid, setGrid] = useState<Node[][]>(initialGrid);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawMode, setDrawMode] = useState<'wall' | 'erase'>('wall');
  const [isRunning, setIsRunning] = useState(false);
  const [heuristic, setHeuristic] = useState<HeuristicType>('manhattan');
  const speed = 50;
  const [stats, setStats] = useState({ visited: 0, pathLength: 0 });
  const runningRef = useRef(false);

  const handleMouseDown = useCallback((node: Node) => {
    if (isRunning) return;
    setIsDrawing(true);
    
    if (node.isStart || node.isEnd) return;
    
    const newMode = node.isWall ? 'erase' : 'wall';
    setDrawMode(newMode);
    setGrid(prev =>
      updateGridCell(prev, node.x, node.y, current => ({
        ...current,
        isWall: newMode === 'wall',
        state: 'unvisited',
      }))
    );
  }, [isRunning]);

  const handleMouseEnter = useCallback((node: Node) => {
    if (!isDrawing || isRunning) return;
    if (node.isStart || node.isEnd) return;
    
    setGrid(prev =>
      updateGridCell(prev, node.x, node.y, current => ({
        ...current,
        isWall: drawMode === 'wall',
        state: 'unvisited',
      }))
    );
  }, [isDrawing, isRunning, drawMode]);

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const resetGrid = useCallback(() => {
    if (isRunning) return;
    const newGrid = createInitialGrid();
    setGrid(newGrid);
    setStats({ visited: 0, pathLength: 0 });
  }, [isRunning]);

  const clearPath = useCallback(() => {
    if (isRunning) return;
    const newGrid = grid.map(row => row.map(node => ({
      ...node,
      state: 'unvisited' as const,
      g: Infinity,
      h: 0,
      f: Infinity,
      parent: null,
    })));
    setGrid(newGrid);
    setStats({ visited: 0, pathLength: 0 });
  }, [grid, isRunning]);

  const runVisualization = useCallback(async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    runningRef.current = true;
    
    const startNode = grid.flat().find(n => n.isStart)!;
    const endNode = grid.flat().find(n => n.isEnd)!;
    
    const generator = aStarGenerator(grid, startNode, endNode, heuristic);
    let visitedCount = 0;
    
    for (const step of generator) {
      if (!runningRef.current) break;
      
      setGrid(step.grid.map(row => row.slice()));
      
      if (step.finished) {
        visitedCount = step.closedSet.length;
      }
      
      setStats({
        visited: visitedCount,
        pathLength: step.path.length,
      });
      
      if (step.finished) break;
      await new Promise(resolve => setTimeout(resolve, speed));
    }
    
    setIsRunning(false);
    runningRef.current = false;
  }, [grid, heuristic, isRunning, speed]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-cyan-400">Pathfinding Visualizer</h1>
            <p className="text-slate-500 text-sm mt-1">Click & drag to draw walls</p>
          </div>
          
          <div className="flex items-center gap-3">
            <select
              value={heuristic}
              onChange={(e) => setHeuristic(e.target.value as HeuristicType)}
              className="bg-slate-800 text-slate-300 px-3 py-2 rounded-lg text-sm border border-slate-700"
            >
              <option value="manhattan">Manhattan</option>
              <option value="euclidean">Euclidean</option>
            </select>
            
            <button
              onClick={runVisualization}
              disabled={isRunning}
              className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isRunning ? 'Running...' : 'Visualize'}
            </button>
            
            <button
              onClick={clearPath}
              disabled={isRunning}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Clear
            </button>
            
            <button
              onClick={resetGrid}
              disabled={isRunning}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
        
        <div 
          className="relative rounded-lg overflow-hidden bg-slate-900 p-1"
          onMouseLeave={handleMouseUp}
          onMouseUp={handleMouseUp}
        >
          <Grid 
            grid={grid} 
            onMouseDown={handleMouseDown}
            onMouseEnter={handleMouseEnter}
          />
        </div>
        
        <div className="flex items-center justify-center gap-6 mt-4 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-emerald-500"></div>
            <span>Start</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-rose-500"></div>
            <span>End</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-slate-600"></div>
            <span>Wall</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-cyan-500/50"></div>
            <span>Visited ({stats.visited})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-amber-400"></div>
            <span>Path ({stats.pathLength})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
