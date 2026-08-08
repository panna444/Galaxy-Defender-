import React from 'react';
import { Lock, Star, Play, X, Trophy, Sparkles, Shield } from 'lucide-react';

interface LevelSelectModalProps {
  maxLevelUnlocked: number;
  levelStars: Record<number, number>;
  currentLevel: number;
  onSelectLevel: (level: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  maxLevelUnlocked,
  levelStars,
  currentLevel,
  onSelectLevel,
  onClose
}) => {
  const TOTAL_LEVELS = 100;
  const levels = Array.from({ length: TOTAL_LEVELS }, (_, i) => i + 1);

  // Group levels into chapters/stages of 10 levels
  const CHAPTER_SIZE = 10;
  const totalChapters = Math.ceil(TOTAL_LEVELS / CHAPTER_SIZE);
  const [selectedChapter, setSelectedChapter] = React.useState<number>(
    Math.min(totalChapters, Math.ceil(currentLevel / CHAPTER_SIZE))
  );

  const startLevel = (selectedChapter - 1) * CHAPTER_SIZE + 1;
  const endLevel = Math.min(TOTAL_LEVELS, selectedChapter * CHAPTER_SIZE);
  const visibleLevels = levels.slice(startLevel - 1, endLevel);

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Trophy className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white uppercase tracking-tight flex items-center gap-2">
                MISSION LEVEL SELECT (1 - 100)
              </h2>
              <p className="text-xs text-slate-400">
                Choose an unlocked level and protect the galaxy!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chapter Tabs */}
        <div className="flex gap-2 p-3 bg-slate-950/60 overflow-x-auto border-b border-slate-800 scrollbar-none">
          {Array.from({ length: totalChapters }).map((_, idx) => {
            const chapNum = idx + 1;
            const chapStart = (chapNum - 1) * CHAPTER_SIZE + 1;
            const isUnlocked = chapStart <= maxLevelUnlocked;
            const isActive = selectedChapter === chapNum;

            return (
              <button
                key={chapNum}
                onClick={() => setSelectedChapter(chapNum)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-rose-600 text-white shadow-md'
                    : isUnlocked
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-950 text-slate-600 border border-slate-800'
                }`}
              >
                {!isUnlocked && <Lock className="w-3 h-3 text-slate-500" />}
                <span>STAGE {chapNum} ({chapStart}-{chapStart + CHAPTER_SIZE - 1})</span>
              </button>
            );
          })}
        </div>

        {/* Level Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          {visibleLevels.map((lvl) => {
            const isUnlocked = lvl <= maxLevelUnlocked;
            const stars = levelStars[lvl] || 0;
            const isCurrent = lvl === currentLevel;
            // Boss encounters are reserved for milestone levels and the final battle.
            const isBossLevel = [10, 20, 30, 40, 50, 60, 100].includes(lvl);

            return (
              <div
                key={lvl}
                onClick={() => {
                  if (isUnlocked) {
                    onSelectLevel(lvl);
                  }
                }}
                className={`relative p-3 rounded-2xl border flex flex-col items-center justify-between transition-all cursor-pointer group ${
                  isUnlocked
                    ? isCurrent
                      ? 'bg-gradient-to-b from-indigo-900/80 to-slate-900 border-indigo-400 shadow-lg shadow-indigo-500/20 scale-105'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-800 hover:border-slate-700 active:scale-95'
                    : 'bg-slate-950/60 border-slate-800/60 opacity-60 cursor-not-allowed'
                }`}
              >
                {/* Boss Badge */}
                {isBossLevel && (
                  <span className="absolute -top-2 px-2 py-0.5 rounded-full bg-rose-600 text-[9px] font-black uppercase text-white shadow">
                    BOSS
                  </span>
                )}

                {/* Level Number */}
                <div className="flex items-center justify-center my-1">
                  {isUnlocked ? (
                    <span className="text-xl font-black text-white group-hover:scale-110 transition-transform font-mono">
                      {lvl}
                    </span>
                  ) : (
                    <Lock className="w-5 h-5 text-slate-500 my-1" />
                  )}
                </div>

                {/* Level Title */}
                <span className="text-[10px] text-slate-400 font-medium">
                  {isBossLevel ? 'BOSS FIGHT' : 'MISSION'}
                </span>

                {/* Stars Rating */}
                <div className="flex items-center gap-0.5 mt-2">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3 h-3 ${
                        s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>

                {/* Play Button hover overlay */}
                {isUnlocked && (
                  <div className="mt-2 w-full py-1 rounded-lg bg-indigo-600/80 text-white text-[11px] font-bold flex items-center justify-center gap-1 opacity-90 group-hover:bg-indigo-500 transition-colors">
                    <Play className="w-3 h-3 fill-white" />
                    <span>PLAY</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>100 Exciting Mission Levels</span>
          </div>
          <span className="font-mono text-indigo-400 font-bold">
            UNLOCKED: {maxLevelUnlocked} / 100
          </span>
        </div>
      </div>
    </div>
  );
};
