import React, { useEffect, useRef } from 'react';
import { soundFx } from '../utils/sound';
import homeImg from '../assets/images/Home page.png';

interface MainMenuProps {
  onPlay: () => void;
  onOpenSettings: () => void;
  onOpenAchievements: () => void;
  onOpenShop: () => void;
  onOpenExitConfirm: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onPlay,
  onOpenSettings,
  onOpenAchievements,
  onOpenShop,
  onOpenExitConfirm,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Starfield particle effect canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const starCount = 50;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.6 + 0.4,
      speed: Math.random() * 0.6 + 0.2,
      color: ['#ffffff', '#818cf8', '#fef08a', '#38bdf8', '#e879f9'][Math.floor(Math.random() * 5)],
      pulse: Math.random() * Math.PI,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      stars.forEach((s) => {
        s.y += s.speed;
        s.pulse += 0.02;
        if (s.y > height) {
          s.y = 0;
          s.x = Math.random() * width;
        }

        const currentSize = s.size + Math.sin(s.pulse) * 0.3;
        ctx.save();
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.4, currentSize), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Tactile haptic feedback helper
  const triggerHaptic = (ms = 25) => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore if unsupported
      }
    }
  };

  const handleAction = (type: 'PLAY' | 'SETTINGS' | 'ACHIEVEMENTS' | 'SHOP' | 'EXIT') => {
    soundFx.playClick();
    if (type === 'PLAY') {
      triggerHaptic(35);
      onPlay();
    } else if (type === 'SETTINGS') {
      triggerHaptic(20);
      onOpenSettings();
    } else if (type === 'ACHIEVEMENTS') {
      triggerHaptic(20);
      onOpenAchievements();
    } else if (type === 'SHOP') {
      triggerHaptic(20);
      onOpenShop();
    } else if (type === 'EXIT') {
      triggerHaptic(25);
      onOpenExitConfirm();
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 flex items-center justify-center overflow-hidden select-none">
      {/* Ambient background blur image for widescreen desktops */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none opacity-30 filter blur-xl scale-110">
        <img
          src={homeImg}
          alt="Galaxy Defender Home Background"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Dynamic Starfield Overlay */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />

      {/* Main Pixel-Perfect Frame for Home page.png (853 x 1844) */}
      <div className="relative z-10 h-full w-full max-h-[100dvh] aspect-[853/1844] max-w-full flex items-center justify-center mx-auto shadow-2xl overflow-hidden">
        {/* Full Unfiltered Clean Homepage PNG Artwork */}
        <img
          src={homeImg}
          alt="Galaxy Defender Home Page"
          referrerPolicy="no-referrer"
          className="w-full h-full object-fill pointer-events-none select-none drop-shadow-2xl"
        />

        {/* Hotspot Clickable Overlay with 100% precision for PLAY, SETTINGS, ACHIEVEMENTS, SHOP, EXIT */}
        <div className="absolute inset-0 w-full h-full pointer-events-auto z-20">
          {/* 1. PLAY BUTTON */}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleAction('PLAY');
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleAction('PLAY');
            }}
            style={{ top: '64.8%', left: '17%', width: '66%', height: '5.6%' }}
            className="absolute rounded-[28px] cursor-pointer focus:outline-none transition-all active:scale-95 border-2 border-amber-400/0 hover:border-amber-400/80 hover:bg-amber-400/20 active:bg-amber-400/40 hover:shadow-[0_0_25px_rgba(251,191,36,0.7)]"
            title="PLAY"
            aria-label="PLAY"
          />

          {/* 2. SETTINGS BUTTON */}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleAction('SETTINGS');
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleAction('SETTINGS');
            }}
            style={{ top: '70.4%', left: '17%', width: '66%', height: '5.6%' }}
            className="absolute rounded-[28px] cursor-pointer focus:outline-none transition-all active:scale-95 border-2 border-blue-400/0 hover:border-blue-400/80 hover:bg-blue-400/20 active:bg-blue-400/40 hover:shadow-[0_0_25px_rgba(59,130,246,0.7)]"
            title="SETTINGS"
            aria-label="SETTINGS"
          />

          {/* 3. ACHIEVEMENTS BUTTON */}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleAction('ACHIEVEMENTS');
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleAction('ACHIEVEMENTS');
            }}
            style={{ top: '76.0%', left: '17%', width: '66%', height: '5.6%' }}
            className="absolute rounded-[28px] cursor-pointer focus:outline-none transition-all active:scale-95 border-2 border-purple-400/0 hover:border-purple-400/80 hover:bg-purple-400/20 active:bg-purple-400/40 hover:shadow-[0_0_25px_rgba(168,85,247,0.7)]"
            title="ACHIEVEMENTS"
            aria-label="ACHIEVEMENTS"
          />

          {/* 4. SHOP BUTTON */}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleAction('SHOP');
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleAction('SHOP');
            }}
            style={{ top: '81.6%', left: '17%', width: '66%', height: '5.6%' }}
            className="absolute rounded-[28px] cursor-pointer focus:outline-none transition-all active:scale-95 border-2 border-pink-400/0 hover:border-pink-400/80 hover:bg-pink-400/20 active:bg-pink-400/40 hover:shadow-[0_0_25px_rgba(236,72,153,0.7)]"
            title="SHOP"
            aria-label="SHOP"
          />

          {/* 5. EXIT BUTTON */}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleAction('EXIT');
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              handleAction('EXIT');
            }}
            style={{ top: '87.2%', left: '17%', width: '66%', height: '5.6%' }}
            className="absolute rounded-[28px] cursor-pointer focus:outline-none transition-all active:scale-95 border-2 border-cyan-400/0 hover:border-cyan-400/80 hover:bg-cyan-400/20 active:bg-cyan-400/40 hover:shadow-[0_0_25px_rgba(6,182,212,0.7)]"
            title="EXIT"
            aria-label="EXIT"
          />
        </div>
      </div>
    </div>
  );
};
