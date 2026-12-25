'use client';

export const PRIORITY_ASSETS: readonly string[] = [
  '/assets/aistudio/hinataspike.webp',
  '/assets/aistudio/little_giant.webp',
  '/assets/aistudio/the_partnership.webp',
  '/assets/aistudio/team.webp',
  '/assets/aistudio/01_karasuno_vs_nekoma_d2ad5be3.webp',
  '/assets/aistudio/02_karasuno_vs_aoba_johsai_2bcab3ef.webp',
  '/assets/aistudio/03_karasuno_vs_shiratorizawa_8f71ed89.webp',
  '/assets/aistudio/04_karasuno_vs_inarizaki_00038768.webp',
  '/assets/aistudio/spark_of_flight_994edd94.webp',
  '/assets/aistudio/king_of_court_clash_515706c0.webp',
  '/assets/aistudio/karasuno-high_0b3b5f3e.webp',
  '/assets/aistudio/birth_of_quick_freak_e36ed78c.webp',
  '/assets/aistudio/fallen_crows_resoar_1cb85940.webp',
  '/assets/aistudio/conquering_shiratorizawa_5e15285b.webp',
  '/assets/aistudio/nationalstage_dumpster_battle_26039ed7.webp',
  '/assets/aistudio/team_celebration_4b6a150d.webp',
  '/assets/aistudio/fly_high_7893a917.webp',
  '/assets/aistudio/guardian_angel_65dfbbfa.webp',
  '/assets/aistudio/read_block_d0a4b55a.webp',
  '/assets/aistudio/team_friendship_e4ab1bb8.webp',
  '/assets/aistudio/hinatas_smile_1561f6b6.webp',
];

export const CHARACTER_PREVIEW_ASSETS: readonly string[] = [
  '/assets/aistudio/hinatapreview.webp',
  '/assets/aistudio/kageyamapreview.webp',
  '/assets/aistudio/tsukiprev.webp',
  '/assets/aistudio/noyaprev.webp',
  '/assets/aistudio/daichiprev.webp',
  '/assets/aistudio/sugaprev.webp',
  '/assets/aistudio/asahiprev.webp',
  '/assets/aistudio/tanakaprev.webp',
  '/assets/aistudio/yamaprev.webp',
  '/assets/aistudio/kuroprev.webp',
  '/assets/aistudio/kenmaprev.webp',
  '/assets/aistudio/yakuprev.webp',
  '/assets/aistudio/levprev.webp',
  '/assets/aistudio/oikawaprev.webp',
  '/assets/aistudio/iwazumiprev.webp',
  '/assets/aistudio/shinjiprev.webp',
];

export const CHARACTER_ARTWORK_ASSETS: readonly string[] = [
  '/assets/aistudio/hinataart.webp',
  '/assets/aistudio/kageyamaart.webp',
  '/assets/aistudio/tsukiart.webp',
  '/assets/aistudio/noyaart.webp',
  '/assets/aistudio/daichiart.webp',
  '/assets/aistudio/sugaart.webp',
  '/assets/aistudio/asahiart.webp',
  '/assets/aistudio/tanakaart.webp',
  '/assets/aistudio/yamaart.webp',
  '/assets/aistudio/kuroart.webp',
  '/assets/aistudio/kenmaart.webp',
  '/assets/aistudio/yakuart.webp',
  '/assets/aistudio/levaart.webp',
  '/assets/aistudio/oikawaart.webp',
  '/assets/aistudio/iwazumiart.webp',
  '/assets/aistudio/shinjiart.webp',
];

const decodedUrls = new Set<string>();
const inflightMap = new Map<string, Promise<boolean>>();
const retainedImages = new Map<string, HTMLImageElement>();
let idleStarted = false;

export function isImageDecoded(src: string): boolean {
  return decodedUrls.has(src);
}

export function getRetainedImage(src: string): HTMLImageElement | null {
  if (!src) return null;
  const img = retainedImages.get(src);
  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    return img;
  }
  return null;
}

export function decodeImageAsset(src: string, retain = true): Promise<boolean> {
  if (typeof window === 'undefined' || !src) return Promise.resolve(false);
  if (decodedUrls.has(src)) return Promise.resolve(true);

  const existing = inflightMap.get(src);
  if (existing) return existing;

  const promise = new Promise<boolean>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finish = (ok: boolean) => {
      inflightMap.delete(src);
      if (ok && img.naturalWidth > 0 && img.naturalHeight > 0) {
        decodedUrls.add(src);
        if (retain) retainedImages.set(src, img);
        resolve(true);
      } else {
        resolve(false);
      }
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(true))
          .catch(() => finish(img.naturalWidth > 0));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = src;
  });

  inflightMap.set(src, promise);
  return promise;
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

function scheduleIdle(cb: () => void): () => void {
  const w = window as IdleWindow;
  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(cb, { timeout: 600 });
    return () => w.cancelIdleCallback?.(id);
  }
  const timer = window.setTimeout(cb, 80);
  return () => window.clearTimeout(timer);
}

export function startIdleAssetPreload(): () => void {
  if (typeof window === 'undefined' || idleStarted) return () => {};
  idleStarted = true;

  let cancelled = false;
  let cancelIdle: (() => void) | null = null;
  const isMobile =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(max-width: 767px)').matches;
  const batchSize = isMobile ? 2 : 4;
  const queue = [
    ...PRIORITY_ASSETS,
    ...CHARACTER_PREVIEW_ASSETS,
    ...CHARACTER_ARTWORK_ASSETS,
  ];
  let cursor = 0;

  const pump = () => {
    if (cancelled || cursor >= queue.length) return;
    const batch = queue.slice(cursor, cursor + batchSize);
    cursor += batchSize;

    const retain = (src: string) =>
      !isMobile || !src.endsWith('art.webp') || src.includes('hinataart');

    Promise.all(batch.map((src) => decodeImageAsset(src, retain(src)))).finally(
      () => {
        if (cancelled || cursor >= queue.length) return;
        cancelIdle = scheduleIdle(pump);
      }
    );
  };

  const startTimer = window.setTimeout(() => {
    cancelIdle = scheduleIdle(pump);
  }, 150);

  return () => {
    cancelled = true;
    window.clearTimeout(startTimer);
    cancelIdle?.();
    idleStarted = false;
  };
}
