import { useCallback, useEffect, useState } from 'react';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface OrientationLockable {
  lock?: (orientation: 'portrait' | 'landscape' | 'any') => Promise<void>;
  unlock?: () => void;
}

function getNativeFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export function canUseNativeFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.documentElement as FullscreenElement;
  return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
}

export function useFullscreen() {
  const [nativeFullscreen, setNativeFullscreen] = useState<boolean>(() =>
    Boolean(getNativeFullscreenElement())
  );
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const [isLandscape, setIsLandscape] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(orientation: landscape)').matches;
  });

  const isFullscreen = nativeFullscreen || pseudoFullscreen;

  useEffect(() => {
    const onChange = () => {
      const active = Boolean(getNativeFullscreenElement());
      setNativeFullscreen(active);
      if (!active && !pseudoFullscreen) {
        try {
          (screen.orientation as unknown as OrientationLockable | undefined)?.unlock?.();
        } catch {
          // ignore
        }
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, [pseudoFullscreen]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(orientation: landscape)');
    const onMqChange = (e: MediaQueryListEvent) => setIsLandscape(e.matches);
    setIsLandscape(mq.matches);
    mq.addEventListener('change', onMqChange);
    return () => mq.removeEventListener('change', onMqChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('app-pseudo-fullscreen', pseudoFullscreen);
    if (isFullscreen) {
      document.documentElement.setAttribute('data-fullscreen', 'true');
    } else {
      document.documentElement.removeAttribute('data-fullscreen');
    }
    return () => {
      document.documentElement.classList.remove('app-pseudo-fullscreen');
    };
  }, [pseudoFullscreen, isFullscreen]);

  const lockOrientation = useCallback(async (target: 'portrait' | 'landscape'): Promise<boolean> => {
    if (typeof screen === 'undefined') return false;
    const orientation = screen.orientation as unknown as OrientationLockable | undefined;
    if (!orientation?.lock) return false;
    try {
      await orientation.lock(target);
      return true;
    } catch {
      return false;
    }
  }, []);

  const enterFullscreen = useCallback(
    async (preferredOrientation?: 'portrait' | 'landscape') => {
      const el = document.documentElement as FullscreenElement;
      if (el.requestFullscreen) {
        try {
          await el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
          if (preferredOrientation) {
            await lockOrientation(preferredOrientation);
          }
          return true;
        } catch {
          setPseudoFullscreen(true);
          window.scrollTo(0, 1);
          return false;
        }
      }
      if (el.webkitRequestFullscreen) {
        try {
          await el.webkitRequestFullscreen();
          if (preferredOrientation) {
            await lockOrientation(preferredOrientation);
          }
          return true;
        } catch {
          setPseudoFullscreen(true);
          window.scrollTo(0, 1);
          return false;
        }
      }
      // iOS Safari fallback: immersive pseudo-fullscreen viewport mode
      setPseudoFullscreen(true);
      window.scrollTo(0, 1);
      return false;
    },
    [lockOrientation]
  );

  const exitFullscreen = useCallback(async () => {
    setPseudoFullscreen(false);
    try {
      (screen.orientation as unknown as OrientationLockable | undefined)?.unlock?.();
    } catch {
      // ignore
    }
    const doc = document as FullscreenDocument;
    if (doc.fullscreenElement && doc.exitFullscreen) {
      try {
        await doc.exitFullscreen();
      } catch {
        // ignore
      }
    } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
      try {
        await doc.webkitExitFullscreen();
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  const rotateOrientation = useCallback(async (): Promise<boolean> => {
    const target: 'portrait' | 'landscape' = isLandscape ? 'portrait' : 'landscape';
    if (!getNativeFullscreenElement() && canUseNativeFullscreen()) {
      await enterFullscreen(target);
      return lockOrientation(target);
    }
    return lockOrientation(target);
  }, [isLandscape, enterFullscreen, lockOrientation]);

  return {
    isFullscreen,
    isLandscape,
    pseudoFullscreen,
    toggleFullscreen,
    enterFullscreen,
    exitFullscreen,
    rotateOrientation,
  };
}
