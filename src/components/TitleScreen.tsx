import React from 'react';
import { CHARACTERS, COSMETICS } from '../game/config';
import type { SaveData } from '../game/storage';
import {
  CourierSpriteSvg,
  PixelCoinSvg,
  PixelCursorArrow,
  PixelGemSvg,
  StitchSkyBackdrop,
  StoneTrutLogo,
} from './PixelArt';

interface TitleScreenProps {
  save: SaveData;
  onStart: () => void;
  onDailyRun: () => void;
  onShop: () => void;
  onOptions: () => void;
}

export function TitleScreen({ save, onStart, onDailyRun, onShop, onOptions }: TitleScreenProps) {
  const charDef = CHARACTERS.find((c) => c.id === save.equippedCharacter) || CHARACTERS[0];
  const scarf = COSMETICS.find((c) => c.id === save.equippedCosmetics.scarf);
  const hat = COSMETICS.find((c) => c.id === save.equippedCosmetics.hat);
  const pack = COSMETICS.find((c) => c.id === save.equippedCosmetics.pack);

  const formattedBest = String(save.bestDistance).padStart(5, '0').replace(/^(\d{2})(\d{3})$/, '$1,$2');

  return (
    <div className="relative h-full w-full flex flex-col justify-between px-4 py-6 select-none overflow-hidden">
      <StitchSkyBackdrop />

      {/* Top Bar: World Tag + Best Score Plaque */}
      <header className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <div className="pixel-panel-cream tilt-left-1 bg-cream-fill border-4 border-dark-brown-outline px-2 py-1 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 bg-brick-orange border-2 border-dark-brown-outline" />
            <span className="font-label text-[13px] font-bold text-dark-brown-outline uppercase leading-none">
              WORLD 1-1
            </span>
          </div>
          <div className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline px-2 py-1 flex items-center gap-2">
            <span className="flex items-center gap-1 font-mono text-[20px] leading-none text-dark-brown-outline tabular-nums">
              <PixelCoinSvg size={16} />
              {save.coins}
            </span>
            <span className="flex items-center gap-1 font-mono text-[20px] leading-none text-dark-brown-outline tabular-nums">
              <PixelGemSvg size={14} />
              {save.gems}
            </span>
          </div>
        </div>

        <article className="pixel-panel-cream tilt-right-1 bg-cream-fill border-4 border-dark-brown-outline px-2.5 py-1.5 flex items-center gap-2">
          <PixelCoinSvg size={24} />
          <div className="flex flex-col leading-none">
            <span className="font-label text-[12px] font-bold text-light-primary uppercase">BEST</span>
            <span className="font-mono text-[24px] leading-[24px] text-dark-brown-outline tabular-nums">
              {formattedBest}
            </span>
          </div>
        </article>
      </header>

      {/* Center Stage: Giant Stone-Carved TRUT Logo + Tagline + Grass Strip */}
      <section className="relative z-10 flex flex-col items-center my-2">
        <StoneTrutLogo />
        <p className="mt-1.5 px-2 py-0.5 bg-dark-brown-outline font-label text-[11px] font-bold tracking-wider text-cream-fill uppercase">
          RUN. JUMP. DON&apos;T STOP.
        </p>

        {/* Grass Strip with Running Courier */}
        <div className="relative w-full max-w-[300px] mt-3 flex flex-col items-center">
          <div className="w-full flex items-end justify-between px-4 -mb-1 relative z-10">
            <svg width="44" height="24" viewBox="0 0 22 12" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="2" y="5" width="12" height="7" fill="#3B1E0E" />
              <rect x="4" y="3" width="8" height="9" fill="#3B1E0E" />
              <rect x="3" y="6" width="10" height="5" fill="#2E8B22" />
              <rect x="5" y="4" width="6" height="6" fill="#48B534" />
              <rect x="6" y="5" width="3" height="2" fill="#73DE61" />
              <rect x="17" y="8" width="1" height="4" fill="#2E8B22" />
              <rect x="16" y="6" width="3" height="2" fill="#FFFDF5" />
              <rect x="17" y="6" width="1" height="2" fill="#F4B41B" />
            </svg>

            <CourierSpriteSvg
              scarfColor={save.equippedCharacter === 'trut' && scarf ? scarf.color : charDef.scarfColor}
              capColor={save.equippedCharacter === 'trut' && hat ? hat.color : charDef.capColor}
              packColor={pack ? pack.color : '#C97A34'}
            />

            <svg width="44" height="24" viewBox="0 0 22 12" shapeRendering="crispEdges" aria-hidden="true">
              <rect x="4" y="8" width="1" height="4" fill="#2E8B22" />
              <rect x="3" y="6" width="3" height="2" fill="#D95B16" />
              <rect x="4" y="6" width="1" height="2" fill="#F4B41B" />
              <rect x="9" y="6" width="10" height="6" fill="#3B1E0E" />
              <rect x="11" y="4" width="6" height="8" fill="#3B1E0E" />
              <rect x="10" y="7" width="8" height="4" fill="#2E8B22" />
              <rect x="12" y="5" width="4" height="5" fill="#48B534" />
              <rect x="13" y="5" width="2" height="2" fill="#73DE61" />
            </svg>
          </div>

          <div
            className="w-full border-4 border-dark-brown-outline bg-wood-shadow"
            style={{ boxShadow: '4px 4px 0 #3B1E0E' }}
          >
            <div className="h-3 bg-grass-green border-b-4 border-dark-brown-outline flex items-center justify-between px-2">
              <span className="w-2 h-1 bg-light-secondary-container" />
              <span className="w-3 h-1 bg-light-secondary-container" />
              <span className="w-2 h-1 bg-light-secondary-container" />
              <span className="w-3 h-1 bg-light-secondary-container" />
            </div>
            <div className="h-3 bg-wood-fill flex items-center justify-around px-4">
              <span className="w-2 h-1 bg-wood-shadow" />
              <span className="w-2 h-1 bg-wood-shadow" />
              <span className="w-2 h-1 bg-wood-shadow" />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Menu: Big START, DAILY RUN, SHOP, OPTIONS */}
      <section className="relative z-10 flex flex-col items-center gap-3 mb-1" aria-label="Main menu">
        <button
          type="button"
          onClick={onStart}
          className="pixel-sign-start tilt-left-2 w-full max-w-[300px] bg-cream-fill text-dark-brown-outline border-4 border-dark-brown-outline px-6 py-3.5 flex items-center justify-center gap-2.5 font-headline text-[20px] uppercase cursor-pointer"
        >
          <PixelCursorArrow size={16} />
          <span>START</span>
        </button>

        <div className="w-full max-w-[300px] grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onDailyRun}
            className="pixel-sign-wood tilt-right-1 bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-1.5 py-2.5 flex items-center justify-center font-label text-[11px] font-bold uppercase cursor-pointer whitespace-nowrap"
          >
            DAILY RUN
          </button>
          <button
            type="button"
            onClick={onShop}
            className="pixel-sign-wood bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-1.5 py-2.5 flex items-center justify-center font-label text-[11px] font-bold uppercase cursor-pointer whitespace-nowrap"
          >
            SHOP
          </button>
          <button
            type="button"
            onClick={onOptions}
            className="pixel-sign-wood tilt-left-1 bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-1.5 py-2.5 flex items-center justify-center font-label text-[11px] font-bold uppercase cursor-pointer whitespace-nowrap"
          >
            OPTIONS
          </button>
        </div>
      </section>

      {/* Bottom Foreground Bushes & Flowers Strip */}
      <footer className="relative z-10 flex items-end justify-between px-1 pt-1" aria-hidden="true">
        <svg width="72" height="28" viewBox="0 0 36 14" shapeRendering="crispEdges">
          <rect x="2" y="6" width="16" height="8" fill="#3B1E0E" />
          <rect x="5" y="3" width="10" height="11" fill="#3B1E0E" />
          <rect x="3" y="7" width="14" height="6" fill="#2E8B22" />
          <rect x="6" y="4" width="8" height="8" fill="#48B534" />
          <rect x="7" y="5" width="4" height="2" fill="#73DE61" />
          <rect x="23" y="9" width="2" height="5" fill="#2E8B22" />
          <rect x="21" y="6" width="6" height="3" fill="#FFFDF5" />
          <rect x="23" y="7" width="2" height="2" fill="#F4B41B" />
          <rect x="31" y="10" width="2" height="4" fill="#2E8B22" />
          <rect x="30" y="8" width="4" height="2" fill="#D92B2B" />
        </svg>

        <span className="font-label text-[12px] font-bold text-cream-fill bg-dark-brown-outline px-2 py-1">
          © 1994 TRUT
        </span>

        <svg width="72" height="28" viewBox="0 0 36 14" shapeRendering="crispEdges">
          <rect x="4" y="10" width="2" height="4" fill="#2E8B22" />
          <rect x="3" y="8" width="4" height="2" fill="#F4B41B" />
          <rect x="11" y="9" width="2" height="5" fill="#2E8B22" />
          <rect x="9" y="6" width="6" height="3" fill="#D95B16" />
          <rect x="11" y="7" width="2" height="2" fill="#FFFDF5" />
          <rect x="18" y="6" width="16" height="8" fill="#3B1E0E" />
          <rect x="21" y="3" width="10" height="11" fill="#3B1E0E" />
          <rect x="19" y="7" width="14" height="6" fill="#2E8B22" />
          <rect x="22" y="4" width="8" height="8" fill="#48B534" />
          <rect x="23" y="5" width="4" height="2" fill="#73DE61" />
        </svg>
      </footer>
    </div>
  );
}
