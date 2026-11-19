import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateLevel(xp: number): number {
  return Math.floor(Math.max(0, xp) / 100) + 1;
}

export function xpRemainingForNextLevel(xp: number): number {
  const safeXp = Math.max(0, xp);
  const level = calculateLevel(safeXp);
  return level * 100 - safeXp;
}

export function levelProgressPercentage(xp: number): number {
  const safeXp = Math.max(0, xp);
  return safeXp % 100;
}

export function getIsoWeekKey(date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((temp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getIsoWeekNumber(date = new Date()): number {
  const key = getIsoWeekKey(date);
  return Number(key.split('-W')[1] ?? 1);
}

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCosmicRank(xp: number): {
  title: string;
  nextThreshold: number | null;
} {
  const safeXp = Math.max(0, xp);
  if (safeXp < 100) return { title: 'დამწყები მკვლევარი', nextThreshold: 100 };
  if (safeXp < 300) return { title: 'ორბიტული ნავიგატორი', nextThreshold: 300 };
  if (safeXp < 600) return { title: 'ასტროფიზიკოსი', nextThreshold: 600 };
  if (safeXp < 1000) return { title: 'კოსმოსური კაპიტანი', nextThreshold: 1000 };
  return { title: 'გალაქტიკის ლეგენდა', nextThreshold: null };
}

