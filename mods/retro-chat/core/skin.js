// The skin registry. Every skin is its own layout (retro-chat-<id>), built
// by scripts/build.py; the shown layout's name says which skin to draw.

import { fonts, shared } from "herdr";
import { SKINS } from "../skins/index.js";

export { SKINS };
export const SKIN_IDS = Object.keys(SKINS);
export const DEFAULT_SKIN = SKIN_IDS[0];

export const MOD = "retro-chat";
export const ASSETS = `mods/${MOD}`;

const FONT_RETRY_MS = 30_000;

let fontCache = null;
let fontCheckedAt = 0;

// Bundled fonts can load after the first look, so a miss is asked again later.
function installed(family) {
  const stale = !fontCache || (!fontCache.has(family) && Date.now() - fontCheckedAt > FONT_RETRY_MS);

  if (stale) {
    try {
      fontCache = new Set(fonts());
    } catch {
      fontCache = new Set();
    }

    fontCheckedAt = Date.now();
  }

  return fontCache.has(family);
}

/**
 * The skin a layout name stands for: retro-chat-<id>, or a copy of one
 * (retro-chat-<id>-copy). The longest matching id wins.
 */
export function skinOf(layoutName) {
  if (typeof layoutName !== "string") return null;

  let best = null;

  for (const id of SKIN_IDS) {
    const name = SKINS[id].layout;
    const match = layoutName === name || layoutName.startsWith(`${name}-`);

    if (match && (!best || name.length > best.layout.length)) best = SKINS[id];
  }

  return best;
}

/** The shown layout's skin (the first one for a layout that isn't ours). */
export function skin() {
  return skinOf(shared("layout")) ?? SKINS[DEFAULT_SKIN];
}

/** The skin's UI font, or its fallback when the machine lacks it. */
export function uiFont(S) {
  if (!S.fallbackFont || installed(S.font)) return S.font;

  return S.fallbackFont;
}

/** A path to one of the skin's own files. */
export function art(S, file) {
  return `${ASSETS}/skins/${S.id}/${file}`;
}

/** A path to one of the mod's shared files. */
export function common(file) {
  return `${ASSETS}/${file}`;
}
