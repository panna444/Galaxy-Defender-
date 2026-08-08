import React from 'react';
import { PlayerStats, ShipType } from '../types/game';
import { SHIPS_CONFIG, savePlayerStats } from '../utils/storage';
import { soundFx } from '../utils/sound';
import { Shield, Zap, Gauge, Heart, Check, Lock, Coins, ArrowLeft, Sparkles } from 'lucide-react';

interface HangarShopProps {
  stats: PlayerStats;
  onUpdateStats: (newStats: PlayerStats) => void;
  onClose: () => void;
}

export const HangarShop: React.FC<HangarShopProps> = ({ stats, onUpdateStats, onClose }) => {
  const handleSelectShip = (shipId: ShipType) => {
    soundFx.playClick();
    const config = SHIPS_CONFIG[shipId];
    if (stats.unlockedShips.includes(shipId)) {
      const updated = { ...stats, selectedShip: shipId };
      onUpdateStats(updated);
      savePlayerStats(updated);
    } else if (stats.coins >= config.price) {
      soundFx.playPowerUp();
      const updated: PlayerStats = {
        ...stats,
        coins: stats.coins - config.price,
        unlockedShips: [...stats.unlockedShips, shipId],
        selectedShip: shipId
      };
      onUpdateStats(updated);
      savePlayerStats(updated);
    }
  };

  const handleUpgrade = (type: 'HEALTH' | 'POWER' | 'SPEED') => {
    const cost = 150;
    if (stats.coins < cost) return;

    soundFx.playPowerUp();
    let updated = { ...stats, coins: stats.coins - cost };

    if (type === 'HEALTH' && stats.maxHealthUpgrade < 5) {
      updated.maxHealthUpgrade += 1;
    } else if (type === 'POWER' && stats.firePowerUpgrade < 5) {
      updated.firePowerUpgrade += 1;
    } else if (type === 'SPEED' && stats.speedUpgrade < 5) {
      updated.speedUpgrade += 1;
    }

    onUpdateStats(updated);
    savePlayerStats(updated);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO GAME</span>
          </button>

          <div className="flex items-center gap-2 bg-slate-900/90 px-4 py-2 rounded-xl border border-amber-500/30 text-amber-400 font-bold text-sm">
            <Coins className="w-4 h-4 text-amber-400" />
            <span>${stats.coins} COINS</span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase flex items-center justify-center gap-2">
            <Shield className="w-6 h-6 text-indigo-400" />
            SPACE HANGAR & TECH UPGRADES
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Unlock powerful space ships and upgrade weapon systems and engines.
          </p>
        </div>

        {/* Ship Selector Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.keys(SHIPS_CONFIG) as ShipType[]).map((shipKey) => {
            const ship = SHIPS_CONFIG[shipKey];
            const isUnlocked = stats.unlockedShips.includes(shipKey);
            const isSelected = stats.selectedShip === shipKey;

            return (
              <div
                key={shipKey}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-900/90 border-indigo-500 ring-2 ring-indigo-500/30'
                    : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10 shadow-sm"
                        style={{ backgroundColor: `${ship.color}25`, borderColor: ship.color }}
                      >
                        <Zap className="w-5 h-5" style={{ color: ship.color }} />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base">{ship.name}</h3>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {ship.weaponType === 'SINGLE' ? 'SINGLE LASER' : ship.weaponType === 'DOUBLE' ? 'DOUBLE LASER' : ship.weaponType === 'SPREAD' ? 'SPREAD SHOT' : ship.weaponType === 'LASER' ? 'MEGA LASER' : 'TRIPLE PLASMA'}
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2.5 py-1 rounded-full">
                        <Check className="w-3.5 h-3.5" />
                        ACTIVE
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{ship.description}</p>

                  {/* Ship Stats */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 font-mono">
                    <div>
                      <span className="text-slate-500 text-[10px] block">HEALTH</span>
                      <span className="font-bold text-rose-400">{ship.health}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">SPEED</span>
                      <span className="font-bold text-cyan-400">{ship.speed}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">FIRE RATE</span>
                      <span className="font-bold text-amber-400">{ship.fireRate}ms</span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="mt-4 pt-3 border-t border-slate-800/60">
                  {isUnlocked ? (
                    <button
                      onClick={() => handleSelectShip(shipKey)}
                      disabled={isSelected}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase transition-all ${
                        isSelected
                          ? 'bg-slate-800 text-slate-500 cursor-default'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md active:scale-95'
                      }`}
                    >
                      {isSelected ? 'CURRENTLY SELECTED' : 'SELECT SHIP'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSelectShip(shipKey)}
                      disabled={stats.coins < ship.price}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all ${
                        stats.coins >= ship.price
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md active:scale-95'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>UNLOCK (${ship.price} COINS)</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Core Ship Tech Upgrades */}
        <div className="bg-slate-900/60 rounded-2xl p-5 border border-slate-800 space-y-4">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            SYSTEM TECH UPGRADES (150 COINS / LEVEL)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Health Upgrade */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/80 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs mb-1">
                  <Heart className="w-4 h-4" />
                  <span>HULL REINFORCEMENT</span>
                </div>
                <p className="text-[11px] text-slate-400">+25 Max Health per level</p>
              </div>
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-2 flex-1 rounded-full ${
                        lvl <= stats.maxHealthUpgrade ? 'bg-rose-500' : 'bg-slate-800'
                      }`}
                    ></div>
                  ))}
                </div>
                <button
                  onClick={() => handleUpgrade('HEALTH')}
                  disabled={stats.coins < 150 || stats.maxHealthUpgrade >= 5}
                  className="w-full py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 font-bold text-xs disabled:opacity-50"
                >
                  {stats.maxHealthUpgrade >= 5 ? 'MAX LEVEL' : 'UPGRADE (150)'}
                </button>
              </div>
            </div>

            {/* Firepower Upgrade */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/80 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs mb-1">
                  <Zap className="w-4 h-4" />
                  <span>PLASMA CANNON OVERCLOCK</span>
                </div>
                <p className="text-[11px] text-slate-400">+15% Damage & Fire Speed</p>
              </div>
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-2 flex-1 rounded-full ${
                        lvl <= stats.firePowerUpgrade ? 'bg-amber-500' : 'bg-slate-800'
                      }`}
                    ></div>
                  ))}
                </div>
                <button
                  onClick={() => handleUpgrade('POWER')}
                  disabled={stats.coins < 150 || stats.firePowerUpgrade >= 5}
                  className="w-full py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/60 text-amber-300 font-bold text-xs disabled:opacity-50"
                >
                  {stats.firePowerUpgrade >= 5 ? 'MAX LEVEL' : 'UPGRADE (150)'}
                </button>
              </div>
            </div>

            {/* Speed Upgrade */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/80 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs mb-1">
                  <Gauge className="w-4 h-4" />
                  <span>THRUSTER BOOST</span>
                </div>
                <p className="text-[11px] text-slate-400">+1.0 Additional Speed</p>
              </div>
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-2 flex-1 rounded-full ${
                        lvl <= stats.speedUpgrade ? 'bg-cyan-500' : 'bg-slate-800'
                      }`}
                    ></div>
                  ))}
                </div>
                <button
                  onClick={() => handleUpgrade('SPEED')}
                  disabled={stats.coins < 150 || stats.speedUpgrade >= 5}
                  className="w-full py-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/60 text-cyan-300 font-bold text-xs disabled:opacity-50"
                >
                  {stats.speedUpgrade >= 5 ? 'MAX LEVEL' : 'UPGRADE (150)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
