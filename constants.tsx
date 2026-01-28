
import React from 'react';
import { Dumbbell, ZapOff, Layers, Users, Swords, TrendingUp } from 'lucide-react';
import { WorkoutType } from './types';

export const STORAGE_KEY_USERS = 'supra_plan_registered_users';
export const STORAGE_PREFIX = 'supra_user_data_';

export interface WorkoutOption {
  type: WorkoutType;
  label: string;
  icon: React.ReactNode;
  desc: string;
}

export const WORKOUT_OPTIONS: WorkoutOption[] = [
  { type: 'TRADICIONAL', label: 'Tradicional', icon: <Dumbbell size={24} />, desc: 'Hipertrofia Clássica' },
  { type: 'LOW VOLUME', label: 'Low Volume', icon: <ZapOff size={24} />, desc: 'Alta Intensidade / HIT' },
  { type: 'PPL', label: 'PPL', icon: <Layers size={24} />, desc: 'Push, Pull, Legs' },
  { type: 'FULL BODY', label: 'Full Body', icon: <Users size={24} />, desc: 'Corpo Todo' },
  { type: 'UPPER/LOWER', label: 'Upper/Lower', icon: <Swords size={24} />, desc: 'Divisão Superior/Inferior' },
  { type: 'POWERLIFTING', label: 'Powerlifting', icon: <TrendingUp size={24} />, desc: 'Foco em Carga Máxima' },
];
