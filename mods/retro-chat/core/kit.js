// Drawing and acting helpers every role shares: gradients, status icons,
// popup menus, dialogs, sounds and the layout options the menus change.

import { image, PathBuilder, Background } from "gpui-kit";
import {
  run,
  openOverlay,
  playSound,
  settings,
  shared,
  setShared,
  layout,
  layoutOptions,
  appHome,
  readTextFile,
  writeTextFile,
  notify,
  checking,
} from "herdr";
import { MOD, SKINS, art, common, skin, uiFont } from "./skin.js";
import { plain, t } from "./i18n.js";
import { safeText } from "./model.js";

// ---- drawing

const RECT = () =>
  PathBuilder.fill().move_to("0%", "0%").line_to("100%", "0%").line_to("100%", "100%").line_to("0%", "100%").close().build();

/** A layer that fills its (relative) parent with a gradient: 180 is top to bottom. */
export function gradient(from, to, angle = 180) {
  return window.paint_path(RECT(), Background.linear_gradient(angle, from, to)).absolute().top(0).left(0).size_full();
}

/** The root of every role: the skin's font, size and text color. */
export function root(S, el) {
  return el.font_family(uiFont(S)).text_size(S.size).text_color(S.text);
}

export function zoom() {
  return Number(settings()?.zoom) || 1;
}

/** A contact's status icon, drawn from the skin's art. */
export function statusIcon(S, state, size = 16) {
  return image(art(S, `status-${state}.svg`)).flex_none().w(size).h(size);
}

/** Whether the skin draws status icons next to names (mIRC-style skins don't). */
export function showsIcons(S) {
  return S.features?.statusIcons !== false;
}

/** A contact's name as the skin writes it: with its nick prefix, if any (`@name`). */
export function nick(S, name, state) {
  const prefix = S.prefix && Object.hasOwn(S.prefix, state) ? S.prefix[state] : "";

  return `${prefix}${name}`;
}

/** How long, in the short form AIM used: 45s, 15m, 2h 5m, 3d. */
export function duration(ms) {
  const m = Math.floor(ms / 60_000);

  if (m < 1) return `${Math.max(0, Math.floor(ms / 1000))}s`;

  if (m < 60) return `${m}m`;

  const h = Math.floor(m / 60);

  if (h < 24) return m % 60 ? `${h}h ${m % 60}m` : `${h}h`;

  return `${Math.floor(h / 24)}d`;
}

/**
 * "(idle 15m)" for a quiet contact, when the skin shows idle time
 * (features.idle); empty otherwise.
 */
export function idleText(S, state, since, now = Date.now()) {
  if (!S.features?.idle || typeof since !== "number" || since > now) return "";

  if (state !== "online" && state !== "away") return "";

  return t("idle", { time: duration(now - since) });
}

/** A control inside a window_drag bar or a window keeps its own presses. */
export function own(el) {
  return el.on_mouse_down("left", (_e, cx) => cx.stop_propagation());
}

/** Where a popup should open: under the element the event hit, in window px. */
export function below(e, height) {
  const pos = e?.position;
  const local = e?.local_position;

  if (!pos || !local) return "pointer";

  return { x: pos.x - local.x, y: pos.y - local.y + height * zoom() };
}

// ---- time

export function clock(ms) {
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, "0");

  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function day(ms) {
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, "0");

  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// ---- sounds

/** A sound's file: the skin's own when it lists the sound in `sounds`, else the shared one. */
function soundFile(S, name) {
  const own = Array.isArray(S.sounds) && S.sounds.includes(name);

  return own ? art(S, `sounds/${name}.mp3`) : common(`sounds/${name}.mp3`);
}

/**
 * Plays one of the mod's sounds unless the person turned sounds off. A skin
 * that lists the sound in `sounds` plays its own (skins/<id>/sounds/).
 */
export function sfx(name) {
  if (checking()) return;

  if (settings()?.sounds?.enabled === false) return;

  try {
    playSound(soundFile(skin(), name));
  } catch {
    // A missing or unplayable file must never break a render.
  }
}

// ---- menus

export const MENU = { row: 22, sep: 7, pad: 3, charW: 6.6, minW: 160 };

function menuSize(items) {
  let h = MENU.pad * 2;
  let longest = 0;
  let keys = 0;

  for (const it of items) {
    if (it.sep) {
      h += MENU.sep;
      continue;
    }

    h += MENU.row;
    longest = Math.max(longest, plain(it.label).length);
    keys = Math.max(keys, (it.shortcut ?? "").length);
  }

  const w = Math.max(MENU.minW, Math.ceil(longest * MENU.charW + (keys ? keys * MENU.charW + 24 : 0) + 56));

  return { w, h };
}

/** Shared key naming the open popup menu: { overlay, owner }. */
export const OPEN_MENU = `${MOD}.menu`;

/**
 * Opens a popup menu (the menu role). items: [{ label, act, checked,
 * disabled, shortcut, sep: true }]. `act` is data, run by perform().
 * `owner` says who opened it, so the menu bar can tell its own menus apart.
 */
export function openMenu(items, at = "pointer", owner = null) {
  const { w, h } = menuSize(items);

  return openOverlay({
    mod: MOD,
    kind: "popup",
    frame: "none",
    width: w,
    height: h,
    at,
    props: { role: "menu", items, owner },
  });
}

/** Opens one of the mod's dialogs as a window you can drag. */
export function openDialog(kind, width = 360) {
  return openOverlay({
    mod: MOD,
    kind: "window",
    frame: "none",
    width,
    key: `${MOD}-${kind}`,
    props: { role: "dialog", kind },
  });
}

/**
 * Does what a menu item says. Menu items carry data, never code:
 * { run: [command, args] }, { option: [key, value] }, { dialog: kind },
 * { nudge: true }, { alertSounds: true }, { skin: id }.
 * Resolves once settings writes are done: a popup must stay open until
 * then, because closing it stops its pending work.
 */
export async function perform(act) {
  if (!act) return;

  if (act.run) run(act.run[0], act.run[1] ?? {});

  if (act.dialog) openDialog(act.dialog);

  if (act.nudge) nudge(act.nudge === true ? null : act.nudge);

  if (act.option) await setOption(act.option[0], act.option[1]);

  if (act.skin) await switchSkin(act.skin);

  if (act.alertSounds) await toggleAlertSounds();
}

// ---- nudges

/** Shakes the given pane's conversation header (or the focused one) and buzzes. */
export function nudge(pane) {
  setShared(`${MOD}.nudge`, { pane: pane ?? null, at: Date.now() });
  sfx("nudge");
}

// ---- layout options

const isObject = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);

/** The values an option may take, from the shown layout's declaration. */
function allowed(key) {
  const decl = layout()?.options?.[key];

  if (!isObject(decl)) return null;

  if (decl.kind === "switch") return [true, false];

  if (decl.kind === "choice" && Array.isArray(decl.choices)) return decl.choices.map((c) => c?.value);

  return null;
}

/**
 * Changes settings.json, then shows a layout (by default the shown one):
 * Herdr doesn't reread the file when a mod writes it, and showing a layout
 * loads its options.
 */
async function editSettings(change, show = shared("layout")) {
  const path = `${appHome()}/settings.json`;
  const raw = await readTextFile(path);
  const data = raw == null ? {} : JSON.parse(raw);

  if (!isObject(data)) throw new Error("settings.json is not an object");

  change(data);

  await writeTextFile(path, `${JSON.stringify(data, null, 2)}\n`, raw);

  if (typeof show === "string") run("layout.switch", { name: show });
}

/**
 * Sets one of the shown layout's options, as Settings > Look would: in
 * settings.json under layouts.<layout>.<key>. Only declared keys and values.
 */
export async function setOption(key, value) {
  const name = shared("layout");
  const values = allowed(key);

  if (typeof name !== "string" || !values || !values.includes(value)) return;

  if (layoutOptions()?.[key] === value) return;

  try {
    await editSettings((data) => {
      const all = isObject(data.layouts) ? data.layouts : {};
      const mine = isObject(all[name]) ? all[name] : {};

      data.layouts = { ...all, [name]: { ...mine, [key]: value } };
    });
  } catch (err) {
    notify({ title: t("settingsError"), body: t("settingsErrorBody", { reason: safeText(err?.message ?? err).replace(/[.\s]+$/, "") }), level: "error" });
  }
}

// ---- skins

// The options every skin's layout declares, carried along when switching.
const CARRIED = ["language", "group_by", "contact_alerts"];

/**
 * Shows another skin: its layout, with this layout's language, grouping and
 * alerts copied over in the same settings.json write, so they stay put.
 */
export async function switchSkin(id) {
  if (!Object.hasOwn(SKINS, id) || skin().id === id) return;

  const from = shared("layout");
  const to = SKINS[id].layout;
  const now = layoutOptions() ?? {};

  try {
    await editSettings((data) => {
      const all = isObject(data.layouts) ? data.layouts : {};
      const mine = isObject(all[to]) ? { ...all[to] } : {};

      for (const key of CARRIED) {
        if (Object.hasOwn(now, key)) mine[key] = now[key];
      }

      const next = { ...all, [to]: mine };

      // Herdr's alert sounds are global: the sounds they replaced move along,
      // so turning retro sounds off from the new skin can put them back.
      if (typeof from === "string" && isObject(all[from]) && isObject(all[from].prev_sounds)) {
        const { prev_sounds: prev, ...rest } = all[from];

        mine.prev_sounds = prev;
        next[from] = rest;
      }

      // Retro alert sounds follow the skin: the new one may bring its own.
      if (isObject(data.sounds) && ALERT_KEYS.every((k) => ourAlertSound(data.sounds[k]))) {
        data.sounds = { ...data.sounds, ...alertSounds(SKINS[id]) };
      }

      data.layouts = next;
    }, to);
  } catch (err) {
    notify({ title: t("settingsError"), body: t("settingsErrorBody", { reason: safeText(err?.message ?? err).replace(/[.\s]+$/, "") }), level: "error" });

    // Still show the skin: only the carried options were lost.
    if (from !== to) run("layout.switch", { name: to });
  }
}

/** The skin after the shown one, in menu order. */
export function nextSkinId() {
  const ids = Object.keys(SKINS);

  return ids[(ids.indexOf(skin().id) + 1) % ids.length];
}

// ---- Herdr's own alert sounds

const ALERT_NAMES = { done: "message", blocked: "nudge" };
const ALERT_KEYS = Object.keys(ALERT_NAMES);

/** The files Herdr's alerts play with retro sounds on: the skin's own where it brings them. */
function alertSounds(S) {
  return Object.fromEntries(ALERT_KEYS.map((k) => [k, soundFile(S, ALERT_NAMES[k])]));
}

/** Whether a settings.json sound is one of ours, the shared one or any skin's. */
function ourAlertSound(v) {
  return ALERT_KEYS.some((k) => Object.values(SKINS).some((S) => soundFile(S, ALERT_NAMES[k]) === v));
}

// A sound path worth putting back: plain text, no climbing out of folders.
const soundPath = (v) => typeof v === "string" && v.length < 1024 && !/[\p{Cc}]/u.test(v) && !v.split(/[\\/]/).includes("..");

export function alertSoundsOn() {
  const s = settings()?.sounds;

  return ALERT_KEYS.every((k) => ourAlertSound(s?.[k]));
}

/**
 * Points Herdr's done and blocked sounds at ours, or back to what they were.
 * What they were is kept in the same settings.json write, under this
 * layout's `prev_sounds`, so it can't be swapped by anything else.
 */
export async function toggleAlertSounds() {
  const name = shared("layout");

  if (typeof name !== "string") return;

  try {
    await editSettings((data) => {
      const sounds = isObject(data.sounds) ? { ...data.sounds } : {};
      const all = isObject(data.layouts) ? data.layouts : {};
      const mine = isObject(all[name]) ? { ...all[name] } : {};
      const on = ALERT_KEYS.every((k) => ourAlertSound(sounds[k]));
      const ours = alertSounds(skin());

      if (on) {
        const prev = isObject(mine.prev_sounds) ? mine.prev_sounds : {};

        for (const k of ALERT_KEYS) {
          if (soundPath(prev[k])) sounds[k] = prev[k];
          else delete sounds[k];
        }

        delete mine.prev_sounds;
      } else {
        const prev = {};

        for (const k of ALERT_KEYS) {
          if (soundPath(sounds[k]) && !ourAlertSound(sounds[k])) prev[k] = sounds[k];

          sounds[k] = ours[k];
        }

        mine.prev_sounds = prev;
      }

      data.sounds = sounds;
      data.layouts = { ...all, [name]: mine };
    });
  } catch (err) {
    notify({ title: t("settingsError"), body: t("settingsErrorBody", { reason: safeText(err?.message ?? err).replace(/[.\s]+$/, "") }), level: "error" });
  }
}
