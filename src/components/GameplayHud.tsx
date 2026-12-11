import React from 'react';
import type { HudSnapshot } from '../game/engine';
import { PixelCoinSvg } from './PixelArt';

interface GameplayHudProps {
  hud: HudSnapshot;
  onPause: () => void;
}

export function GameplayHud({ hud, onPause }: GameplayHudProps) {
  const coinsStr = String(hud.coins).padStart(3, '0');
  const distStr = `${hud.distance}M`;

  const powerups: { key: string; label: string; color: string; val: number; max: number }[] = [
    { key: 'shield', label: 'SHD', color: '#FF8CB8', val: hud.activePowerups.shield, max: hud.activePowerups.shieldMax },
    { key: 'magnet', label: 'MAG', color: '#D92B2B', val: hud.activePowerups.magnet, max: hud.activePowerups.magnetMax },
    { key: 'boots', label: '2X', color: '#5CC8FF', val: hud.activePowerups.boots, max: hud.activePowerups.bootsMax },
    { key: 'dash', label: 'DASH', color: '#F4B41B', val: hud.activePowerups.dash, max: hud.activePowerups.dashMax },
  ].filter((p) => p.val > 0);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between select-none">
      {/* Top HUD Bar */}
      <div className="flex flex-col gap-2 px-3 pt-5">
        <header className="flex items-start justify-between gap-1">
          {/* Top Left: Coin Counter */}
          <article
            className="pixel-panel-cream tilt-left-1 bg-cream-fill border-4 border-dark-brown-outline px-2 py-1 flex items-center gap-1.5 shrink-0"
            aria-label="Coins collected"
          >
            <PixelCoinSvg size={20} />
            <span className="font-mono text-[24px] leading-none text-dark-brown-outline tabular-nums">
              {coinsStr}
            </span>
          </article>

          {/* Top Center: Distance Wooden Plaque */}
          <div
            className="pixel-plaque-wood bg-wood-fill border-4 border-dark-brown-outline px-3 py-1.5 flex items-center gap-2 shrink-0"
            aria-label="Distance traveled"
          >
            <span className="inline-block w-1.5 h-1.5 bg-dark-brown-outline" aria-hidden="true" />
            <span className="font-headline text-[15px] leading-none text-dark-brown-outline tabular-nums">
              {distStr}
            </span>
            {hud.loopNumber > 1 && (
              <span className="bg-gold-coin border-2 border-dark-brown-outline px-1 font-label text-[10px] font-bold text-dark-brown-outline leading-none">
                L{hud.loopNumber}
              </span>
            )}
            <span className="inline-block w-1.5 h-1.5 bg-dark-brown-outline" aria-hidden="true" />
          </div>

          {/* Top Right: Pixel Pause Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPause();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Pause game"
            className="pointer-events-auto pixel-btn-cream tilt-right-1 bg-cream-fill text-dark-brown-outline border-4 border-dark-brown-outline p-1.5 cursor-pointer shrink-0"
          >
            <svg width="20" height="20" viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="2" y="1" width="2" height="8" fill="#3B1E0E" />
              <rect x="6" y="1" width="2" height="8" fill="#3B1E0E" />
              <rect x="2" y="1" width="1" height="7" fill="#D95B16" />
              <rect x="6" y="1" width="1" height="7" fill="#D95B16" />
            </svg>
          </button>
        </header>

        {/* Active Power-Up Bars & Combo Badge */}
        {(powerups.length > 0 || hud.combo > 1) && (
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap gap-1.5">
              {powerups.map((p) => {
                const pct = Math.max(0, Math.min(100, (p.val / p.max) * 100));
                return (
                  <div
                    key={p.key}
                    className="bg-cream-fill border-2 border-dark-brown-outline px-1.5 py-0.5 flex items-center gap-1"
                  >
                    <span className="font-label text-[10px] font-bold text-dark-brown-outline leading-none">
                      {p.label}
                    </span>
                    <div className="w-10 h-2 bg-dark-brown-outline p-[1px]">
                      <div className="h-full" style={{ width: `${pct}%`, backgroundColor: p.color }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {hud.combo > 1 && (
              <div className="pixel-ribbon-gold bg-gold-coin border-2 border-dark-brown-outline px-2 py-0.5">
                <span className="font-headline text-[11px] text-dark-brown-outline">x{hud.combo}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Middle Area: Biome Banner & First-Run Tutorial */}
      <div className="flex flex-col items-center justify-center gap-3 px-4">
        {hud.biomeBanner && (
          <div className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline px-4 py-2 text-center">
            <span className="font-headline text-[14px] text-dark-brown-outline uppercase">
              {hud.biomeBanner}
            </span>
          </div>
        )}

        {hud.tutorialText && (
          <div className="pixel-plaque-wood bg-wood-fill border-4 border-dark-brown-outline px-4 py-2 text-center animate-hint">
            <span className="font-label text-[13px] font-bold text-cream-fill uppercase">
              {hud.tutorialText}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Area: First-Run TAP TO JUMP Hint */}
      <div className="flex flex-col items-center pb-16">
        {hud.showTapHint && !hud.tutorialText && (
          <div className="animate-hint">
            <div className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline px-3 py-1 flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 6 6" shapeRendering="crispEdges" aria-hidden="true">
                <rect x="2" y="1" width="2" height="1" fill="#D95B16" />
                <rect x="1" y="2" width="4" height="1" fill="#D95B16" />
                <rect x="2" y="3" width="2" height="2" fill="#D95B16" />
              </svg>
              <span className="font-label text-[12px] font-bold text-dark-brown-outline uppercase">
                TAP TO JUMP
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
