// The skin registry. The layout's `skin` option picks one; every role reads
// it in render, so changing the option restyles the window at once.

import { layoutOptions, fonts } from "herdr";
import msn7 from "../skins/msn7/skin.js";
import wlm85 from "../skins/wlm85/skin.js";

export const SKINS = { msn7, wlm85 };
export const SKIN_IDS = Object.keys(SKINS);

export const ASSETS = "mods/retro-chat";

let fontCache = null;

function installed(family) {
  if (!fontCache) {
    try {
      fontCache = new Set(fonts());
    } catch {
      fontCache = new Set();
    }
  }

  return fontCache.has(family);
}

export function skin() {
  const id = layoutOptions()?.skin;

  return SKINS[id] ?? SKINS.msn7;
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
