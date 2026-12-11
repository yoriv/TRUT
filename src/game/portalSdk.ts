// ============================================================================
// TRUT — PORTAL / AD SDK ADAPTER (STUBS FOR ITCH.IO, CRAZYGAMES, POKI, ETC.)
// Includes promise timeouts, try/catch resilience, and double-invocation locks.
// ============================================================================

export type RewardedPlacement = 'continue' | 'double_coins' | 'daily_chest' | 'start_shield';

type AdOverlayHandler = (active: boolean, placement?: RewardedPlacement, countdown?: number) => void;

const AD_TIMEOUT_MS = 15_000;

function withTimeout<T>(promise: Promise<T>, fallback: T, ms = AD_TIMEOUT_MS): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => window.setTimeout(() => resolve(fallback), ms)),
  ]);
}

class PortalSDKAdapter {
  private initialized = false;
  private adInProgress = false;
  private runsSinceInterstitial = 0;
  private startTimestamp = Date.now();
  private onAdOverlay: AdOverlayHandler | null = null;
  private onAudioMuteChange: ((muted: boolean) => void) | null = null;

  public bindCallbacks(overlayHandler: AdOverlayHandler, audioMuteHandler: (muted: boolean) => void): void {
    this.onAdOverlay = overlayHandler;
    this.onAudioMuteChange = audioMuteHandler;
  }

  public isAdShowing(): boolean {
    return this.adInProgress;
  }

  public async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
    this.startTimestamp = Date.now();
    try {
      // PLUG-IN POINT:
      // - Poki: await withTimeout(PokiSDK.init(), undefined);
      // - CrazyGames: await withTimeout(window.CrazyGames.SDK.init(), undefined);
      // - Playgama Bridge: await withTimeout(bridge.initialize(), undefined);
    } catch {
      // Never block game startup if external SDK fails
    }
  }

  public gameplayStart(): void {
    try {
      // PLUG-IN POINT: PokiSDK.gameplayStart() / CrazyGames.SDK.game.gameplayStart()
    } catch {
      // Ignore portal hook errors
    }
  }

  public gameplayStop(): void {
    try {
      // PLUG-IN POINT: PokiSDK.gameplayStop() / CrazyGames.SDK.game.gameplayStop()
    } catch {
      // Ignore portal hook errors
    }
  }

  public happyTime(): void {
    try {
      // PLUG-IN POINT: PokiSDK.happyTime(0.8) / CrazyGames.SDK.game.happytime()
    } catch {
      // Ignore portal hook errors
    }
  }

  public async showInterstitial(): Promise<void> {
    if (this.adInProgress) return;
    this.runsSinceInterstitial += 1;
    const elapsedMs = Date.now() - this.startTimestamp;
    // Never mid-run, never in the first 2 minutes, and only every 3 runs
    if (elapsedMs < 120_000 || this.runsSinceInterstitial < 3) {
      return;
    }
    this.runsSinceInterstitial = 0;
    this.adInProgress = true;
    this.onAudioMuteChange?.(true);
    try {
      // PLUG-IN POINT: PokiSDK.commercialBreak() / CrazyGames.SDK.ad.requestAd('midgame')
      await withTimeout(new Promise<void>((r) => window.setTimeout(r, 80)), undefined);
    } catch {
      // Safe fallback
    } finally {
      this.adInProgress = false;
      this.onAudioMuteChange?.(false);
    }
  }

  public async showRewarded(placement: RewardedPlacement): Promise<boolean> {
    if (this.adInProgress) return false;
    this.adInProgress = true;
    this.onAudioMuteChange?.(true);

    try {
      const result = await withTimeout(
        (async () => {
          // PLUG-IN POINT: PokiSDK.rewardedBreak() / CrazyGames.SDK.ad.requestAd('rewarded')
          for (let sec = 3; sec >= 1; sec--) {
            this.onAdOverlay?.(true, placement, sec);
            await new Promise((r) => window.setTimeout(r, 1000));
          }
          return true;
        })(),
        false
      );
      return result;
    } catch {
      return false;
    } finally {
      this.adInProgress = false;
      this.onAdOverlay?.(false);
      this.onAudioMuteChange?.(false);
    }
  }
}

export const PortalSDK = new PortalSDKAdapter();
