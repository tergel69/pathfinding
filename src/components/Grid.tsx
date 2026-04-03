'use client';

import { Node } from '@/types';

interface GridProps {
  grid: Node[][];
  onMouseDown: (node: Node) => void;
  onMouseEnter: (node: Node) => void;
}

export default function Grid({ grid, onMouseDown, onMouseEnter }: GridProps) {
  return (
    <div 
      className="grid gap-px bg-slate-800"
      style={{ 
        gridTemplateColumns: `repeat(${grid[0].length}, 1fr)` 
      }}
    >
      {grid.map((row, y) => 
        row.map((node, x) => (
          <div
            key={`${x}-${y}`}
            className={getCellClass(node)}
            onMouseDown={() => onMouseDown(node)}
            onMouseEnter={() => onMouseEnter(node)}
          />
        ))
      )}
    </div>
  );
}

function getCellClass(node: Node): string {
  const base = 'w-full aspect-square transition-colors duration-75 ';
  
  if (node.isStart) return base + 'bg-emerald-500';
  if (node.isEnd) return base + 'bg-rose-500';
  if (node.isWall) return base + 'bg-slate-600 cursor-pointer';
  if (node.state === 'path') return base + 'bg-amber-400';
  if (node.state === 'closed') return base + 'bg-cyan-500/50';
  if (node.state === 'open') return base + 'bg-cyan-500/30';
  return base + 'bg-slate-900/80 cursor-pointer';
}
