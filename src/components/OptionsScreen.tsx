import React, { useState } from 'react';
import type { SaveData } from '../game/storage';
import { StitchSkyBackdrop } from './PixelArt';

interface OptionsScreenProps {
  save: SaveData;
  onBack: () => void;
  onToggleSetting: (key: 'musicOn' | 'sfxOn' | 'reduceShake' | 'showHitboxes') => void;
  onResetSave: () => void;
}

export function OptionsScreen({ save, onBack, onToggleSetting, onResetSave }: OptionsScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const rows: { key: 'musicOn' | 'sfxOn' | 'reduceShake' | 'showHitboxes'; label: string }[] = [
    { key: 'musicOn', label: 'CHIPTUNE MUSIC' },
    { key: 'sfxOn', label: 'RETRO SFX' },
    { key: 'reduceShake', label: 'REDUCE SHAKE' },
    { key: 'showHitboxes', label: 'SHOW HITBOXES (H)' },
  ];

  return (
    <div className="relative h-full w-full flex flex-col justify-between px-4 py-6 select-none overflow-hidden">
      <StitchSkyBackdrop dimmed />

      <header className="relative z-10 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="pixel-btn-wood tilt-left-1 bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-3 py-1 font-label text-[12px] font-bold uppercase cursor-pointer"
        >
          BACK
        </button>
        <div className="pixel-plaque-wood bg-wood-fill border-4 border-dark-brown-outline px-3 py-1">
          <span className="font-headline text-[14px] text-dark-brown-outline uppercase">OPTIONS</span>
        </div>
      </header>

      <section className="relative z-10 my-auto pixel-stone-tablet bg-stone-fill border-4 border-dark-brown-outline p-4 flex flex-col gap-3">
        {rows.map((r) => {
          const val = save.settings[r.key];
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => onToggleSetting(r.key)}
              aria-pressed={val}
              className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline px-3 py-2 flex items-center justify-between cursor-pointer"
            >
              <span className="font-label text-[12px] font-bold text-dark-brown-outline uppercase">
                {r.label}
              </span>
              <span
                className={`border-2 border-dark-brown-outline px-2 py-0.5 font-label text-[12px] font-bold uppercase ${
                  val ? 'bg-light-secondary-container' : 'bg-stone-highlight'
                }`}
              >
                {val ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="pixel-sign-wood bg-brick-orange text-cream-fill border-4 border-dark-brown-outline px-3 py-2 font-label text-[12px] font-bold uppercase cursor-pointer mt-2"
          >
            RESET SAVE DATA
          </button>
        ) : (
          <div className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline p-3 flex flex-col gap-2">
            <span className="font-label text-[11px] font-bold text-light-error text-center uppercase">
              ERASE ALL PROGRESS?
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetSave();
                  setConfirmReset(false);
                }}
                className="bg-light-error text-cream-fill border-2 border-dark-brown-outline py-1.5 font-label text-[11px] font-bold uppercase cursor-pointer"
              >
                YES, RESET
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="bg-wood-fill text-dark-brown-outline border-2 border-dark-brown-outline py-1.5 font-label text-[11px] font-bold uppercase cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          </div>
        )}
      </section>

      <footer className="relative z-10 text-center">
        <span className="font-label text-[11px] font-bold text-cream-fill bg-dark-brown-outline px-3 py-1">
          SPACE / UP / TAP TO JUMP · ESC / P TO PAUSE
        </span>
      </footer>
    </div>
  );
}
