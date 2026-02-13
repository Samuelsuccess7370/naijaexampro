
import { UserStats, BattleOpponent, LeaderboardEntry } from '../types';
import { ACHIEVEMENTS } from '../constants';

const STATS_KEY = 'naijaexam_user_stats_v1';

const INITIAL_STATS: UserStats = {
  coins: 100,
  wins: 0,
  losses: 0,
  streak: 0,
  totalCorrect: 0,
  subjectMastery: {},
  achievements: []
};

export const getUserStats = (): UserStats => {
  const data = localStorage.getItem(STATS_KEY);
  if (!data) return INITIAL_STATS;
  const parsed = JSON.parse(data);
  // Migration for older versions
  return {
    ...INITIAL_STATS,
    ...parsed
  };
};

export const updateUserStats = (update: Partial<UserStats>) => {
  const current = getUserStats();
  const next = { ...current, ...update };
  localStorage.setItem(STATS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event('stats-update'));
  return next;
};

export const addCoins = (amount: number) => {
  const current = getUserStats();
  return updateUserStats({ coins: current.coins + amount });
};

export const deductCoins = (amount: number): boolean => {
  const current = getUserStats();
  if (current.coins < amount) return false;
  updateUserStats({ coins: current.coins - amount });
  return true;
};

export const checkAchievements = () => {
  const current = getUserStats();
  const newlyEarned: string[] = [];
  
  ACHIEVEMENTS.forEach(badge => {
    if (!current.achievements.includes(badge.id) && badge.requirement(current)) {
      newlyEarned.push(badge.id);
    }
  });

  if (newlyEarned.length > 0) {
    updateUserStats({ 
      achievements: [...current.achievements, ...newlyEarned],
      coins: current.coins + (newlyEarned.length * 25) // Reward for earning badge
    });
    return newlyEarned;
  }
  return [];
};

const OPPONENT_NAMES = ["Chidi from Unilag", "Amina from ABU", "Tunde from OAU", "Blessing from UNN", "Emeka from FUTO", "Zainab from BUK", "Seyi from UI"];
const SCHOOLS = ["University of Lagos", "Ahmadu Bello University", "Obafemi Awolowo University", "University of Nigeria", "Federal University of Tech", "Bayero University", "University of Ibadan"];

export const generateOpponent = (): BattleOpponent => {
  const name = OPPONENT_NAMES[Math.floor(Math.random() * OPPONENT_NAMES.length)];
  const school = SCHOOLS[Math.floor(Math.random() * SCHOOLS.length)];
  return {
    name,
    school,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    difficulty: 0.6 + Math.random() * 0.3,
    scoreProgression: []
  };
};

export const getLeaderboardData = (): LeaderboardEntry[] => {
  return [
    { name: "Sola Pro", school: "Unilag", wins: 142, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sola" },
    { name: "Queen A.", school: "ABU", wins: 128, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Queen" },
    { name: "Kelechi", school: "UNN", wins: 95, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kele" },
    { name: "ExamMaster", school: "OAU", wins: 88, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Master" },
    { name: "NaijaGeek", school: "FUTO", wins: 76, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Geek" },
  ];
};
