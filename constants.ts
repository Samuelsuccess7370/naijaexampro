
import { Subject, Achievement, UserStats } from './types';

export const SUBJECTS: Subject[] = [
  { id: 'eng', name: 'English Language', icon: 'fa-book', color: 'bg-blue-500' },
  { id: 'math', name: 'Mathematics', icon: 'fa-calculator', color: 'bg-green-500' },
  { id: 'phy', name: 'Physics', icon: 'fa-atom', color: 'bg-purple-500' },
  { id: 'chem', name: 'Chemistry', icon: 'fa-vial', color: 'bg-pink-500' },
  { id: 'bio', name: 'Biology', icon: 'fa-dna', color: 'bg-emerald-500' },
  { id: 'econ', name: 'Economics', icon: 'fa-chart-line', color: 'bg-yellow-600' },
  { id: 'gov', name: 'Government', icon: 'fa-landmark', color: 'bg-indigo-500' },
  { id: 'lit', name: 'Lit-in-English', icon: 'fa-feather', color: 'bg-rose-500' },
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'centurion',
    title: 'Centurion',
    description: '100 Questions answered correctly',
    icon: 'fa-award',
    color: 'bg-amber-500',
    requirement: (stats) => stats.totalCorrect >= 100
  },
  {
    id: 'gladiator',
    title: 'Gladiator',
    description: 'Win 10 CBT Battles',
    icon: 'fa-shield-halved',
    color: 'bg-rose-600',
    requirement: (stats) => stats.wins >= 10
  },
  {
    id: 'scholar',
    title: 'Scholar',
    description: 'Reach 20 correct answers in any subject',
    icon: 'fa-graduation-cap',
    color: 'bg-indigo-600',
    requirement: (stats) => Object.values(stats.subjectMastery).some(count => count >= 20)
  },
  {
    id: 'streak_king',
    title: 'Streak King',
    description: 'Maintain a 5-win streak',
    icon: 'fa-fire',
    color: 'bg-orange-500',
    requirement: (stats) => stats.streak >= 5
  },
  {
    id: 'early_bird',
    title: 'First Step',
    description: 'Complete your very first session',
    icon: 'fa-seedling',
    color: 'bg-emerald-500',
    requirement: (stats) => (stats.wins + stats.losses) >= 1 || stats.totalCorrect > 0
  }
];

// --- Monetization Config (AdMob) ---
// Actual IDs provided by user
export const AD_CONFIG = {
  enabled: true,
  appId: "ca-app-pub-5300188677796535~5442650824", 
  bannerId: "ca-app-pub-5300188677796535/5744342659",
  interstitialId: "ca-app-pub-5300188677796535/3968226556",
  rewardedId: "ca-app-pub-5300188677796535/6837932476",
  testDevices: ["EMULATOR"], 
};

export const JAMB_TIME_LIMIT = 120 * 60; // 2 hours in seconds
export const WAEC_TIME_LIMIT = 90 * 60;  // 1.5 hours in seconds
export const NECO_TIME_LIMIT = 120 * 60; // 2 hours in seconds
