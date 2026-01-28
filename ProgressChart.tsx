
import React from 'react';

interface ChartData {
  date: string;
  weight: number;
}

interface ProgressChartProps {
  data: ChartData[];
}

const ProgressChart: React.FC<ProgressChartProps> = ({ data }) => {
  if (data.length === 0) return null;

  const width = 400;
  const height = 200;
  const padding = 40;

  const weights = data.map(d => d.weight);
  const minWeight = Math.min(...weights) * 0.9; // Give some bottom space
  const maxWeight = Math.max(...weights) * 1.1; // Give some top space
  const weightRange = maxWeight - minWeight;

  const points = data.map((d, i) => {
    const x = padding + (i * (width - 2 * padding) / (data.length - 1 || 1));
    const y = height - padding - ((d.weight - minWeight) * (height - 2 * padding) / (weightRange || 1));
    return { x, y };
  });

  const pathD = points.length > 0 
    ? `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`
    : '';

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length-1].x},${height - padding} L ${points[0].x},${height - padding} Z`
    : '';

  return (
    <div className="w-full h-full relative group">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        {/* Grids */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        
        {/* Shadow Area */}
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4ff00" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#d4ff00" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#chartGradient)" />

        {/* Line */}
        <path d={pathD} fill="none" stroke="#d4ff00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-[0_0_8px_rgba(212,255,0,0.5)]" />

        {/* Data Points */}
        {points.map((p, i) => (
          <g key={i} className="cursor-pointer group/point">
            <circle cx={p.x} cy={p.y} r="4" fill="#d4ff00" />
            <circle cx={p.x} cy={p.y} r="10" fill="#d4ff00" fillOpacity="0" className="hover:fill-opacity-10 transition-all" />
            
            {/* Tooltip on hover */}
            <g className="opacity-0 group-hover/point:opacity-100 transition-opacity">
              <rect x={p.x - 20} y={p.y - 30} width="40" height="20" rx="4" fill="#1a1a1a" />
              <text x={p.x} y={p.y - 17} textAnchor="middle" fill="#d4ff00" fontSize="10" fontWeight="bold" className="font-mono">
                {data[i].weight}kg
              </text>
            </g>
          </g>
        ))}

        {/* Labels */}
        <text x={padding} y={height - padding + 15} fill="rgba(255,255,255,0.2)" fontSize="8" className="font-mono">INÍCIO</text>
        <text x={width - padding} y={height - padding + 15} textAnchor="end" fill="rgba(255,255,255,0.2)" fontSize="8" className="font-mono">HOJE</text>
      </svg>
    </div>
  );
};

export default ProgressChart;
