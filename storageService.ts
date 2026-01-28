
// Fix: Import STORAGE_PREFIX from the correct file (constants.tsx)
import { STORAGE_PREFIX } from '../constants';

export const storageService = {
  getUserData: <T,>(userEmail: string, key: string): T | null => {
    const data = localStorage.getItem(`${STORAGE_PREFIX}${userEmail}_${key}`);
    return data ? JSON.parse(data) : null;
  },

  setUserData: <T,>(userEmail: string, key: string, value: T): void => {
    localStorage.setItem(`${STORAGE_PREFIX}${userEmail}_${key}`, JSON.stringify(value));
  },

  getGlobalData: <T,>(key: string): T | null => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  },

  setGlobalData: <T,>(key: string, value: T): void => {
    localStorage.setItem(key, JSON.stringify(value));
  }
};