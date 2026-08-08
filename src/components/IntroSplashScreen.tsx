import React, { useEffect, useRef, useState } from 'react';
import splashImg from '../assets/images/Splash screen.png';
import { preloadAssets } from '../utils/assetPreloader';
import { soundFx } from '../utils/sound';
import { RefreshCw, Sparkles } from 'lucide-react';

interface IntroSplashScreenProps {
  onComplete: () => void;
}

export const IntroSplashScreen: React.FC<IntroSplashScreenProps> = ({ onComplete }) => {
  const [opacity, setOpacity] = useState<number>(0);
  const [isZooming, setIsZooming] = useState<boolean>(false);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);
  const [isPreloaded, setIsPreloaded] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Play startup sound on mount
  useEffect(() => {
    soundFx.playStartupWhoosh();
  }, []);

  // Particle and star dust overlay effect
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

    const starCount = 60;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: Math.random() * 0.4 + 0.2,
      radius: Math.random() * 1.8 + 0.5,
      color: ['#38bdf8', '#818cf8', '#fef08a', '#ffffff'][Math.floor(Math.random() * 4)],
      alpha: Math.random() * 0.7 + 0.2,
      pulseSpeed: Math.random() * 0.03 + 0.01,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      stars.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.alpha += Math.sin(Date.now() * s.pulseSpeed) * 0.01;

        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;
        if (s.y > height) s.y = 0;

        ctx.save();
        ctx.globalAlpha = Math.max(0.1, Math.min(0.9, s.alpha));
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 6;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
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

  // Asset preloading & splash timing lifecycle
  useEffect(() => {
    const fadeInTimer = setTimeout(() => {
      setOpacity(1);
      setIsZooming(true);
    }, 50);

    let isMounted = true;

    preloadAssets((progress) => {
      if (isMounted) setLoadProgress(progress);
    })
      .then(() => {
        if (!isMounted) return;
        setIsPreloaded(true);

        const fadeOutTimer = setTimeout(() => {
          setOpacity(0);
        }, 3500);

        const completeTimer = setTimeout(() => {
          onComplete();
        }, 3900);

        return () => {
          clearTimeout(fadeOutTimer);
          clearTimeout(completeTimer);
        };
      })
      .catch((err) => {
        console.error('Splash asset loading failed:', err);
        if (isMounted) setLoadFailed(true);
      });

    return () => {
      isMounted = false;
      clearTimeout(fadeInTimer);
    };
  }, [onComplete]);

  const handleRetry = () => {
    setLoadFailed(false);
    preloadAssets((progress) => setLoadProgress(progress))
      .then(() => {
        setIsPreloaded(true);
        onComplete();
      })
      .catch(() => setLoadFailed(true));
  };

  return (
    <div
      onClick={() => {
        if (isPreloaded) onComplete();
      }}
      className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center overflow-hidden select-none cursor-pointer"
      style={{
        opacity,
        transition: opacity === 1 ? 'opacity 800ms ease-in-out' : 'opacity 400ms ease-in-out',
      }}
    >
      {/* Widescreen background ambient blur image */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none opacity-30 filter blur-xl scale-110">
        <img
          src={splashImg}
          alt="Galaxy Defender Splash Background Blur"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Dynamic Star Dust Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />

      {/* Exact Pixel-Perfect Frame for Splash screen.png (841 x 1870) - same responsive technique as Home Screen */}
      <div className="relative z-10 h-full w-full max-h-[100dvh] aspect-[841/1870] max-w-full flex items-center justify-center mx-auto shadow-2xl overflow-hidden">
        {/* Full Unfiltered Clean Splash PNG Artwork with subtle camera zoom */}
        <div
          className="w-full h-full"
          style={{
            transform: isZooming ? 'scale(1.03)' : 'scale(1.0)',
            transition: 'transform 3800ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <img
            src={splashImg}
            alt="Galaxy Defender Splash Screen"
            referrerPolicy="no-referrer"
            className="w-full h-full object-fill pointer-events-none select-none drop-shadow-2xl"
          />
        </div>

        {/* Subtle Bottom Gradient for UI contrast */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent pointer-events-none z-15" />

        {/* Loading Progress Bar / Retry UI Overlay positioned inside frame bottom */}
        <div className="absolute bottom-6 left-0 right-0 z-20 px-6 flex flex-col items-center gap-2.5">
          {!loadFailed ? (
            <>
              <div className="w-full bg-slate-950/80 border border-cyan-500/40 h-2.5 rounded-full overflow-hidden shadow-[0_0_15px_rgba(6,182,212,0.4)] backdrop-blur-md">
                <div
                  className="bg-gradient-to-r from-cyan-400 via-indigo-500 to-rose-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${Math.round(loadProgress * 100)}%` }}
                />
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono tracking-widest text-cyan-300 font-bold uppercase animate-pulse">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>PRELOADING ASSETS ({Math.round(loadProgress * 100)}%)</span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 bg-slate-900/95 p-4 rounded-2xl border border-rose-500/60 shadow-2xl backdrop-blur-lg w-full">
              <span className="text-xs text-rose-400 font-bold tracking-wide">ASSET PRELOAD TIMED OUT</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRetry();
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 active:scale-95 transition-all shadow-lg w-full justify-center"
              >
                <RefreshCw className="w-3.5 h-3.5" /> RETRY PRELOAD
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onComplete();
                }}
                className="text-[11px] text-slate-400 hover:text-white underline mt-1"
              >
                CONTINUE TO GAME
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
