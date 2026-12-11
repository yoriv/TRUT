import React, { useEffect, useState } from 'react';
import type { RunEndSummary } from '../game/engine';
import {
  KnockedDownCourierSvg,
  PixelCoinSvg,
  PixelCursorArrow,
  StitchSkyBackdrop,
  TornOopsBanner,
} from './PixelArt';

interface GameOverScreenProps {
  summary: RunEndSummary;
  isNewBest: boolean;
  canContinueAd: boolean;
  doubledCoins: boolean;
  adBusy: boolean;
  onRetry: () => void;
  onContinueAd: () => void;
  onDoubleCoinsAd: () => void;
  onHome: () => void;
  onSaveInitials: (initials: string) => void;
}

export function GameOverScreen({
  summary,
  isNewBest,
  canContinueAd,
  doubledCoins,
  adBusy,
  onRetry,
  onContinueAd,
  onDoubleCoinsAd,
  onHome,
  onSaveInitials,
}: GameOverScreenProps) {
  const targetCoins = doubledCoins ? summary.coinsEarned * 2 : summary.coinsEarned;
  const [displayCoins, setDisplayCoins] = useState(0);
  const [initials, setInitials] = useState('YOU');
  const [initialsSaved, setInitialsSaved] = useState(false);

  useEffect(() => {
    setDisplayCoins(0);
    if (targetCoins === 0) return;
    let cur = 0;
    const step = Math.max(1, Math.ceil(targetCoins / 20));
    const id = window.setInterval(() => {
      cur = Math.min(targetCoins, cur + step);
      setDisplayCoins(cur);
      if (cur >= targetCoins) window.clearInterval(id);
    }, 30);
    return () => window.clearInterval(id);
  }, [targetCoins]);

  const formattedDist = summary.distance.toLocaleString('en-US');

  return (
    <div className="relative h-full w-full flex flex-col justify-between px-4 py-4 select-none overflow-y-auto">
      <StitchSkyBackdrop />

      {/* Top: Torn OOPS! Banner */}
      <header className="relative z-10 flex flex-col items-center pt-1">
        <TornOopsBanner />
      </header>

      {/* Middle: Knocked-Down Hero + Distance Panel */}
      <section className="relative z-10 flex flex-col items-center gap-2 my-1" aria-label="Run results">
        <KnockedDownCourierSvg />

        <div
          className="relative w-full max-w-[300px] pt-2 cursor-pointer"
          onClick={() => setDisplayCoins(targetCoins)}
          title="Tap to finish count-up"
        >
          {isNewBest && (
            <div className="relative z-20 flex justify-center -mb-3">
              <div className="pixel-ribbon-gold tilt-right-1 bg-gold-coin border-4 border-dark-brown-outline px-3 py-1 flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
                  <rect x="3" y="0" width="2" height="8" fill="#3B1E0E" />
                  <rect x="0" y="3" width="8" height="2" fill="#3B1E0E" />
                  <rect x="3" y="1" width="2" height="6" fill="#FFFDF5" />
                  <rect x="1" y="3" width="6" height="2" fill="#FFFDF5" />
                </svg>
                <span className="font-label text-[12px] font-bold text-dark-brown-outline uppercase">
                  NEW BEST!
                </span>
              </div>
            </div>
          )}

          <article className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline px-5 pt-5 pb-3 flex flex-col items-center gap-1">
            <span className="font-label text-[12px] font-bold text-light-primary uppercase">
              DISTANCE REACHED
            </span>
            <span className="font-display text-[26px] leading-[34px] text-dark-brown-outline tabular-nums">
              {formattedDist}M
            </span>
            <div className="flex items-center gap-1.5 pt-1.5 border-t-2 border-bevel-shadow w-full justify-center">
              <PixelCoinSvg size={16} />
              <span className="font-label text-[13px] font-bold text-dark-brown-outline tabular-nums">
                +{displayCoins} COINS
              </span>
              {summary.gemsEarned > 0 && (
                <span className="font-label text-[12px] font-bold text-light-secondary ml-1">
                  +{summary.gemsEarned} GEM
                </span>
              )}
            </div>

            {isNewBest && !initialsSaved && (
              <div
                className="flex items-center gap-1.5 mt-1 pt-1.5 border-t-2 border-bevel-shadow w-full justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="font-label text-[11px] font-bold text-dark-brown-outline">INITIALS:</span>
                <input
                  type="text"
                  maxLength={3}
                  value={initials}
                  onChange={(e) => setInitials(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  aria-label="3-letter initials"
                  className="w-12 bg-bevel-light border-2 border-dark-brown-outline text-center font-label text-[12px] font-bold text-dark-brown-outline uppercase px-1 py-0.5"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSaveInitials(initials);
                    setInitialsSaved(true);
                  }}
                  className="bg-gold-coin border-2 border-dark-brown-outline px-2 py-0.5 font-label text-[10px] font-bold text-dark-brown-outline uppercase cursor-pointer"
                >
                  OK
                </button>
              </div>
            )}
          </article>
        </div>
      </section>

      {/* Bottom Buttons */}
      <footer className="relative z-10 flex flex-col items-center gap-2 pb-1" aria-label="Game over actions">
        <button
          type="button"
          disabled={adBusy}
          onClick={onRetry}
          className="pixel-sign-start tilt-left-2 w-full max-w-[300px] min-h-[48px] bg-cream-fill text-dark-brown-outline border-4 border-dark-brown-outline px-6 py-3 flex items-center justify-center gap-2 font-headline text-[20px] uppercase cursor-pointer"
        >
          <PixelCursorArrow size={16} />
          <span>RETRY</span>
        </button>

        <div className="w-full max-w-[300px] flex flex-col items-center gap-2">
          {canContinueAd && (
            <button
              type="button"
              disabled={adBusy}
              onClick={onContinueAd}
              className="pixel-btn-ad tilt-right-1 w-full min-h-[42px] bg-light-secondary-container text-dark-brown-outline border-4 border-dark-brown-outline px-3 py-2 flex items-center justify-center gap-2 font-label text-[12px] font-bold uppercase cursor-pointer"
            >
              <svg width="16" height="14" viewBox="0 0 10 8" shapeRendering="crispEdges" aria-hidden="true" className="shrink-0">
                <rect x="0" y="0" width="10" height="8" fill="#3B1E0E" />
                <rect x="1" y="1" width="8" height="6" fill="#FFFDF5" />
                <rect x="4" y="2" width="1" height="4" fill="#D95B16" />
                <rect x="5" y="3" width="2" height="2" fill="#D95B16" />
              </svg>
              <span>CONTINUE (WATCH AD)</span>
            </button>
          )}

          <div className="w-full flex items-center justify-center gap-2">
            {!doubledCoins && summary.coinsEarned > 0 && (
              <button
                type="button"
                disabled={adBusy}
                onClick={onDoubleCoinsAd}
                className="pixel-btn-ad flex-1 min-h-[40px] bg-gold-coin text-dark-brown-outline border-4 border-dark-brown-outline px-2 py-1.5 flex items-center justify-center font-label text-[11px] font-bold uppercase cursor-pointer whitespace-nowrap"
              >
                2X COINS (AD)
              </button>
            )}
            <button
              type="button"
              disabled={adBusy}
              onClick={onHome}
              className="pixel-sign-wood min-h-[40px] bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-6 py-1.5 flex items-center justify-center font-label text-[13px] font-bold uppercase cursor-pointer"
            >
              HOME
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
