import React from 'react';
import { PixelCursorArrow } from './PixelArt';

interface PauseMenuProps {
  soundOn: boolean;
  onResume: () => void;
  onRetry: () => void;
  onHome: () => void;
  onToggleSound: () => void;
}

export function PauseMenu({ soundOn, onResume, onRetry, onHome, onToggleSound }: PauseMenuProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center px-5 bg-dark-brown-outline/60 select-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="pixel-stone-tablet relative w-full max-w-[300px] bg-stone-fill border-4 border-dark-brown-outline p-6 flex flex-col items-center gap-4">
        {/* Pixel Stone Crack & Corner Rivet Details */}
        <svg width="24" height="16" viewBox="0 0 12 8" shapeRendering="crispEdges" aria-hidden="true" className="absolute top-2 left-2 pointer-events-none">
          <rect x="1" y="1" width="2" height="2" fill="#5D6872" />
          <rect x="5" y="0" width="1" height="3" fill="#3B1E0E" />
          <rect x="6" y="3" width="2" height="1" fill="#3B1E0E" />
          <rect x="7" y="4" width="1" height="2" fill="#CBD3DA" />
        </svg>
        <svg width="16" height="16" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true" className="absolute top-2 right-2 pointer-events-none">
          <rect x="4" y="1" width="2" height="2" fill="#5D6872" />
        </svg>

        {/* Title Plaque: PAUSED */}
        <header className="pixel-panel-cream tilt-left-1 bg-cream-fill border-4 border-dark-brown-outline px-6 py-2 mt-1">
          <h1 id="pause-title" className="font-headline text-[20px] text-dark-brown-outline uppercase">
            PAUSED
          </h1>
        </header>

        {/* Stacked Wooden-Sign Buttons */}
        <nav className="w-full flex flex-col gap-2.5" aria-label="Pause actions">
          <button
            type="button"
            onClick={onResume}
            className="pixel-sign-start tilt-right-1 w-full bg-cream-fill text-dark-brown-outline border-4 border-dark-brown-outline px-4 py-3 flex items-center justify-center gap-2 font-headline text-[15px] uppercase cursor-pointer"
          >
            <PixelCursorArrow size={14} />
            <span>RESUME</span>
          </button>

          <button
            type="button"
            onClick={onRetry}
            className="pixel-sign-wood tilt-left-2 w-full bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-4 py-2.5 flex items-center justify-center font-label text-[15px] font-bold uppercase cursor-pointer"
          >
            RETRY
          </button>

          <button
            type="button"
            onClick={onHome}
            className="pixel-sign-wood tilt-right-1 w-full bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-4 py-2.5 flex items-center justify-center font-label text-[15px] font-bold uppercase cursor-pointer"
          >
            HOME
          </button>
        </nav>

        {/* Pixel Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          className="pixel-panel-cream w-full bg-cream-fill text-dark-brown-outline border-4 border-dark-brown-outline px-4 py-1.5 flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="1" y="4" width="2" height="4" fill="#3B1E0E" />
              <rect x="3" y="3" width="2" height="6" fill="#3B1E0E" />
              <rect x="5" y="1" width="2" height="10" fill="#3B1E0E" />
              <rect x="8" y="4" width="1" height="4" fill="#D95B16" />
              <rect x="10" y="2" width="1" height="8" fill="#D95B16" />
            </svg>
            <span className="font-label text-[13px] font-bold uppercase">SOUND</span>
          </span>
          <span
            className={`font-label text-[13px] font-bold text-dark-brown-outline border-2 border-dark-brown-outline px-2 py-0.5 leading-none uppercase ${
              soundOn ? 'bg-light-secondary-container' : 'bg-stone-highlight'
            }`}
          >
            {soundOn ? 'ON' : 'OFF'}
          </span>
        </button>
      </div>
    </div>
  );
}
