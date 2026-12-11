import React, { useState } from 'react';
import { ACHIEVEMENTS, CHARACTERS, COSMETICS, UPGRADES } from '../game/config';
import { getUpgradeCost, type SaveData } from '../game/storage';
import { PixelCoinSvg, PixelGemSvg, StitchSkyBackdrop } from './PixelArt';

interface ShopScreenProps {
  save: SaveData;
  onBack: () => void;
  onBuyUpgrade: (id: string) => void;
  onSelectCharacter: (id: string) => void;
  onSelectCosmetic: (id: string) => void;
}

export function ShopScreen({
  save,
  onBack,
  onBuyUpgrade,
  onSelectCharacter,
  onSelectCosmetic,
}: ShopScreenProps) {
  const [tab, setTab] = useState<'upgrades' | 'heroes' | 'style' | 'badges'>('upgrades');

  return (
    <div className="relative h-full w-full flex flex-col justify-between px-4 py-5 select-none overflow-hidden">
      <StitchSkyBackdrop dimmed />

      {/* Top Header */}
      <header className="relative z-10 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="pixel-btn-wood tilt-left-1 bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-2.5 py-1 flex items-center gap-1.5 cursor-pointer"
        >
          <span className="font-label text-[12px] font-bold uppercase">BACK</span>
        </button>

        <div className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline px-2.5 py-1 flex items-center gap-3">
          <span className="flex items-center gap-1 font-mono text-[20px] leading-none text-dark-brown-outline tabular-nums">
            <PixelCoinSvg size={16} />
            {save.coins}
          </span>
          <span className="flex items-center gap-1 font-mono text-[20px] leading-none text-dark-brown-outline tabular-nums">
            <PixelGemSvg size={14} />
            {save.gems}
          </span>
        </div>
      </header>

      {/* Tabs */}
      <nav className="relative z-10 grid grid-cols-4 gap-1.5 my-2" aria-label="Shop tabs">
        {(
          [
            ['upgrades', 'GEAR'],
            ['heroes', 'HEROES'],
            ['style', 'STYLE'],
            ['badges', 'BADGES'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`border-4 border-dark-brown-outline py-1.5 font-label text-[11px] font-bold uppercase cursor-pointer ${
              tab === key
                ? 'pixel-panel-cream bg-cream-fill text-dark-brown-outline'
                : 'bg-wood-fill text-dark-brown-outline'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Scrollable Content Board */}
      <section className="relative z-10 flex-1 overflow-y-auto pixel-notice-board bg-wood-fill border-4 border-dark-brown-outline p-2 flex flex-col gap-2">
        {tab === 'upgrades' &&
          UPGRADES.map((u) => {
            const level = save.upgrades[u.id] || 0;
            const maxed = level >= u.maxLevel;
            const cost = getUpgradeCost(u.id, level);
            const canAfford = save.coins >= cost;
            return (
              <div
                key={u.id}
                className="bg-cream-fill border-4 border-dark-brown-outline p-2 flex items-center justify-between gap-2"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[11px] text-dark-brown-outline">{u.name}</span>
                  <span className="font-body text-[10px] text-light-primary">{u.desc}</span>
                  <div className="flex gap-1 mt-1">
                    {Array.from({ length: u.maxLevel }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-3 h-2 border border-dark-brown-outline ${
                          i < level ? 'bg-grass-green' : 'bg-stone-highlight'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={maxed || !canAfford}
                  onClick={() => onBuyUpgrade(u.id)}
                  className={`border-4 border-dark-brown-outline px-2.5 py-1.5 font-label text-[11px] font-bold uppercase shrink-0 cursor-pointer ${
                    maxed
                      ? 'bg-stone-highlight text-dark-brown-outline'
                      : canAfford
                      ? 'bg-gold-coin text-dark-brown-outline'
                      : 'bg-light-surface-container-high text-stone-shadow opacity-70'
                  }`}
                >
                  {maxed ? 'MAX' : `${cost}C`}
                </button>
              </div>
            );
          })}

        {tab === 'heroes' &&
          CHARACTERS.map((ch) => {
            const unlocked = save.unlockedCharacters.includes(ch.id);
            const equipped = save.equippedCharacter === ch.id;
            const canAfford =
              ch.currency === 'coins'
                ? save.coins >= ch.cost
                : ch.currency === 'gems'
                ? save.gems >= ch.cost
                : save.bestDistance >= ch.cost;
            return (
              <div
                key={ch.id}
                className="bg-cream-fill border-4 border-dark-brown-outline p-2 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-8 h-8 border-2 border-dark-brown-outline shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: ch.capColor }}
                  >
                    <div className="w-4 h-3" style={{ backgroundColor: ch.scarfColor }} />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[11px] text-dark-brown-outline">{ch.name}</span>
                    <span className="font-body text-[10px] text-light-primary truncate">{ch.perk}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!unlocked && !canAfford}
                  onClick={() => onSelectCharacter(ch.id)}
                  className={`border-4 border-dark-brown-outline px-2.5 py-1.5 font-label text-[11px] font-bold uppercase shrink-0 cursor-pointer ${
                    equipped
                      ? 'bg-light-secondary-container text-dark-brown-outline'
                      : unlocked
                      ? 'bg-cream-fill text-dark-brown-outline'
                      : canAfford
                      ? 'bg-gold-coin text-dark-brown-outline'
                      : 'bg-light-surface-container-high text-stone-shadow opacity-70'
                  }`}
                >
                  {equipped
                    ? 'USED'
                    : unlocked
                    ? 'EQUIP'
                    : ch.currency === 'milestone'
                    ? '2000M'
                    : `${ch.cost}${ch.currency === 'gems' ? 'G' : 'C'}`}
                </button>
              </div>
            );
          })}

        {tab === 'style' &&
          COSMETICS.map((cos) => {
            const unlocked = save.unlockedCosmetics.includes(cos.id);
            const equipped = save.equippedCosmetics[cos.slot] === cos.id;
            const canAfford = cos.currency === 'gems' ? save.gems >= cos.cost : save.coins >= cos.cost;
            return (
              <div
                key={cos.id}
                className="bg-cream-fill border-4 border-dark-brown-outline p-2 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-6 h-6 border-2 border-dark-brown-outline shrink-0"
                    style={{ backgroundColor: cos.color }}
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[10px] text-dark-brown-outline">
                      {cos.name} ({cos.slot})
                    </span>
                    <span className="font-body text-[10px] text-light-primary">{cos.desc}</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!unlocked && !canAfford}
                  onClick={() => onSelectCosmetic(cos.id)}
                  className={`border-4 border-dark-brown-outline px-2 py-1 font-label text-[11px] font-bold uppercase shrink-0 cursor-pointer ${
                    equipped
                      ? 'bg-light-secondary-container text-dark-brown-outline'
                      : unlocked
                      ? 'bg-cream-fill text-dark-brown-outline'
                      : canAfford
                      ? 'bg-gold-coin text-dark-brown-outline'
                      : 'bg-light-surface-container-high text-stone-shadow opacity-70'
                  }`}
                >
                  {equipped ? 'ON' : unlocked ? 'USE' : `${cos.cost}${cos.currency === 'gems' ? 'G' : 'C'}`}
                </button>
              </div>
            );
          })}

        {tab === 'badges' &&
          ACHIEVEMENTS.map((ach) => {
            const earned = save.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`border-4 border-dark-brown-outline p-2 flex items-center justify-between gap-2 ${
                  earned ? 'bg-cream-fill' : 'bg-light-surface-container-high opacity-80'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-6 h-6 border-2 border-dark-brown-outline shrink-0"
                    style={{ backgroundColor: earned ? ach.iconColor : '#9BA5AE' }}
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-[10px] text-dark-brown-outline">{ach.name}</span>
                    <span className="font-body text-[10px] text-light-primary">{ach.desc}</span>
                  </div>
                </div>
                <span className="font-label text-[10px] font-bold text-dark-brown-outline shrink-0">
                  {earned ? 'EARNED' : `+${ach.rewardCoins}C`}
                </span>
              </div>
            );
          })}
      </section>
    </div>
  );
}
