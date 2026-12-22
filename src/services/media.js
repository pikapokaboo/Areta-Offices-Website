// Website images: resizing uploads, and showing stored ones.
//
// An image "src" is one of:
//   - a normal URL or path, e.g. /images/lobby.jpg (built-in photos)
//   - a data: URL (uploads in demo mode, kept in localStorage)
//   - "media:<id>" (uploads in Firebase mode, stored in the Firestore `media`
//     collection, because Firebase Storage needs the paid Blaze plan)
// useImageSrc() turns any of these into something an <img> can show.

import { useEffect, useSyncExternalStore } from 'react';
import { backend, trackSave, useStore } from './store';
import { getState } from './state';
import { IMAGE_SLOTS } from '../data/seed';

const MEDIA_PREFIX = 'media:';
export const isStoredMedia = (src) => typeof src === 'string' && src.startsWith(MEDIA_PREFIX);
export const mediaId = (src) => src.slice(MEDIA_PREFIX.length);
export const mediaSrc = (id) => MEDIA_PREFIX + id;

/**
 * Built-in photos are saved with the path they had where they were saved, e.g.
 * "/images/lobby.jpg" from the real site. The GitHub Pages demo lives in a sub-folder
 * (/Areta-Offices-Website/), so re-point any "…/images/…" path at this build's folder.
 */
export function publicPath(src) {
  if (typeof src !== 'string') return src;
  const m = src.match(/^\/(?:[^/]+\/)*?images\/(.+)$/);
  return m ? `${import.meta.env.BASE_URL}images/${m[1]}` : src;
}

// ── Loading stored images ────────────────────────────────────────────────
const cache = new Map(); // id -> data URL, or null while loading / if missing
const listeners = new Set();
const notify = () => listeners.forEach((l) => l());

function load(id) {
  if (cache.has(id)) return;
  cache.set(id, null);
  backend()
    .then((b) => b.loadMedia(id))
    .then((data) => {
      cache.set(id, data ?? null);
      notify();
    })
    .catch((e) => console.warn('[media] could not load', id, e));
}

/** Seed the cache right after an upload, so the new image shows without a round trip. */
export function rememberMedia(id, data) {
  cache.set(id, data);
  notify();
}

function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Resolves any image src to something displayable. Returns null while a stored image loads. */
export function useImageSrc(src) {
  const stored = isStoredMedia(src);
  const id = stored ? mediaId(src) : null;
  useEffect(() => {
    if (id) load(id);
  }, [id]);
  const data = useSyncExternalStore(subscribe, () => (id ? cache.get(id) ?? null : null));
  return stored ? data : publicPath(src);
}

/** The current photo for one of the IMAGE_SLOTS (e.g. 'homeHero'), resolved. */
export function useSiteImage(key) {
  const override = useStore((s) => s.site?.images?.[key]);
  const fallback = IMAGE_SLOTS.find((s) => s.key === key)?.src;
  return useImageSrc(override || fallback);
}

// ── Preparing uploads ────────────────────────────────────────────────────
function readImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`“${file.name}” isn’t an image this browser can open. Try a JPG or PNG.`));
    };
    img.src = url;
  });
}

/**
 * Shrinks an image file to a JPEG data URL under `maxBytes`.
 * Transparent areas (e.g. in PNG logos) become white.
 */
export async function compressImage(file, { maxSide = 1600, maxBytes = 700_000 } = {}) {
  if (!file.type.startsWith('image/')) throw new Error(`“${file.name}” isn’t an image.`);
  const { img, url } = await readImage(file);
  try {
    let side = maxSide;
    for (let attempt = 0; attempt < 6; attempt++) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * scale);
      const h = Math.round(img.naturalHeight * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      for (const quality of [0.82, 0.72, 0.6]) {
        const data = canvas.toDataURL('image/jpeg', quality);
        if (data.length <= maxBytes) return { data, width: w, height: h };
      }
      side = Math.round(side * 0.75);
    }
    throw new Error(`“${file.name}” is too detailed to fit. Try a smaller image.`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ── Upload & clean-up ────────────────────────────────────────────────────
/** Compresses and stores an image file. Returns the src to save (e.g. in the gallery). */
export function uploadImage(file, options) {
  return trackSave(
    (async () => {
      const img = await compressImage(file, options);
      const { src, id } = await (await backend()).saveImage({ ...img, name: file.name });
      if (id) rememberMedia(id, img.data);
      return src;
    })(),
    () => true,
  );
}

/**
 * Deletes a stored upload once nothing on the site uses it any more.
 * Pass the site data as it is *after* the change (state may not have caught up yet).
 */
export async function releaseImage(src, site = getState().site) {
  if (!isStoredMedia(src)) return;
  const inUse = [
    ...Object.values(site?.images ?? {}),
    ...(site?.gallery ?? []).map((g) => g.src),
    ...(site?.clients ?? []).map((c) => c.logo),
    ...(getState().rooms ?? []).map((r) => r.image),
  ];
  if (inUse.includes(src)) return;
  try {
    await (await backend()).deleteMedia(mediaId(src));
    cache.delete(mediaId(src));
  } catch (e) {
    console.warn('[media] could not delete', src, e);
  }
}
