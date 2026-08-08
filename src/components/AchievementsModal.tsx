import React from 'react';
import { PlayerStats } from '../types/game';
import { soundFx } from '../utils/sound';
import { Award, Trophy, Star, X, CheckCircle2, Shield, Coins, Sparkles } from 'lucide-react';
import { savePlayerStats } from '../utils/storage';

interface AchievementsModalProps {
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onClose: () => void;
}

interface AchievementItem {
  id: string;
  title: string;
  desc: string;
  reward: number; // coins
  icon: string;
  isUnlocked: (stats: PlayerStats) => boolean;
  getProgress: (stats: PlayerStats) => { current: number; max: number };
}

const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'lvl1',
    title: 'ROOKIE PILOT',
    desc: 'Complete Level 1 Mission',
    reward: 100,
    icon: '🚀',
    isUnlocked: (s) => s.maxLevelUnlocked > 1,
    getProgress: (s) => ({ current: Math.min(1, s.maxLevelUnlocked - 1), max: 1 })
  },
  {
    id: 'lvl10',
    title: 'SPACE VETERAN',
    desc: 'Reach Mission Level 10',
    reward: 500,
    icon: '🎖️',
    isUnlocked: (s) => s.maxLevelUnlocked >= 10,
    getProgress: (s) => ({ current: Math.min(10, s.maxLevelUnlocked), max: 10 })
  },
  {
    id: 'lvl100',
    title: 'GALAXY COMMANDER',
    desc: 'Beat all 100 Levels',
    reward: 5000,
    icon: '👑',
    isUnlocked: (s) => s.maxLevelUnlocked >= 100,
    getProgress: (s) => ({ current: Math.min(100, s.maxLevelUnlocked), max: 100 })
  },
  {
    id: 'lvl25',
    title: 'DEEP SPACE PILOT',
    desc: 'Reach Mission Level 25',
    reward: 800,
    icon: '🌌',
    isUnlocked: (s) => s.maxLevelUnlocked >= 25,
    getProgress: (s) => ({ current: Math.min(25, s.maxLevelUnlocked), max: 25 })
  },
  {
    id: 'lvl50',
    title: 'STAR COMMANDER',
    desc: 'Reach Mission Level 50',
    reward: 1500,
    icon: '🛰️',
    isUnlocked: (s) => s.maxLevelUnlocked >= 50,
    getProgress: (s) => ({ current: Math.min(50, s.maxLevelUnlocked), max: 50 })
  },
  {
    id: 'lvl75',
    title: 'GALAXY GUARDIAN',
    desc: 'Reach Mission Level 75',
    reward: 2500,
    icon: '🛡️',
    isUnlocked: (s) => s.maxLevelUnlocked >= 75,
    getProgress: (s) => ({ current: Math.min(75, s.maxLevelUnlocked), max: 75 })
  },
  {
    id: 'stars100',
    title: 'STAR COLLECTOR',
    desc: 'Collect 100 mission stars',
    reward: 2000,
    icon: '⭐',
    isUnlocked: (s) => (s.totalStars || 0) >= 100,
    getProgress: (s) => ({ current: Math.min(100, s.totalStars || 0), max: 100 })
  },
  {
    id: 'coins500',
    title: 'COIN HOARDER',
    desc: 'Accumulate $500 total coins',
    reward: 200,
    icon: '💰',
    isUnlocked: (s) => s.coins >= 500,
    getProgress: (s) => ({ current: Math.min(500, s.coins), max: 500 })
  },
  {
    id: 'ships3',
    title: 'FLEET COLLECTOR',
    desc: 'Unlock 3 distinct starships',
    reward: 1000,
    icon: '🛸',
    isUnlocked: (s) => s.unlockedShips.length >= 3,
    getProgress: (s) => ({ current: Math.min(3, s.unlockedShips.length), max: 3 })
  },
  {
    id: 'score1000',
    title: 'HIGH SCORER',
    desc: 'Achieve a score over 1,000 points',
    reward: 350,
    icon: '⭐',
    isUnlocked: (s) => s.highScore >= 1000,
    getProgress: (s) => ({ current: Math.min(1000, s.highScore), max: 1000 })
  }
];

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ stats, onUpdateStats, onClose }) => {
  // Claim reward state stored in localStorage
  const [claimed, setClaimed] = React.useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('galaxy_claimed_achievements');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleClaim = (ach: AchievementItem) => {
    soundFx.playPowerUp();
    const updatedClaimed = [...claimed, ach.id];
    setClaimed(updatedClaimed);
    localStorage.setItem('galaxy_claimed_achievements', JSON.stringify(updatedClaimed));

    const updatedStats = {
      ...stats,
      coins: stats.coins + ach.reward
    };
    onUpdateStats(updatedStats);
    savePlayerStats(updatedStats);
  };

  const unlockedCount = ACHIEVEMENTS.filter((a) => a.isUnlocked(stats)).length;

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none pb-[env(safe-area-inset-bottom,16px)] pt-[env(safe-area-inset-top,16px)]">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg p-5 sm:p-6 shadow-2xl space-y-5 flex flex-col max-h-[85vh] relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Trophy className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-tight">ACHIEVEMENTS</h2>
              <p className="text-xs text-amber-400 font-mono font-bold">
                UNLOCKED: {unlockedCount} / {ACHIEVEMENTS.length}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="space-y-3 overflow-y-auto pr-1 flex-1">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = ach.isUnlocked(stats);
            const isClaimed = claimed.includes(ach.id);
            const prog = ach.getProgress(stats);
            const pct = Math.round((prog.current / prog.max) * 100);

            return (
              <div
                key={ach.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center gap-3.5 ${
                  unlocked
                    ? 'bg-slate-950 border-indigo-500/40 shadow-md shadow-indigo-950/30'
                    : 'bg-slate-950/60 border-slate-800/80 opacity-70'
                }`}
              >
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                  {ach.icon}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white truncate">{ach.title}</h3>
                    {unlocked && (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                        DONE
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{ach.desc}</p>

                  {/* Progress Bar */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-amber-400 h-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 font-bold shrink-0">
                      {prog.current}/{prog.max}
                    </span>
                  </div>
                </div>

                {/* Reward Action */}
                <div className="shrink-0">
                  {unlocked ? (
                    !isClaimed ? (
                      <button
                        onClick={() => handleClaim(ach)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/30 active:scale-95 transition-all flex items-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                        <span>CLAIM +${ach.reward}</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold font-mono px-2 py-1 bg-emerald-950/60 rounded-xl border border-emerald-800/60">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>CLAIMED</span>
                      </div>
                    )
                  ) : (
                    <div className="text-[11px] font-mono text-amber-400/80 font-bold flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800">
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>+${ach.reward}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <button
          onClick={() => {
            soundFx.playClick();
            onClose();
          }}
          className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 shrink-0 active:scale-95 transition-all"
        >
          CLOSE ACHIEVEMENTS
        </button>
      </div>
    </div>
  );
};
