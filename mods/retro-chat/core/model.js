// Herdr's world as a contact list. Every agent is a contact whose status
// follows its state; terminals that aren't agents are offline contacts.
//
//   blocked  -> "blocked" (needs you; the row flashes)
//   done     -> "done"    (a new message you haven't read)
//   working  -> "busy"
//   idle     -> "online", or "away" after a while without news

import { agents, panes, spaces } from "herdr";

export const AWAY_AFTER_MS = 15 * 60 * 1000;

const URGENCY = { blocked: 0, done: 1, busy: 2, online: 3, away: 4, offline: 5 };

/**
 * Text a program controls (titles, names) without control or format
 * characters, so bidi overrides and zero-width tricks can't reshape the row.
 */
export function safeText(s) {
  return String(s ?? "").replace(/[\p{Cc}\p{Cf}]/gu, "");
}

/** Drops a leading status glyph from a terminal title, as Herdr's own lists do. */
export function cleanTitle(s) {
  return safeText(s)
    .replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "")
    .replace(/^\[ [!.] \] /, "")
    .trim();
}

export function stateOf(status, since, now = Date.now()) {
  if (status === "blocked") return "blocked";

  if (status === "done") return "done";

  if (status === "working") return "busy";

  if (status === "idle" && since && now - since > AWAY_AFTER_MS) return "away";

  if (status === "idle") return "online";

  return "offline";
}

function tabIndex() {
  const byTab = new Map();

  for (const s of spaces()) {
    for (const tab of s.tabs) byTab.set(tab.id, { tab, space: s });
  }

  return byTab;
}

/** What a contact shows after its name: its live title when that says something. */
function personalMessage(title, program, address) {
  const live = cleanTitle(title);

  if (!live) return "";

  const lower = live.toLowerCase();
  const isPath = /^[~/]|^[A-Za-z]:\\/.test(live);
  const echoes = lower === (program?.name ?? "").toLowerCase() || lower === (program?.key ?? "") || live === address;

  return isPath || echoes ? "" : live;
}

function displayName(paneName, tab, program, app) {
  if (paneName) return safeText(paneName);

  if (tab?.named) return safeText(tab.name);

  return safeText(program?.name || app || "Agent");
}

/** The name a pane's contact goes by, the same everywhere it shows. */
export function paneContactName(paneName, tabId, program, app) {
  return displayName(paneName, tabIndex().get(tabId)?.tab, program, app);
}

/** Every contact: agents first, then plain terminals as offline contacts. */
export function contacts(now = Date.now()) {
  const byTab = tabIndex();
  const list = [];
  const agentPanes = new Set();

  for (const a of agents()) {
    agentPanes.add(a.pane);

    const where = byTab.get(a.tab);

    list.push({
      kind: "agent",
      key: a.address,
      address: a.address,
      pane: a.pane,
      tab: a.tab,
      space: a.space,
      spaceName: a.space_name,
      name: displayName(a.pane_name, where?.tab, a.program, a.app),
      message: personalMessage(a.title, a.program, a.address),
      state: stateOf(a.status, a.since, now),
      since: a.since,
      program: a.program,
      focused: a.focused,
      pinned: a.pinned,
    });
  }

  for (const p of panes()) {
    if (!p.terminal || agentPanes.has(p.pane)) continue;

    const where = byTab.get(p.tab);

    list.push({
      kind: "terminal",
      key: `pane:${p.pane}`,
      address: p.terminal,
      pane: p.pane,
      tab: p.tab,
      space: where?.space.id ?? null,
      spaceName: where?.space.name ?? "",
      name: displayName(p.name, null, p.program, null),
      message: personalMessage(p.title, p.program, p.terminal),
      state: "offline",
      since: null,
      program: p.program,
      focused: p.focused,
      pinned: false,
    });
  }

  return list;
}

export function byUrgency(a, b) {
  if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;

  return URGENCY[a.state] - URGENCY[b.state];
}

/**
 * The list's groups. By space: one group per space with its agents, then
 * every plain terminal under Offline. By status: Needs you, Online, Offline.
 */
export function groups(list, by, labels) {
  const agentsOnly = list.filter((c) => c.kind === "agent");
  const offline = list.filter((c) => c.kind !== "agent");
  const out = [];

  if (by === "status") {
    const needs = agentsOnly.filter((c) => c.state === "blocked");
    const online = agentsOnly.filter((c) => c.state !== "blocked").sort(byUrgency);

    if (needs.length) out.push({ id: "status:needs", title: labels.needs, contacts: needs, online: needs.length });

    out.push({ id: "status:online", title: labels.online, contacts: online, online: online.length });
  } else {
    for (const s of spaces()) {
      const mine = agentsOnly.filter((c) => c.space === s.id).sort(byUrgency);

      if (!mine.length) continue;

      out.push({ id: `space:${s.id}`, title: s.name, contacts: mine, online: mine.length, space: s.id, active: s.active });
    }
  }

  out.push({ id: "offline", title: labels.offline, contacts: offline, online: 0, offline: true });

  return out;
}

/** The most urgent state among the given contacts, as the "me" picture shows it. */
export function overall(list) {
  let best = "online";

  for (const c of list) {
    if (c.kind === "agent" && URGENCY[c.state] < URGENCY[best]) best = c.state;
  }

  return best;
}
