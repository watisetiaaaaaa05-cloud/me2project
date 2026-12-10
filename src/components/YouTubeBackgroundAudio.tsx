import React, { useEffect, useRef } from 'react';
import { extractYouTubeVideoId } from '../utils/ambientMusic';

interface YouTubeBackgroundAudioProps {
  url?: string;
  isPlaying: boolean;
  title?: string;
  onFallbackAudio?: () => void;
}

interface YTPlayerInstance {
  playVideo?: () => void;
  pauseVideo?: () => void;
  mute?: () => void;
  unMute?: () => void;
  setVolume?: (volume: number) => void;
  loadVideoById?: (videoId: string) => void;
  destroy?: () => void;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement | string,
    options: {
      width?: number | string;
      height?: number | string;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
    __m2pYtApiCallbacks?: Array<() => void>;
  }
}

function loadYouTubeIframeApi(): Promise<YTGlobal | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }

  return new Promise((resolve) => {
    if (!window.__m2pYtApiCallbacks) {
      window.__m2pYtApiCallbacks = [];
    }
    window.__m2pYtApiCallbacks.push(() => resolve(window.YT || null));

    const prevHandler = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevHandler === 'function' && prevHandler !== window.onYouTubeIframeAPIReady) {
        try {
          prevHandler();
        } catch {
          // Ignore prior handler errors
        }
      }
      const cbs = window.__m2pYtApiCallbacks || [];
      window.__m2pYtApiCallbacks = [];
      cbs.forEach((cb) => cb());
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        const cbs = window.__m2pYtApiCallbacks || [];
        window.__m2pYtApiCallbacks = [];
        cbs.forEach((cb) => cb());
      };
      document.head.appendChild(script);
    }

    // Safety timeout in case script cannot load in restricted offline environments
    window.setTimeout(() => {
      if (!window.YT || typeof window.YT.Player !== 'function') {
        const cbs = window.__m2pYtApiCallbacks || [];
        window.__m2pYtApiCallbacks = [];
        cbs.forEach((cb) => cb());
      }
    }, 5000);
  });
}

export const YouTubeBackgroundAudio: React.FC<YouTubeBackgroundAudioProps> = ({
  url,
  isPlaying,
  title = 'Lagu Latar Undangan YouTube',
  onFallbackAudio,
}) => {
  const videoId = extractYouTubeVideoId(url);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const playerReadyRef = useRef(false);
  const isPlayingRef = useRef(isPlaying);
  const playbackConfirmedRef = useRef(false);
  const fallbackTimerRef = useRef<number | null>(null);
  const onFallbackRef = useRef(onFallbackAudio);

  isPlayingRef.current = isPlaying;
  onFallbackRef.current = onFallbackAudio;

  useEffect(() => {
    const clearFallbackTimer = () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };

    if (!videoId || !hostRef.current) {
      playerReadyRef.current = false;
      playerRef.current?.destroy?.();
      playerRef.current = null;
      return;
    }

    let cancelled = false;
    playerReadyRef.current = false;
    playbackConfirmedRef.current = false;

    const mountHost = hostRef.current;
    mountHost.innerHTML = '';
    const innerEl = document.createElement('div');
    mountHost.appendChild(innerEl);

    void loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !YT || typeof YT.Player !== 'function') {
        if (!cancelled && isPlayingRef.current) {
          onFallbackRef.current?.();
        }
        return;
      }

      try {
        playerRef.current = new YT.Player(innerEl, {
          width: 200,
          height: 200,
          videoId,
          playerVars: {
            autoplay: isPlayingRef.current ? 1 : 0,
            loop: 1,
            playlist: videoId,
            playsinline: 1,
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (ev) => {
              if (cancelled) return;
              playerReadyRef.current = true;
              if (isPlayingRef.current) {
                try {
                  ev.target.unMute?.();
                  ev.target.setVolume?.(85);
                  ev.target.playVideo?.();
                } catch {
                  onFallbackRef.current?.();
                }
              }
            },
            onStateChange: (ev) => {
              if (cancelled) return;
              // 1 = PLAYING, 3 = BUFFERING
              if (ev.data === 1 || ev.data === 3) {
                playbackConfirmedRef.current = true;
                clearFallbackTimer();
              }
              // 0 = ENDED -> loop fallback
              if (ev.data === 0 && isPlayingRef.current) {
                ev.target.playVideo?.();
              }
            },
            onError: () => {
              if (!cancelled && isPlayingRef.current) {
                clearFallbackTimer();
                onFallbackRef.current?.();
              }
            },
          },
        });
      } catch {
        if (!cancelled && isPlayingRef.current) {
          onFallbackRef.current?.();
        }
      }
    });

    return () => {
      cancelled = true;
      clearFallbackTimer();
      playerReadyRef.current = false;
      try {
        playerRef.current?.destroy?.();
      } catch {
        // Safe cleanup
      }
      playerRef.current = null;
    };
  }, [videoId]);

  useEffect(() => {
    if (!videoId) return;

    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }

    if (isPlaying) {
      playbackConfirmedRef.current = false;
      if (playerReadyRef.current && playerRef.current) {
        try {
          playerRef.current.unMute?.();
          playerRef.current.setVolume?.(85);
          playerRef.current.playVideo?.();
        } catch {
          onFallbackRef.current?.();
        }
      }
      fallbackTimerRef.current = window.setTimeout(() => {
        if (isPlayingRef.current && !playbackConfirmedRef.current) {
          onFallbackRef.current?.();
        }
      }, 3800);
    } else if (playerReadyRef.current && playerRef.current) {
      try {
        playerRef.current.pauseVideo?.();
      } catch {
        // Safe pause
      }
    }

    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, [isPlaying, videoId]);

  if (!videoId) return null;

  return (
    <div
      ref={hostRef}
      aria-label={title}
      aria-hidden="true"
      className="pointer-events-none fixed right-0 bottom-0 h-[200px] w-[200px] overflow-hidden"
      style={{
        clipPath: 'inset(100%)',
        WebkitClipPath: 'inset(100%)',
      }}
    />
  );
};
