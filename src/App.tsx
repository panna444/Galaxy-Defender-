import React, { useState } from 'react';
import { PlayerStats } from './types/game';
import { loadPlayerStats, addCoinsAndScore, completeLevel, savePlayerStats } from './utils/storage';
import { SpaceCanvas } from './components/SpaceCanvas';
import { HangarShop } from './components/HangarShop';
import { PlayStoreGuide } from './components/PlayStoreGuide';
import { GameOverModal } from './components/GameOverModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { VictoryModal } from './components/VictoryModal';
import { IntroSplashScreen } from './components/IntroSplashScreen';
import { MainMenu } from './components/MainMenu';
import { SettingsModal } from './components/SettingsModal';
import { AchievementsModal } from './components/AchievementsModal';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { soundFx } from './utils/sound';

type ViewMode = 'MENU' | 'GAME' | 'SHOP' | 'GUIDE';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [view, setView] = useState<ViewMode>('MENU');
  const [stats, setStats] = useState<PlayerStats>(() => loadPlayerStats());

  // Modals state
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);

  const [sessionCounter, setSessionCounter] = useState<number>(0);
  const [autoStartGame, setAutoStartGame] = useState<boolean>(false);

  // Victory modal state
  const [victoryData, setVictoryData] = useState<{
    show: boolean;
    level: number;
    score: number;
    coinsEarned: number;
    stars: number;
  }>({
    show: false,
    level: 1,
    score: 0,
    coinsEarned: 0,
    stars: 3
  });

  // GameOver state
  const [gameOverData, setGameOverData] = useState<{
    show: boolean;
    score: number;
    coinsEarned: number;
  }>({
    show: false,
    score: 0,
    coinsEarned: 0
  });

  const handleGameOver = (finalScore: number, coinsEarned: number) => {
    const updatedStats = addCoinsAndScore(coinsEarned, finalScore);
    setStats(updatedStats);
    setGameOverData({
      show: true,
      score: finalScore,
      coinsEarned: coinsEarned
    });
  };

  const handleLevelVictory = (level: number, score: number, coinsEarned: number, stars: number) => {
    const updatedStats = completeLevel(level, stars, coinsEarned, score);
    setStats(updatedStats);
    setVictoryData({
      show: true,
      level,
      score,
      coinsEarned,
      stars
    });
  };

  const handleSelectLevel = (levelNum: number, autoStart = true) => {
    const updated = { ...stats, currentLevel: levelNum };
    savePlayerStats(updated);
    setStats(updated);
    setShowLevelSelect(false);
    setAutoStartGame(autoStart);
    setSessionCounter((prev) => prev + 1);
    setView('GAME');
  };

  return (
    <div className="w-screen h-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden font-sans select-none">
      {/* 1. INTRO SPLASH SCREEN */}
      {showIntro && (
        <IntroSplashScreen
          onComplete={() => {
            soundFx.playClick();
            setShowIntro(false);
            setView('MENU');
          }}
        />
      )}

      {/* 2. MAIN VIEW AREA */}
      {!showIntro && (
        <div className="flex-1 relative overflow-hidden w-full h-full">
          {view === 'MENU' && (
            <MainMenu
              onPlay={() => {
                setAutoStartGame(true);
                setSessionCounter((prev) => prev + 1);
                setView('GAME');
              }}
              onOpenSettings={() => setShowSettings(true)}
              onOpenAchievements={() => setShowAchievements(true)}
              onOpenShop={() => setView('SHOP')}
              onOpenExitConfirm={() => setShowExitConfirm(true)}
            />
          )}

          {view === 'GAME' && (
            <SpaceCanvas
              key={`${stats.currentLevel}_${sessionCounter}`}
              stats={stats}
              currentLevel={stats.currentLevel}
              autoStart={autoStartGame}
              onGameOver={handleGameOver}
              onOpenShop={() => setView('SHOP')}
              onOpenGuide={() => setView('GUIDE')}
              onOpenLevelSelect={() => setShowLevelSelect(true)}
              onLevelVictory={handleLevelVictory}
              onReturnToMenu={() => setView('MENU')}
            />
          )}

          {view === 'SHOP' && (
            <HangarShop
              stats={stats}
              onUpdateStats={(newStats) => setStats(newStats)}
              onClose={() => setView('MENU')}
            />
          )}

          {view === 'GUIDE' && (
            <PlayStoreGuide onClose={() => setView('MENU')} />
          )}
        </div>
      )}

      {/* SETTINGS MODAL */}
      {showSettings && (
        <SettingsModal
          stats={stats}
          onUpdateStats={(newStats) => setStats(newStats)}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* ACHIEVEMENTS MODAL */}
      {showAchievements && (
        <AchievementsModal
          stats={stats}
          onUpdateStats={(newStats) => setStats(newStats)}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {/* EXIT CONFIRM MODAL */}
      {showExitConfirm && (
        <ExitConfirmModal
          onConfirmExit={() => {
            setShowExitConfirm(false);
            setView('MENU');
          }}
          onClose={() => setShowExitConfirm(false)}
        />
      )}

      {/* LEVEL SELECT MODAL */}
      {showLevelSelect && (
        <LevelSelectModal
          maxLevelUnlocked={stats.maxLevelUnlocked}
          levelStars={stats.levelStars}
          currentLevel={stats.currentLevel}
          onSelectLevel={(lvl) => handleSelectLevel(lvl, true)}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {/* VICTORY MODAL */}
      {victoryData.show && (
        <VictoryModal
          level={victoryData.level}
          score={victoryData.score}
          coinsEarned={victoryData.coinsEarned}
          stars={victoryData.stars}
          onNextLevel={() => {
            const nextLvl = Math.min(100, victoryData.level + 1);
            setVictoryData((prev) => ({ ...prev, show: false }));
            handleSelectLevel(nextLvl, true);
          }}
          onReplay={() => {
            setVictoryData((prev) => ({ ...prev, show: false }));
            setAutoStartGame(true);
            setSessionCounter((prev) => prev + 1);
            setView('GAME');
          }}
          onLevelSelect={() => {
            setVictoryData((prev) => ({ ...prev, show: false }));
            setShowLevelSelect(true);
          }}
        />
      )}

      {/* GAMEOVER MODAL */}
      {gameOverData.show && (
        <GameOverModal
          score={gameOverData.score}
          coinsEarned={gameOverData.coinsEarned}
          stats={stats}
          onRestart={() => {
            setGameOverData({ show: false, score: 0, coinsEarned: 0 });
            setAutoStartGame(true);
            setSessionCounter((prev) => prev + 1);
            setView('GAME');
          }}
          onOpenShop={() => {
            setGameOverData({ show: false, score: 0, coinsEarned: 0 });
            setView('SHOP');
          }}
          onOpenGuide={() => {
            setGameOverData({ show: false, score: 0, coinsEarned: 0 });
            setView('GUIDE');
          }}
        />
      )}
    </div>
  );
}
