import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DailyRunScreen } from './components/DailyRunScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { GameplayHud } from './components/GameplayHud';
import { OptionsScreen } from './components/OptionsScreen';
import { PauseMenu } from './components/PauseMenu';
import { ShopScreen } from './components/ShopScreen';
import { TitleScreen } from './components/TitleScreen';
import { audio } from './game/audio';
import {
  ACHIEVEMENTS,
  CHARACTERS,
  CONFIG,
  COSMETICS,
  DEBUG,
  UPGRADES,
  type ScreenState,
} from './game/config';
import { TrutGameEngine, type HudSnapshot, type RunEndSummary } from './game/engine';
import { PortalSDK, type RewardedPlacement } from './game/portalSdk';
import {
  checkAchievements,
  getTodayDateStr,
  getUpgradeCost,
  loadSave,
  resetSave,
  saveGame,
  syncDailyRollover,
  updateLeaderboard,
  type SaveData,
} from './game/storage';

const INITIAL_HUD: HudSnapshot = {
  distance: 0,
  coins: 0,
  gems: 0,
  biomeName: 'SUNNY HILLS',
  biomeBanner: null,
  loopNumber: 1,
  combo: 1,
  activePowerups: {
    shield: 0,
    shieldMax: 18,
    magnet: 0,
    magnetMax: 8,
    boots: 0,
    bootsMax: 8,
    dash: 0,
    dashMax: 3.2,
  },
  tutorialText: null,
  showTapHint: false,
};

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<ScreenState>('TITLE');
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [runSummary, setRunSummary] = useState<RunEndSummary | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [canContinueAd, setCanContinueAd] = useState(true);
  const [doubledCoins, setDoubledCoins] = useState(false);
  const [lastModeDaily, setLastModeDaily] = useState(false);
  const [toastQueue, setToastQueue] = useState<string[]>([]);
  const [adBusy, setAdBusy] = useState(false);
  const [fatalError, setFatalError] = useState(false);
  const [adOverlay, setAdOverlay] = useState<{ active: boolean; placement?: RewardedPlacement; sec?: number }>({
    active: false,
  });

  const [canvasBox, setCanvasBox] = useState<{ w: number; h: number }>({ w: 360, h: 640 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TrutGameEngine | null>(null);
  const saveRef = useRef<SaveData>(save);
  const screenRef = useRef<ScreenState>(screen);
  const activePointerId = useRef<number | null>(null);

  useEffect(() => {
    saveRef.current = save;
    engineRef.current?.updateSaveRef(save);
    audio.setSettings(save.settings.musicOn, save.settings.sfxOn);
    saveGame(save);
  }, [save]);

  useEffect(() => {
    screenRef.current = screen;
    audio.setPausedMuted(screen === 'PAUSED');
  }, [screen]);

  // FIFO Achievement / Action Toast Queue (no overlapping toasts)
  useEffect(() => {
    if (toastQueue.length === 0) return;
    const id = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 2400);
    return () => window.clearTimeout(id);
  }, [toastQueue]);

  const enqueueToast = useCallback((msg: string) => {
    setToastQueue((prev) => (prev[prev.length - 1] === msg ? prev : [...prev, msg]));
  }, []);

  // Integer-friendly display dimensions centered in viewport (never shrink below readable 320px width on desktop panes)
  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const availW = Math.max(180, vw - 12);
      const availH = Math.max(320, vh - 12);
      const maxScaleW = Math.floor(availW / CONFIG.WIDTH);
      const maxScaleH = Math.floor(availH / CONFIG.HEIGHT);
      const intScale = Math.min(maxScaleW, maxScaleH);
      if (intScale >= 2) {
        const clampedScale = Math.min(3, intScale);
        setCanvasBox({
          w: CONFIG.WIDTH * clampedScale,
          h: CONFIG.HEIGHT * clampedScale,
        });
      } else {
        const ratio = Math.min(availW / CONFIG.WIDTH, availH / CONFIG.HEIGHT);
        setCanvasBox({
          w: Math.max(180, Math.round(CONFIG.WIDTH * ratio)),
          h: Math.max(320, Math.round(CONFIG.HEIGHT * ratio)),
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleRunEnd = useCallback(
    (summary: RunEndSummary) => {
      PortalSDK.gameplayStop();
      activePointerId.current = null;
      const prevBest = saveRef.current.bestDistance;
      const beatBest = summary.distance > prevBest;
      setIsNewBest(beatBest);
      setRunSummary(summary);
      setDoubledCoins(false);
      setScreen('GAME_OVER');

      setSave((prev) => {
        const rolled = syncDailyRollover(prev);
        const next: SaveData = {
          ...rolled,
          bestDistance: Math.max(rolled.bestDistance, summary.distance),
          coins: Math.min(
            9_999_999,
            rolled.coins + summary.coinsEarned + (summary.dailyChallengeMet ? 150 : 0)
          ),
          gems: Math.min(9_999_999, rolled.gems + summary.gemsEarned),
          totalCoinsCollected: Math.min(9_999_999, rolled.totalCoinsCollected + summary.coinsEarned),
          totalGemsCollected: Math.min(9_999_999, rolled.totalGemsCollected + summary.gemsEarned),
          totalEnemiesSmashed: rolled.totalEnemiesSmashed + summary.smashes,
          totalNearMisses: rolled.totalNearMisses + summary.nearMisses,
          runsCount: rolled.runsCount + 1,
          dailyBestDistance: summary.isDaily
            ? Math.max(rolled.dailyBestDistance, summary.distance)
            : rolled.dailyBestDistance,
          dailyMissions: rolled.dailyMissions.map((m) => {
            if (m.claimed) return m;
            let inc = 0;
            if (m.type === 'coins') inc = summary.coinsEarned;
            else if (m.type === 'distance') inc = summary.distance;
            else if (m.type === 'magnets') inc = summary.magnetsUsed;
            else if (m.type === 'nearmiss') inc = summary.nearMisses;
            else if (m.type === 'smashes') inc = summary.smashes;
            return { ...m, progress: Math.min(m.target, m.progress + inc) };
          }),
          settings: { ...rolled.settings, tutorialDone: true },
        };

        if (summary.distance > 0) {
          updateLeaderboard(next, 'YOU', summary.distance);
        }

        const unlocked = checkAchievements(next, {
          distance: summary.distance,
          perfectBiome: summary.perfectBiome,
          maxCombo: summary.maxCombo,
          dailyCompleted: summary.dailyChallengeMet,
        });

        for (const achId of unlocked) {
          const def = ACHIEVEMENTS.find((a) => a.id === achId);
          if (def) enqueueToast(`BADGE: ${def.name}!`);
        }
        if (unlocked.length > 0) {
          PortalSDK.happyTime();
        }
        return next;
      });

      if (beatBest) {
        PortalSDK.happyTime();
      }
      void PortalSDK.showInterstitial();
    },
    [enqueueToast]
  );

  // Initialize Canvas Engine & PortalSDK
  useEffect(() => {
    if (!canvasRef.current) return;
    void PortalSDK.init();
    PortalSDK.bindCallbacks(
      (active, placement, sec) => setAdOverlay({ active, placement, sec }),
      (muted) => audio.setAdMuted(muted)
    );

    const engine = new TrutGameEngine(canvasRef.current, saveRef.current, {
      onHudUpdate: setHud,
      onGameOver: handleRunEnd,
      onAchievementToast: (id) => {
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (ach) enqueueToast(`BADGE: ${ach.name}!`);
      },
      onFatalError: () => setFatalError(true),
    });
    engine.setDemoMode();
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
      audio.stopMusicLoop();
    };
  }, [handleRunEnd, enqueueToast]);

  const startRun = useCallback((isDaily: boolean) => {
    if (PortalSDK.isAdShowing()) return;
    audio.unlock();
    audio.playButton();
    setSave((prev) => syncDailyRollover(prev));
    setLastModeDaily(isDaily);
    setCanContinueAd(true);
    setDoubledCoins(false);
    activePointerId.current = null;
    setScreen('PLAYING');
    PortalSDK.gameplayStart();
    engineRef.current?.startRun({
      isDaily,
      dailySeed: isDaily ? getTodayDateStr() : undefined,
    });
  }, []);

  const pauseGame = useCallback(() => {
    if (screenRef.current !== 'PLAYING' || PortalSDK.isAdShowing()) return;
    activePointerId.current = null;
    audio.playButton();
    engineRef.current?.setPaused(true);
    PortalSDK.gameplayStop();
    setScreen('PAUSED');
  }, []);

  const resumeGame = useCallback(() => {
    if (screenRef.current !== 'PAUSED' || PortalSDK.isAdShowing()) return;
    audio.unlock();
    audio.playButton();
    engineRef.current?.setPaused(false);
    PortalSDK.gameplayStart();
    setScreen('PLAYING');
  }, []);

  const goHome = useCallback(() => {
    if (PortalSDK.isAdShowing()) return;
    activePointerId.current = null;
    audio.playButton();
    PortalSDK.gameplayStop();
    engineRef.current?.setDemoMode();
    setScreen('TITLE');
  }, []);

  // Keyboard controls + Blur/Visibility auto-pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (screenRef.current === 'PLAYING') {
          e.preventDefault();
          if (!e.repeat) engineRef.current?.pressJump();
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (screenRef.current === 'PLAYING') {
          e.preventDefault();
          pauseGame();
        } else if (screenRef.current === 'PAUSED') {
          e.preventDefault();
          resumeGame();
        }
      } else if (e.code === 'KeyH') {
        setSave((prev) => ({
          ...prev,
          settings: { ...prev.settings, showHitboxes: !prev.settings.showHitboxes },
        }));
      } else if (DEBUG && e.code === 'KeyB') {
        engineRef.current?.debugSkipBiome();
      } else if (DEBUG && e.code === 'KeyC') {
        setSave((prev) => ({ ...prev, coins: Math.min(9_999_999, prev.coins + 1000) }));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (screenRef.current === 'PLAYING') {
          engineRef.current?.releaseJump();
        }
      }
    };

    const onBlur = () => {
      activePointerId.current = null;
      if (screenRef.current === 'PLAYING') {
        pauseGame();
      }
    };

    const onFocus = () => {
      if (!document.hidden && !PortalSDK.isAdShowing()) {
        audio.setTabHidden(false);
      }
    };

    const onVisChange = () => {
      if (document.hidden) {
        activePointerId.current = null;
        if (screenRef.current === 'PLAYING') {
          pauseGame();
        }
        audio.setTabHidden(true);
      } else if (!PortalSDK.isAdShowing()) {
        audio.setTabHidden(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [pauseGame, resumeGame]);

  // Shop & Progression Handlers
  const handleBuyUpgrade = (id: string) => {
    audio.unlock();
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return;
    const curLvl = save.upgrades[id] || 0;
    if (curLvl >= def.maxLevel) return;
    const cost = getUpgradeCost(id, curLvl);
    if (cost <= 0 || save.coins < cost) return;
    audio.playPowerup();
    setSave((prev) => {
      const latestLvl = prev.upgrades[id] || 0;
      const latestCost = getUpgradeCost(id, latestLvl);
      if (latestLvl >= def.maxLevel || prev.coins < latestCost) return prev;
      return {
        ...prev,
        coins: prev.coins - latestCost,
        upgrades: { ...prev.upgrades, [id]: latestLvl + 1 },
      };
    });
  };

  const handleSelectCharacter = (id: string) => {
    audio.unlock();
    const def = CHARACTERS.find((c) => c.id === id);
    if (!def) return;
    if (save.unlockedCharacters.includes(id)) {
      audio.playButton();
      setSave((prev) => ({ ...prev, equippedCharacter: id }));
      return;
    }
    if (def.currency === 'coins' && save.coins >= def.cost) {
      audio.playPowerup();
      setSave((prev) => {
        if (prev.unlockedCharacters.includes(id) || prev.coins < def.cost) return prev;
        return {
          ...prev,
          coins: prev.coins - def.cost,
          unlockedCharacters: [...prev.unlockedCharacters, id],
          equippedCharacter: id,
        };
      });
    } else if (def.currency === 'gems' && save.gems >= def.cost) {
      audio.playPowerup();
      setSave((prev) => {
        if (prev.unlockedCharacters.includes(id) || prev.gems < def.cost) return prev;
        return {
          ...prev,
          gems: prev.gems - def.cost,
          unlockedCharacters: [...prev.unlockedCharacters, id],
          equippedCharacter: id,
        };
      });
    }
  };

  const handleSelectCosmetic = (id: string) => {
    audio.unlock();
    const def = COSMETICS.find((c) => c.id === id);
    if (!def) return;
    if (save.unlockedCosmetics.includes(id)) {
      audio.playButton();
      setSave((prev) => ({
        ...prev,
        equippedCosmetics: { ...prev.equippedCosmetics, [def.slot]: id },
      }));
      return;
    }
    if (def.currency === 'coins' && save.coins >= def.cost) {
      audio.playPowerup();
      setSave((prev) => {
        if (prev.unlockedCosmetics.includes(id) || prev.coins < def.cost) return prev;
        return {
          ...prev,
          coins: prev.coins - def.cost,
          unlockedCosmetics: [...prev.unlockedCosmetics, id],
          equippedCosmetics: { ...prev.equippedCosmetics, [def.slot]: id },
        };
      });
    } else if (def.currency === 'gems' && save.gems >= def.cost) {
      audio.playPowerup();
      setSave((prev) => {
        if (prev.unlockedCosmetics.includes(id) || prev.gems < def.cost) return prev;
        return {
          ...prev,
          gems: prev.gems - def.cost,
          unlockedCosmetics: [...prev.unlockedCosmetics, id],
          equippedCosmetics: { ...prev.equippedCosmetics, [def.slot]: id },
        };
      });
    }
  };

  const handleClaimMission = (missionId: string) => {
    audio.unlock();
    const m = save.dailyMissions.find((x) => x.id === missionId);
    if (!m || m.claimed || m.progress < m.target) return;
    audio.playMilestone();
    setSave((prev) => {
      const target = prev.dailyMissions.find((x) => x.id === missionId);
      if (!target || target.claimed || target.progress < target.target) return prev;
      return {
        ...prev,
        coins: Math.min(9_999_999, prev.coins + target.rewardCoins),
        gems: Math.min(9_999_999, prev.gems + target.rewardGems),
        dailyMissions: prev.dailyMissions.map((x) => (x.id === missionId ? { ...x, claimed: true } : x)),
      };
    });
    enqueueToast(`CLAIMED +${m.rewardCoins}C!`);
  };

  const handleContinueAd = async () => {
    if (adBusy || !canContinueAd) return;
    setAdBusy(true);
    try {
      const ok = await PortalSDK.showRewarded('continue');
      if (ok) {
        setCanContinueAd(false);
        setScreen('PLAYING');
        PortalSDK.gameplayStart();
        engineRef.current?.continueFromAd();
      }
    } finally {
      setAdBusy(false);
    }
  };

  const handleDoubleCoinsAd = async () => {
    if (adBusy || !runSummary || doubledCoins || runSummary.coinsEarned <= 0) return;
    setAdBusy(true);
    try {
      const ok = await PortalSDK.showRewarded('double_coins');
      if (ok) {
        setDoubledCoins(true);
        audio.playMilestone();
        setSave((prev) => ({
          ...prev,
          coins: Math.min(9_999_999, prev.coins + runSummary.coinsEarned),
        }));
      }
    } finally {
      setAdBusy(false);
    }
  };

  return (
    <main
      className="w-screen h-screen bg-[#1E140D] flex items-center justify-center overflow-hidden select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Centered 9:16 Integer-Scaled Pixel Cabinet */}
      <div
        className="relative overflow-hidden border-4 border-dark-brown-outline bg-sky-blue shadow-[8px_8px_0_#000]"
        style={{ width: `${canvasBox.w}px`, height: `${canvasBox.h}px` }}
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          audio.setTabHidden(false);
          audio.unlock();
          if (screen === 'PLAYING' && activePointerId.current === null) {
            activePointerId.current = e.pointerId;
            engineRef.current?.pressJump();
          }
        }}
        onPointerUp={(e) => {
          if (activePointerId.current === e.pointerId) {
            activePointerId.current = null;
            if (screen === 'PLAYING') {
              engineRef.current?.releaseJump();
            }
          }
        }}
        onPointerCancel={(e) => {
          if (activePointerId.current === e.pointerId) {
            activePointerId.current = null;
            if (screen === 'PLAYING') {
              engineRef.current?.releaseJump();
            }
          }
        }}
        onPointerLeave={(e) => {
          if (activePointerId.current === e.pointerId) {
            activePointerId.current = null;
            if (screen === 'PLAYING') {
              engineRef.current?.releaseJump();
            }
          }
        }}
      >
        <canvas
          ref={canvasRef}
          width={CONFIG.WIDTH}
          height={CONFIG.HEIGHT}
          className="pixel-art w-full h-full block"
        />

        {screen === 'TITLE' && (
          <div className="absolute inset-0 z-10">
            <TitleScreen
              save={save}
              onStart={() => startRun(false)}
              onDailyRun={() => {
                audio.unlock();
                audio.playButton();
                setSave((prev) => syncDailyRollover(prev));
                setScreen('DAILY_RUN');
              }}
              onShop={() => {
                audio.unlock();
                audio.playButton();
                setScreen('SHOP');
              }}
              onOptions={() => {
                audio.unlock();
                audio.playButton();
                setScreen('OPTIONS');
              }}
            />
          </div>
        )}

        {(screen === 'PLAYING' || screen === 'PAUSED') && (
          <GameplayHud hud={hud} onPause={pauseGame} />
        )}

        {screen === 'PAUSED' && (
          <PauseMenu
            soundOn={save.settings.musicOn || save.settings.sfxOn}
            onResume={resumeGame}
            onRetry={() => startRun(lastModeDaily)}
            onHome={goHome}
            onToggleSound={() => {
              audio.unlock();
              const nextOn = !(save.settings.musicOn || save.settings.sfxOn);
              setSave((prev) => ({
                ...prev,
                settings: { ...prev.settings, musicOn: nextOn, sfxOn: nextOn },
              }));
            }}
          />
        )}

        {screen === 'GAME_OVER' && runSummary && (
          <div className="absolute inset-0 z-20">
            <GameOverScreen
              summary={runSummary}
              isNewBest={isNewBest}
              canContinueAd={canContinueAd}
              doubledCoins={doubledCoins}
              adBusy={adBusy}
              onRetry={() => startRun(lastModeDaily)}
              onContinueAd={() => void handleContinueAd()}
              onDoubleCoinsAd={() => void handleDoubleCoinsAd()}
              onHome={goHome}
              onSaveInitials={(init) => {
                setSave((prev) => {
                  const copy = { ...prev, leaderboard: [...prev.leaderboard] };
                  updateLeaderboard(copy, init, runSummary.distance);
                  return copy;
                });
                enqueueToast('SCORE SAVED!');
              }}
            />
          </div>
        )}

        {screen === 'DAILY_RUN' && (
          <div className="absolute inset-0 z-20">
            <DailyRunScreen
              save={save}
              onBack={goHome}
              onStartDaily={() => startRun(true)}
              onClaimMission={handleClaimMission}
            />
          </div>
        )}

        {screen === 'SHOP' && (
          <div className="absolute inset-0 z-20">
            <ShopScreen
              save={save}
              onBack={goHome}
              onBuyUpgrade={handleBuyUpgrade}
              onSelectCharacter={handleSelectCharacter}
              onSelectCosmetic={handleSelectCosmetic}
            />
          </div>
        )}

        {screen === 'OPTIONS' && (
          <div className="absolute inset-0 z-20">
            <OptionsScreen
              save={save}
              onBack={goHome}
              onToggleSetting={(key) => {
                audio.unlock();
                audio.playButton();
                setSave((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, [key]: !prev.settings[key] },
                }));
              }}
              onResetSave={() => {
                const fresh = resetSave();
                setSave(fresh);
                enqueueToast('SAVE RESET');
              }}
            />
          </div>
        )}

        {/* Queued Achievement / Action Toast */}
        {toastQueue.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-30 pixel-ribbon-gold bg-gold-coin border-4 border-dark-brown-outline px-3 py-1.5 whitespace-nowrap"
          >
            <span className="font-label text-[11px] font-bold text-dark-brown-outline uppercase">
              {toastQueue[0]}
            </span>
          </div>
        )}

        {/* Simulated PortalSDK Rewarded Ad Overlay */}
        {adOverlay.active && (
          <div
            className="absolute inset-0 z-40 bg-dark-brown-outline/90 flex flex-col items-center justify-center px-6 text-center"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="pixel-stone-tablet bg-stone-fill border-4 border-dark-brown-outline p-5 w-full flex flex-col items-center gap-3">
              <span className="font-headline text-[14px] text-dark-brown-outline uppercase">
                REWARDED AD
              </span>
              <span className="font-label text-[12px] font-bold text-cream-fill bg-dark-brown-outline px-3 py-1">
                AD PLAYING... ({adOverlay.sec}S)
              </span>
              <span className="font-body text-[11px] text-dark-brown-outline">
                Reward: {adOverlay.placement === 'continue' ? 'REVIVE + SHIELD' : '2X RUN COINS'}
              </span>
            </div>
          </div>
        )}

        {/* Friendly In-Game Error Fallback */}
        {fatalError && (
          <div
            className="absolute inset-0 z-50 bg-dark-brown-outline/95 flex flex-col items-center justify-center px-6 text-center"
            onClick={() => window.location.reload()}
          >
            <div className="pixel-panel-cream bg-cream-fill border-4 border-dark-brown-outline p-5 flex flex-col items-center gap-3">
              <span className="font-headline text-[14px] text-light-error uppercase">
                SOMETHING WENT WRONG
              </span>
              <button
                type="button"
                className="pixel-sign-wood bg-wood-fill border-4 border-dark-brown-outline px-4 py-2 font-label text-[12px] font-bold text-dark-brown-outline uppercase cursor-pointer"
              >
                TAP TO RESTART
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
