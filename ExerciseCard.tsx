
import React, { useState } from 'react';
import { GripVertical, ChevronUp, ChevronDown, Flame, Search, Weight, Trash2, Target } from 'lucide-react';
import { Exercise, SetType, WorkoutType } from '../types';
import SetBadge from './SetBadge';

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  workoutType: WorkoutType;
  workoutTitle?: string;
  onUpdate?: (id: string, updates: Partial<Exercise>) => void;
  onDelete?: (id: string) => void;
  readOnly?: boolean;
}

interface CalculatedSet {
  type: SetType;
  percentage: number;
  reps: string;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ 
  exercise, 
  index, 
  workoutType, 
  workoutTitle = "",
  onUpdate, 
  onDelete, 
  readOnly = false 
}) => {
  const [isOpen, setIsOpen] = useState(true);

  const calculateSets = (): CalculatedSet[] => {
    const isPrimary = index === 0;
    const isLegs = workoutTitle.toUpperCase().includes('LEG') || 
                   workoutTitle.toUpperCase().includes('PERNA') || 
                   workoutTitle.toUpperCase().includes('LOWER') ||
                   exercise.name.toUpperCase().includes('AGACHAMENTO') ||
                   exercise.name.toUpperCase().includes('LEG PRESS');

    switch (workoutType) {
      case 'TRADICIONAL':
        if (isPrimary) {
          return [
            { type: SetType.WARMUP, percentage: 60, reps: '12-15' },
            { type: SetType.RECOGNITION, percentage: 70, reps: '10-12' },
            { type: SetType.WORK, percentage: 80, reps: '8-10' },
            { type: SetType.WORK, percentage: 80, reps: '8-10' },
          ];
        }
        return [
          { type: SetType.WORK, percentage: 78, reps: '10-12' },
          { type: SetType.WORK, percentage: 78, reps: '10-12' },
          { type: SetType.WORK, percentage: 78, reps: '10-12' },
        ];

      case 'LOW VOLUME':
        if (isPrimary) {
          return [
            { type: SetType.WARMUP, percentage: 50, reps: '12' },
            { type: SetType.RECOGNITION, percentage: 75, reps: '8' },
            { type: SetType.RECOGNITION, percentage: 90, reps: '4' },
            { type: SetType.WORK, percentage: 100, reps: '8-12' },
            { type: SetType.WORK, percentage: 100, reps: '8-12' },
          ];
        }
        return [
          { type: SetType.RECOGNITION, percentage: 87, reps: '6' },
          { type: SetType.WORK, percentage: 100, reps: '8-12' },
          { type: SetType.WORK, percentage: 100, reps: '8-12' },
        ];

      case 'UPPER/LOWER':
        if (isLegs) {
          if (isPrimary) {
            return [
              { type: SetType.WARMUP, percentage: 50, reps: '10' },
              { type: SetType.RECOGNITION, percentage: 70, reps: '6-8' },
              { type: SetType.RECOGNITION, percentage: 85, reps: '4-6' },
              { type: SetType.WORK, percentage: 100, reps: '3-6' },
            ];
          }
          return [
            { type: SetType.WORK, percentage: 85, reps: '6-8' },
            { type: SetType.WORK, percentage: 85, reps: '6-8' },
          ];
        } else {
          if (isPrimary) {
            return [
              { type: SetType.WARMUP, percentage: 55, reps: '12' },
              { type: SetType.RECOGNITION, percentage: 70, reps: '8-10' },
              { type: SetType.WORK, percentage: 85, reps: '6-8' },
              { type: SetType.WORK, percentage: 85, reps: '6-8' },
            ];
          }
          return [
            { type: SetType.WORK, percentage: 80, reps: '8-10' },
            { type: SetType.WORK, percentage: 80, reps: '8-10' },
            { type: SetType.WORK, percentage: 80, reps: '8-10' },
          ];
        }

      case 'PPL':
        if (isLegs) {
          if (isPrimary) {
            return [
              { type: SetType.WARMUP, percentage: 50, reps: '10' },
              { type: SetType.RECOGNITION, percentage: 70, reps: '6-8' },
              { type: SetType.WORK, percentage: 92, reps: '4-6' },
            ];
          }
          return [
            { type: SetType.WORK, percentage: 85, reps: '6-8' },
            { type: SetType.WORK, percentage: 85, reps: '6-8' },
          ];
        } else {
          if (isPrimary) {
            return [
              { type: SetType.WARMUP, percentage: 55, reps: '12' },
              { type: SetType.RECOGNITION, percentage: 70, reps: '8-10' },
              { type: SetType.WORK, percentage: 85, reps: '6-8' },
              { type: SetType.WORK, percentage: 85, reps: '6-8' },
            ];
          }
          return [
            { type: SetType.WORK, percentage: 80, reps: '8-10' },
            { type: SetType.WORK, percentage: 80, reps: '8-10' },
          ];
        }

      case 'POWERLIFTING':
        if (isPrimary) {
          return [
            { type: SetType.WARMUP, percentage: 50, reps: '5' },
            { type: SetType.WARMUP, percentage: 65, reps: '4' },
            { type: SetType.RECOGNITION, percentage: 75, reps: '3' },
            { type: SetType.RECOGNITION, percentage: 85, reps: '2' },
            { type: SetType.RECOGNITION, percentage: 90, reps: '1' },
            { type: SetType.WORK, percentage: 100, reps: '1' },
          ];
        }
        return [
          { type: SetType.WORK, percentage: 82, reps: '5-6' },
          { type: SetType.WORK, percentage: 82, reps: '5-6' },
        ];

      case 'FULL BODY':
        if (isPrimary) {
          return [
            { type: SetType.WARMUP, percentage: 55, reps: '10' },
            { type: SetType.RECOGNITION, percentage: 70, reps: '6-8' },
            { type: SetType.WORK, percentage: 85, reps: '5-8' },
          ];
        }
        return [
          { type: SetType.WORK, percentage: 78, reps: '8-10' },
          { type: SetType.WORK, percentage: 78, reps: '8-10' },
        ];

      default:
        return [];
    }
  };

  const calculatedSets = calculateSets();
  const hasMaxWeight = exercise.maxWeight > 0;

  return (
    <div className={`tech-card rounded-[1.5rem] overflow-hidden transition-all duration-300 mb-4 ${readOnly ? 'opacity-95' : 'hover:border-white/10'}`}>
      <div className="p-4 flex items-center justify-between gap-4 border-b border-white/[0.03] bg-white/[0.01]">
        <div className="flex items-center gap-4 flex-1">
          {!readOnly && <GripVertical className="text-white/10" size={18} />}
          <div className="flex-1">
            <span className="text-[8px] font-mono text-[#d4ff00]/40 tracking-[0.3em] uppercase font-black">
              {index === 0 ? 'ESTRUTURA PRIMÁRIA' : `MÓDULO AUXILIAR #${index + 1}`}
            </span>
            {readOnly ? (
              <h4 className="text-white font-tech uppercase text-lg tracking-tight">{exercise.name || 'EXERCÍCIO SEM NOME'}</h4>
            ) : (
              <input
                type="text"
                value={exercise.name}
                placeholder="NOME DO EXERCÍCIO..."
                onChange={(e) => onUpdate?.(exercise.id, { name: e.target.value.toUpperCase() })}
                className="bg-transparent text-white font-tech uppercase outline-none w-full text-lg tracking-tight placeholder:text-white/5"
              />
            )}
          </div>
        </div>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-white/20 hover:text-[#d4ff00] transition-colors">
          {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {isOpen && (
        <div className="p-5 space-y-5">
          <div className="max-w-[200px] mx-auto">
            <div className="bg-[#d4ff00]/[0.02] rounded-2xl flex flex-col items-center p-4 border border-[#d4ff00]/10">
              <label className="text-[8px] uppercase font-black text-[#d4ff00]/40 tracking-widest mb-2">CARGA MÁXIMA</label>
              <div className="flex items-baseline gap-1">
                {readOnly ? (
                  <span className="text-3xl text-[#d4ff00] font-tech font-black">{exercise.maxWeight || 0}</span>
                ) : (
                  <input
                    type="number"
                    value={exercise.maxWeight || ''}
                    onChange={(e) => onUpdate?.(exercise.id, { maxWeight: Number(e.target.value) })}
                    className="bg-transparent w-20 text-center font-tech outline-none text-3xl text-[#d4ff00] font-black placeholder:text-[#d4ff00]/5"
                  />
                )}
                <span className="text-[10px] text-[#d4ff00]/30 font-black uppercase">kg</span>
              </div>
            </div>
          </div>

          {!hasMaxWeight ? (
            <div className="py-8 border border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center opacity-30">
              <Weight size={18} className="mb-2" />
              <span className="text-[9px] font-mono uppercase tracking-widest">Aguardando Carga</span>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in duration-500">
              {calculatedSets.some(s => s.type === SetType.WARMUP) && (
                <div className="space-y-2">
                  <span className="text-[8px] font-black text-amber-500/60 uppercase tracking-widest flex items-center gap-1.5"><Flame size={10}/> Aquecimento</span>
                  <div className="flex flex-wrap gap-2">
                    {calculatedSets.filter(s => s.type === SetType.WARMUP).map((set, i) => (
                      <SetBadge key={i} index={i + 1} type={set.type} percentage={set.percentage} weight={Math.round((exercise.maxWeight * set.percentage) / 100)} reps={set.reps} />
                    ))}
                  </div>
                </div>
              )}
              {calculatedSets.some(s => s.type === SetType.RECOGNITION) && (
                <div className="space-y-2">
                  <span className="text-[8px] font-black text-blue-400/60 uppercase tracking-widest flex items-center gap-1.5"><Search size={10}/> Reconhecimento</span>
                  <div className="flex flex-wrap gap-2">
                    {calculatedSets.filter(s => s.type === SetType.RECOGNITION).map((set, i) => (
                      <SetBadge key={i} index={i + 1 + calculatedSets.filter(s => s.type === SetType.WARMUP).length} type={set.type} percentage={set.percentage} weight={Math.round((exercise.maxWeight * set.percentage) / 100)} reps={set.reps} />
                    ))}
                  </div>
                </div>
              )}
              {calculatedSets.some(s => s.type === SetType.WORK) && (
                <div className="space-y-2">
                  <span className="text-[8px] font-black text-[#d4ff00]/60 uppercase tracking-widest flex items-center gap-1.5"><Target size={10}/> Top Sets / Trabalho</span>
                  <div className="flex flex-wrap gap-2">
                    {calculatedSets.filter(s => s.type === SetType.WORK).map((set, i) => (
                      <SetBadge key={i} index={i + 1 + calculatedSets.filter(s => s.type !== SetType.WORK).length} type={set.type} percentage={set.percentage} weight={Math.round((exercise.maxWeight * set.percentage) / 100)} reps={set.reps} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {!readOnly && onDelete && (
            <button onClick={() => onDelete(exercise.id)} className="w-full pt-4 mt-2 border-t border-white/[0.03] text-[9px] text-red-500/30 hover:text-red-500 uppercase font-black tracking-widest transition-colors flex items-center justify-center gap-2">
              <Trash2 size={12} /> Remover Exercício
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ExerciseCard;
