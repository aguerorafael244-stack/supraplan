
import React from 'react';
import { SetType } from '../types';

interface SetBadgeProps {
  index: number;
  type: SetType;
  percentage: number;
  weight: number;
  reps: string;
}

const SetBadge: React.FC<SetBadgeProps> = ({ index, type, percentage, weight, reps }) => {
  const getColors = () => {
    switch (type) {
      case SetType.WARMUP: return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case SetType.RECOGNITION: return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case SetType.WORK: return 'bg-[#d4ff00] text-black font-bold border-[#d4ff00] shadow-[0_0_15px_rgba(212,255,0,0.3)]';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[11px] font-mono transition-all hover:scale-105 ${getColors()}`}>
      <span className="opacity-50">S{index}</span>
      <span className="font-bold">{percentage}%</span>
      <span className="bg-black/20 px-1.5 rounded font-black">{weight}kg</span>
      <span className="opacity-60 text-[9px] font-bold">{reps}R</span>
    </div>
  );
};

export default SetBadge;
