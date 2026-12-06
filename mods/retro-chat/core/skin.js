// The skin registry. The layout's `skin` option picks one; every role reads
// it in render, so changing the option restyles the window at once.

import { layoutOptions, fonts } from "herdr";
import msn7 from "../skins/msn7/skin.js";
import wlm85 from "../skins/wlm85/skin.js";

export const SKINS = { msn7, wlm85 };
export const SKIN_IDS = Object.keys(SKINS);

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

export function skin() {
  const id = layoutOptions()?.skin;

  return typeof id === "string" && Object.hasOwn(SKINS, id) ? SKINS[id] : SKINS.msn7;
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
