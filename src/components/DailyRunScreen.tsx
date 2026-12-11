import React from 'react';
import { getDaySeedNumber, getTodayDateStr, type SaveData } from '../game/storage';
import { PixelCursorArrow, PixelFlameSvg, StitchSkyBackdrop } from './PixelArt';

interface DailyRunScreenProps {
  save: SaveData;
  onBack: () => void;
  onStartDaily: () => void;
  onClaimMission: (missionId: string) => void;
}

export function DailyRunScreen({ save, onBack, onStartDaily, onClaimMission }: DailyRunScreenProps) {
  const seedNum = getDaySeedNumber(getTodayDateStr());

  const rankBadgeColor = (idx: number) => {
    if (idx === 0) return 'bg-gold-coin';
    if (idx === 1) return 'bg-stone-highlight';
    if (idx === 2) return 'bg-wood-highlight';
    return 'bg-cream-fill';
  };

  return (
    <div className="relative h-full w-full flex flex-col justify-between px-4 py-5 select-none overflow-y-auto">
      <StitchSkyBackdrop />

      {/* Top Header: Back Button + Daily Run Plaque */}
      <header className="relative z-10 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to title screen"
          className="pixel-btn-wood tilt-left-1 bg-wood-fill text-dark-brown-outline border-4 border-dark-brown-outline px-2.5 py-1 flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <svg width="14" height="14" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
            <rect x="4" y="1" width="2" height="6" fill="#3B1E0E" />
            <rect x="2" y="2" width="2" height="4" fill="#3B1E0E" />
            <rect x="0" y="3" width="2" height="2" fill="#3B1E0E" />
          </svg>
          <span className="font-label text-[12px] font-bold uppercase">BACK</span>
        </button>

        <div className="pixel-plaque-wood tilt-right-1 bg-wood-fill border-4 border-dark-brown-outline px-3 py-1">
          <span className="font-headline text-[14px] text-dark-brown-outline uppercase">DAILY RUN</span>
        </div>
      </header>

      {/* Notice-Board Panel with Today's Challenge + Flame Streak Badge + Daily Missions */}
      <section className="relative z-10 my-2" aria-label="Today's Challenge">
        <div className="pixel-notice-board bg-wood-fill border-4 border-dark-brown-outline p-2">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 bg-dark-brown-outline" aria-hidden="true" />
              <span className="font-label text-[12px] font-bold text-dark-brown-outline uppercase">
                NOTICE BOARD #{seedNum}
              </span>
            </div>

            <div className="bg-cream-fill border-4 border-dark-brown-outline px-2 py-0.5 flex items-center gap-1">
              <PixelFlameSvg />
              <span className="font-label text-[12px] font-bold text-dark-brown-outline tabular-nums uppercase">
                {save.streak} STREAK
              </span>
            </div>
          </div>

          <article
            className="bg-cream-fill border-4 border-dark-brown-outline p-2 flex flex-col gap-1"
            style={{ boxShadow: 'inset 3px 3px 0 #FFFDF5, inset -3px -3px 0 #D4B483' }}
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-[11px] font-bold text-light-primary uppercase">
                TODAY&apos;S CHALLENGE
              </span>
              <span className="font-label text-[11px] font-bold text-light-secondary uppercase">
                +150 COINS
              </span>
            </div>
            <h2 className="font-title text-[12px] text-dark-brown-outline uppercase">CASTLE RIDGE DASH</h2>
            <p className="font-body text-[11px] text-dark-brown-outline leading-tight">
              Reach 1,000m and grab 30 coins in one run.
            </p>

            {/* 3 Daily Missions */}
            <div className="mt-1 pt-1 border-t-2 border-bevel-shadow flex flex-col gap-1">
              {save.dailyMissions.map((m) => {
                const done = m.progress >= m.target;
                return (
                  <div key={m.id} className="flex items-center justify-between gap-2 text-[10px] font-label">
                    <span className="text-dark-brown-outline truncate">
                      {m.label} ({Math.min(m.progress, m.target)}/{m.target})
                    </span>
                    {done && !m.claimed ? (
                      <button
                        type="button"
                        onClick={() => onClaimMission(m.id)}
                        className="bg-light-secondary-container border-2 border-dark-brown-outline px-1.5 py-0.5 font-bold text-dark-brown-outline cursor-pointer shrink-0"
                      >
                        CLAIM
                      </button>
                    ) : m.claimed ? (
                      <span className="text-light-secondary font-bold shrink-0">DONE</span>
                    ) : (
                      <span className="text-light-primary font-bold shrink-0">+{m.rewardCoins}C</span>
                    )}
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>

      {/* Top-5 Leaderboard on a Pixel Scroll */}
      <section className="relative z-10 flex flex-col items-center my-1" aria-label="Top 5 Leaderboard">
        <div className="w-full flex items-center justify-between px-1" aria-hidden="true">
          <div className="w-4 h-4 bg-wood-fill border-4 border-dark-brown-outline" />
          <div className="flex-1 h-3 bg-bevel-shadow border-y-4 border-dark-brown-outline flex items-center justify-center">
            <div className="w-full h-1 bg-cream-fill" />
          </div>
          <div className="w-4 h-4 bg-wood-fill border-4 border-dark-brown-outline" />
        </div>

        <div
          className="w-11/12 bg-cream-fill border-x-4 border-dark-brown-outline px-3 py-2 flex flex-col gap-1"
          style={{ boxShadow: 'inset 4px 0 0 #FFFDF5, inset -4px 0 0 #D4B483' }}
        >
          <header className="flex items-center justify-between border-b-4 border-dark-brown-outline pb-1">
            <span className="font-title text-[12px] text-dark-brown-outline uppercase">TOP 5</span>
            <span className="font-label text-[12px] font-bold text-light-primary uppercase">SCORE</span>
          </header>

          <ol className="flex flex-col gap-1 list-none m-0 p-0">
            {save.leaderboard.slice(0, 5).map((entry, idx) => {
              const formatted = String(entry.score).padStart(4, '0').replace(/^(\d+)(\d{3})$/, '$1,$2');
              return (
                <li
                  key={`${entry.initials}_${idx}`}
                  className={`flex items-center justify-between px-2 py-0.5 ${
                    entry.isPlayer
                      ? 'bg-light-secondary-container border-4 border-dark-brown-outline'
                      : 'bg-light-surface-container border-2 border-dark-brown-outline'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-5 h-5 ${rankBadgeColor(idx)} border-2 border-dark-brown-outline flex items-center justify-center font-label text-[11px] font-bold text-dark-brown-outline tabular-nums`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-label text-[14px] font-bold text-dark-brown-outline uppercase">
                      {entry.initials}
                    </span>
                  </div>
                  <span className="font-mono text-[22px] leading-none text-dark-brown-outline tabular-nums">
                    {formatted}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="w-full flex items-center justify-between px-1" aria-hidden="true">
          <div className="w-4 h-4 bg-wood-fill border-4 border-dark-brown-outline" />
          <div className="flex-1 h-3 bg-bevel-shadow border-y-4 border-dark-brown-outline flex items-center justify-center">
            <div className="w-full h-1 bg-cream-fill" />
          </div>
          <div className="w-4 h-4 bg-wood-fill border-4 border-dark-brown-outline" />
        </div>
      </section>

      {/* Bottom CTA: START RUN */}
      <footer className="relative z-10 flex flex-col items-center pt-1">
        <button
          type="button"
          onClick={onStartDaily}
          className="pixel-sign-start tilt-left-1 w-full bg-cream-fill text-dark-brown-outline border-4 border-dark-brown-outline px-4 py-3 flex items-center justify-center gap-2 font-headline text-[15px] uppercase cursor-pointer"
        >
          <PixelCursorArrow size={16} />
          <span>START RUN</span>
        </button>
      </footer>
    </div>
  );
}
