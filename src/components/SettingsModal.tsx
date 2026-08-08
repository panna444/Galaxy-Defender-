import React, { useState } from 'react';
import { soundFx } from '../utils/sound';
import { Volume2, VolumeX, Shield, RefreshCw, X, Check, Smartphone, Monitor, Gamepad2, AlertTriangle } from 'lucide-react';
import { PlayerStats } from '../types/game';
import { resetPlayerStats } from '../utils/storage';

interface SettingsModalProps {
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ stats, onUpdateStats, onClose }) => {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(soundFx.isEnabled());
  const [musicEnabled, setMusicEnabled] = useState<boolean>(soundFx.isMusicEnabled());
  const [volume, setVolume] = useState<number>(Math.round(soundFx.getVolume() * 100));
  const [controlType, setControlType] = useState<'TOUCH' | 'JOYSTICK' | 'KEYBOARD'>(() => {
    return (localStorage.getItem('galaxy_control_type') as 'TOUCH' | 'JOYSTICK' | 'KEYBOARD') || 'TOUCH';
  });
  const [graphicsQuality, setGraphicsQuality] = useState<'HIGH' | 'MED' | 'LOW'>(() => {
    return (localStorage.getItem('galaxy_graphics_quality') as 'HIGH' | 'MED' | 'LOW') || 'HIGH';
  });
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  const toggleSound = () => {
    const next = soundFx.toggleSound();
    setSoundEnabled(next);
  };

  const toggleMusic = () => {
    const next = soundFx.toggleMusic();
    setMusicEnabled(next);
  };

  const handleVolume = (value: number) => {
    setVolume(value);
    soundFx.setVolume(value / 100);
  };

  const handleSelectControl = (type: 'TOUCH' | 'JOYSTICK' | 'KEYBOARD') => {
    soundFx.playClick();
    setControlType(type);
    localStorage.setItem('galaxy_control_type', type);
  };

  const handleSelectQuality = (qual: 'HIGH' | 'MED' | 'LOW') => {
    soundFx.playClick();
    setGraphicsQuality(qual);
    localStorage.setItem('galaxy_graphics_quality', qual);
  };

  const handleResetData = () => {
    soundFx.playExplosion(true);
    const freshStats = resetPlayerStats();
    onUpdateStats(freshStats);
    setShowResetConfirm(false);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none pb-[env(safe-area-inset-bottom,16px)] pt-[env(safe-area-inset-top,16px)]">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Glow corner */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Gamepad2 className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-tight">SETTINGS</h2>
              <p className="text-xs text-slate-400 font-mono">GAME PREFERENCES</p>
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

        {/* Options List */}
        <div className="space-y-4">
          {/* Sound & Audio */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>SOUND EFFECTS</span>
              </div>
              <p className="text-[11px] text-slate-400">Lasers, explosions, and UI audio</p>
            </div>
            <button
              onClick={toggleSound}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 ${
                soundEnabled
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{soundEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* Music */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-white">BACKGROUND MUSIC</div>
              <p className="text-[11px] text-slate-400">Music setting is saved on this device</p>
            </div>
            <button
              onClick={toggleMusic}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 ${musicEnabled ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}
            >
              {musicEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Master Volume */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-white">MASTER VOLUME</span>
              <span className="text-xs font-mono text-cyan-400">{volume}%</span>
            </div>
            <input
              type="range" min="0" max="100" value={volume}
              onChange={(e) => handleVolume(Number(e.target.value))}
              className="w-full accent-cyan-400"
              aria-label="Master volume"
            />
          </div>

          {/* Control Method */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80 space-y-2.5">
            <div>
              <div className="text-sm font-bold text-white">CONTROL STYLE</div>
              <p className="text-[11px] text-slate-400">Select how you pilot your starship</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleSelectControl('TOUCH')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border flex flex-col items-center gap-1 active:scale-95 ${
                  controlType === 'TOUCH'
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>DIRECT DRAG</span>
              </button>
              <button
                onClick={() => handleSelectControl('JOYSTICK')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border flex flex-col items-center gap-1 active:scale-95 ${
                  controlType === 'JOYSTICK'
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Gamepad2 className="w-4 h-4" />
                <span>JOYSTICK</span>
              </button>
              <button
                onClick={() => handleSelectControl('KEYBOARD')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border flex flex-col items-center gap-1 active:scale-95 ${
                  controlType === 'KEYBOARD'
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>KEYS / ARROWS</span>
              </button>
            </div>
          </div>

          {/* Graphics Quality */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80 space-y-2.5">
            <div>
              <div className="text-sm font-bold text-white">GRAPHICS & PARTICLES</div>
              <p className="text-[11px] text-slate-400">Target 60 FPS performance optimization</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['HIGH', 'MED', 'LOW'] as const).map((q) => (
                <button
                  key={q}
                  onClick={() => handleSelectQuality(q)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border active:scale-95 ${
                    graphicsQuality === q
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Reset Progress */}
          <div className="pt-2">
            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/40 border border-rose-800/50 text-rose-300 text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>RESET ALL GAME PROGRESS</span>
              </button>
            ) : (
              <div className="bg-rose-950/80 border border-rose-800/80 rounded-2xl p-4 space-y-3 text-center">
                <div className="flex items-center justify-center gap-2 text-rose-300 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>RESET ALL SAVED DATA?</span>
                </div>
                <p className="text-[11px] text-rose-200/80">
                  This will wipe all coins, ship unlocks, and mission level progress permanently.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={handleResetData}
                    className="py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl active:scale-95 shadow-md"
                  >
                    CONFIRM RESET
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl active:scale-95"
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <button
          onClick={() => {
            soundFx.playClick();
            onClose();
          }}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 active:scale-95 transition-all"
        >
          SAVE & CLOSE
        </button>
      </div>
    </div>
  );
};
