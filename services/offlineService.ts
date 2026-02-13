
import { Question, OfflineStorage } from '../types';

const STORAGE_KEY = 'naijaexam_offline_v1';

export const saveOfflineQuestions = (subjectId: string, questions: Question[]) => {
  const current = getOfflineStorage();
  current[subjectId] = questions;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
};

export const getOfflineStorage = (): OfflineStorage => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {};
};

export const clearOfflineData = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const hasOfflineContent = (subjectId: string): boolean => {
  const storage = getOfflineStorage();
  return !!(storage[subjectId] && storage[subjectId].length > 0);
};

export const getDownloadedSubjectIds = (): string[] => {
  return Object.keys(getOfflineStorage());
};
