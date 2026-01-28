export enum SetType {
  WARMUP = 'Aquecimento',
  RECOGNITION = 'Reconhecimento',
  WORK = 'Trabalho'
}

export type WorkoutType = 'TRADICIONAL' | 'LOW VOLUME' | 'PPL' | 'FULL BODY' | 'UPPER/LOWER' | 'POWERLIFTING';

export interface Exercise {
  id: string;
  name: string;
  maxWeight: number;
  totalSets: number;
  targetReps: number;
}

export interface WorkoutSession {
  id: string;
  title: string;
  date: string;
  type: WorkoutType;
  exercises: Exercise[];
}

export interface User {
  email: string;
  password?: string;
}

// Fix: Added missing AICoachResponse interface to satisfy imports in geminiService.ts
export interface AICoachResponse {
  tips: string[];
  encouragement: string;
}