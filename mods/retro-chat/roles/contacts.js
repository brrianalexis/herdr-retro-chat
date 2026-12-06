// The contact list: your picture and status at the top, then your agents
// as contacts in groups (by space, or by status), plain terminals under
// Offline, and the banner at the bottom. Clicking a contact opens its
// conversation; right-clicking offers pin, rename, nudge and close.
//
// It also says when a contact signs in or out (an agent starts or exits):
// a pop-up and a sound, unless the layout's "Sign-in alerts" is off.

import { div, image, svg } from "gpui-kit";
import { h_flex, v_flex, InputState, Input } from "gpui-base";
import {
  run,
  spaces,
  home,
  layoutOptions,
  setAgentOrder,
  notify,
  checking,
  window as appWindow,
} from "herdr";
import { skin, art, common, uiFont } from "../core/skin.js";
import { t } from "../core/i18n.js";
import { contacts, groups, overall } from "../core/model.js";
import { gradient, root, statusIcon, openMenu, sfx, nick, idleText, showsIcons } from "../core/kit.js";

const FRAME_STATE = { online: "online", busy: "busy", away: "away", blocked: "blocked", done: "online", offline: "offline" };

// More contacts than this signing in or out at once get one summary pop-up.
const ALERT_LIMIT = 3;

const STATE_LABEL = { online: "online", busy: "busy", away: "away", blocked: "blocked", done: "done", offline: "offline" };

/** The person's name as the list shows it: their home folder's. */
export function userName() {
  const h = String(home() ?? "");
  const base = h.split(/[\\/]/).filter(Boolean).pop() ?? "";

  return base || "Me";
}

/** Opens a contact's conversation: agents through agent.focus, terminals by place. */
export function openContact(c) {
  if (c.kind === "agent") {
    run("agent.focus", { terminal: c.address });

    return;
  }

  if (c.space) run("space.select", { id: c.space });

  if (c.tab) run("tab.select", { id: c.tab });

  run("pane.focus", { pane: c.pane });
}

/** A contact's right-click menu: open, pin, rename, nudge, close. */
export function contactMenu(c) {
  const items = [{ label: t("open"), act: c.kind === "agent" ? { run: ["agent.focus", { terminal: c.address }] } : { run: ["pane.focus", { pane: c.pane }] } }];

  if (c.kind === "agent") {
    items.push({ label: c.pinned ? t("unpin") : t("pin"), act: { run: ["terminal.pin", { terminal: c.address, pinned: !c.pinned }] } });
  }

  items.push(
    { label: t("rename"), act: { run: ["pane.rename", { pane: c.pane }] } },
    { label: t("nudge"), act: { nudge: c.pane } },
    { sep: true },
    { label: t("closePane"), act: { run: ["pane.close", { pane: c.pane }] } },
  );

  return items;
}

export default class Contacts {
  init(_p, cx) {
    this.seen = null;
    this.query = "";
    this.folds = this.loadFolds();

    // Created up front: switching to a skin with a search box happens in render.
    this.search = InputState.new({ placeholder: t("searchPlaceholder") });
    this.search.on("change", (_e, cx) => {
      this.query = this.search.value().trim().toLowerCase();
      cx.notify();
    });

    // Idle agents turn "away" with time, and nothing else re-renders then.
    cx.timer.every(60_000, (cx) => {
      if (appWindow()?.visible) cx.notify();
    });
  }

  close() {
    this.search?.release();
  }

  loadFolds() {
    try {
      const v = JSON.parse(localStorage.getItem("folds") ?? "{}");

      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  }

  toggleFold(id, folded) {
    this.folds = { ...this.folds, [id]: !folded };
    localStorage.setItem("folds", JSON.stringify(this.folds));
  }

  isFolded(g) {
    if (Object.hasOwn(this.folds, g.id)) return this.folds[g.id] === true;

    return Boolean(g.offline);
  }

  /**
   * Pop-ups and sounds for agents that appeared or went away since last time.
   * A few get one pop-up each; a crowd (a whole space opening) gets one.
   */
  announce(list, S) {
    const now = new Map(list.filter((c) => c.kind === "agent").map((c) => [c.address, c]));
    const before = this.seen;

    // Recorded first, so a failing pop-up can't make the next render repeat it.
    this.seen = now;

    if (before === null || checking()) return;

    const joined = [...now.values()].filter((c) => !before.has(c.address));
    const left = [...before.values()].filter((c) => !now.has(c.address));

    if (layoutOptions()?.contact_alerts === false) return;

    this.say(joined, S, "online");
    this.say(left, S, "offline");

    if (joined.length) sfx("online");
    else if (left.length) sfx("offline");
  }

  say(who, S, state) {
    const signedIn = state === "online";
    const icon = art(S, `status-${state}.svg`);
    const timeout = signedIn ? 6000 : 4000;

    if (who.length > ALERT_LIMIT) {
      notify({ title: t(signedIn ? "signedInMany" : "signedOutMany", { n: who.length }), body: "", icon, level: "info", timeout });

      return;
    }

    for (const c of who) {
      const action = signedIn ? { name: "agent.focus", args: { terminal: c.address } } : undefined;

      notify({ title: c.name, body: t(signedIn ? "signedIn" : "signedOut"), icon, level: "info", timeout, action });
    }
  }

  header(S, list) {
    const h = S.header;
    const me = overall(list);
    const active = spaces().find((s) => s.active);
    const message = active ? [active.name, active.branch].filter(Boolean).join(" · ") : "";
    const unread = list.filter((c) => c.state === "done");

    const picture = div()
      .relative()
      .flex_none()
      .w(70)
      .h(70)
      .child(image(art(S, "avatar-default.svg")).absolute().top(5).left(5).w(60).h(60))
      .child(image(art(S, `avatar-frame-${FRAME_STATE[me]}.svg`)).absolute().top(0).left(0).w(70).h(70));

    const nameRow = h_flex()
      .gap(4)
      .items_center()
      .min_w(0)
      .child(div().flex_none().font_weight(700).text_size(S.size + 2).text_color(h.name).child(userName()))
      .child(div().flex_none().text_color(h.status).child(`(${t(STATE_LABEL[me])})`));

    const messageRow = div()
      .min_w(0)
      .truncate()
      .text_color(message ? h.status : S.muted)
      .child(message || t("personalPlaceholder"));

    const mailRow = h_flex()
      .id("unread")
      .gap(4)
      .items_center()
      .text_color(S.link)
      .cursor_pointer()
      .tooltip(t("unread"))
      .on_click(() => {
        if (unread[0]) openContact(unread[0]);
      })
      .child(image(art(S, "status-done.svg")).w(16).h(16))
      .child(`(${unread.length})`);

    return h_flex()
      .relative()
      .flex_none()
      .w_full()
      .p(8)
      .gap(8)
      .items_center()
      .border_b(1)
      .border_color(h.border)
      .child(gradient(h.from, h.to))
      .child(picture)
      .child(v_flex().relative().flex_1().min_w(0).gap(3).child(nameRow).child(messageRow).child(mailRow));
  }

  searchRow(S) {
    const s = S.search;

    return h_flex()
      .flex_none()
      .w_full()
      .px(8)
      .py(6)
      .gap(6)
      .items_center()
      .bg(S.header.to)
      .border_b(1)
      .border_color(S.header.border)
      .child(
        h_flex()
          .flex_1()
          .min_w(0)
          .h(22)
          .px(6)
          .gap(4)
          .items_center()
          .bg(s.bg)
          .border_1()
          .border_color(s.border)
          .rounded(s.radius)
          .child(div().flex_1().min_w(0).text_color(s.text).child(Input.new(this.search)))
          .child(svg(common("glyph-search.svg")).flex_none().w(12).h(12).text_color(s.placeholder)),
      );
  }

  row(S, c) {
    const L = S.list;
    let el = h_flex()
      .id(`c-${c.key}`)
      .relative()
      .flex_none()
      .w_full()
      .h(L.rowHeight)
      .pl(20)
      .pr(6)
      .gap(5)
      .items_center()
      .rounded(L.radius)
      .border_1()
      .border_color(c.focused ? L.selectedBorder : "#00000000")
      .when(c.focused, (x) => x.bg(L.selected))
      .when(!c.focused, (x) => x.hover((s) => s.bg(L.hover).border_color(L.hoverBorder)))
      .cursor_pointer()
      .on_click(() => openContact(c))
      .on_mouse_down("right", (_e, cx) => {
        cx.stop_propagation();
        openMenu(contactMenu(c));
      });

    if (c.state === "blocked") {
      el = el.child(div().absolute().top(0).left(0).size_full().rounded(L.radius).bg(L.blocked).loop("opacity", { from: 0.15, to: 1, period: 900 }));
    }

    const idle = idleText(S, c.state, c.since);

    const text = h_flex()
      .relative()
      .flex_1()
      .min_w(0)
      .gap(0)
      .child(div().flex_none().max_w(180).truncate().text_color(c.kind === "agent" ? S.text : S.muted).child(nick(S, c.name, c.state)))
      .when(Boolean(idle), (x) => x.child(div().flex_none().pl(4).text_color(S.muted).child(idle)))
      .when(Boolean(c.message), (x) => x.child(div().flex_1().min_w(0).truncate().text_color(S.muted).child(` - ${c.message}`)));

    if (showsIcons(S)) el = el.child(div().relative().flex_none().child(statusIcon(S, c.state)));

    return el.child(text);
  }

  group(S, g) {
    const folded = this.isFolded(g);
    const count = g.offline ? `(${g.contacts.length})` : `(${g.online})`;

    const head = h_flex()
      .id(`g-${g.id}`)
      .flex_none()
      .w_full()
      .h(S.list.rowHeight)
      .px(4)
      .gap(5)
      .items_center()
      .cursor_pointer()
      .on_click((_e, cx) => {
        this.toggleFold(g.id, folded);
        cx.notify();
      })
      .child(image(art(S, folded ? "group-closed.svg" : "group-open.svg")).flex_none().w(12).h(12))
      .child(div().flex_none().max_w(200).truncate().font_weight(700).text_color(S.list.group).child(g.title))
      .child(div().flex_none().text_color(S.list.groupCount).child(count));

    let col = v_flex().w_full().flex_none().gap(1).child(head);

    if (!folded) col = col.children(g.contacts.map((c) => this.row(S, c)));

    return col;
  }

  list(S, list) {
    const by = layoutOptions()?.group_by === "status" ? "status" : "space";
    // Only a skin with a search box filters: its query must not linger in one without.
    const q = S.search ? this.query : "";
    const shown = q
      ? list.filter((c) => [c.name, c.message, c.spaceName].some((s) => String(s ?? "").toLowerCase().includes(q)))
      : list;
    const gs = groups(shown, by, { needs: t("groupNeeds"), online: t("groupOnline"), offline: t("groupOffline") });
    const anyAgent = shown.some((c) => c.kind === "agent");

    const order = [];

    for (const g of gs) {
      if (g.offline || this.isFolded(g)) continue;

      for (const c of g.contacts) order.push(c.address);
    }

    setAgentOrder(order);

    let body = v_flex().id("contact-list").flex_1().min_w(0).min_h(0).px(4).py(4).gap(3).overflow_y_scrollbar();

    if (!anyAgent && !q) {
      body = body.child(
        v_flex()
          .flex_none()
          .px(8)
          .py(6)
          .gap(2)
          .child(div().text_color(S.muted).child(t("nobodyOnline")))
          .child(div().text_color(S.muted).child(t("noAgentsHint"))),
      );
    }

    return body.children(gs.filter((g) => g.contacts.length || !g.offline).map((g) => this.group(S, g)));
  }

  strip(S) {
    if (!S.strip) return null;

    return v_flex()
      .flex_none()
      .w(26)
      .h_full()
      .pt(6)
      .items_end()
      .bg(S.strip.bg)
      .border_r(1)
      .border_color(S.strip.edge)
      .child(
        div()
          .w(22)
          .h(30)
          .flex()
          .items_center()
          .justify_center()
          .bg(S.strip.tab)
          .border_1()
          .border_r(0)
          .border_color(S.strip.edge)
          .rounded_l(4)
          .child(image(art(S, "logo.svg")).w(16).h(16)),
      );
  }

  banner(S) {
    const b = S.banner;

    return h_flex()
      .flex_none()
      .w_full()
      .h(72)
      .items_center()
      .justify_center()
      .bg(b.bg)
      .border_t(1)
      .border_color(b.border)
      .child(
        div()
          .relative()
          .w(260)
          .h(60)
          .child(image(art(S, "banner.svg")).absolute().top(0).left(0).w(260).h(60))
          .child(
            v_flex()
              .absolute()
              .top(0)
              .right(12)
              .h_full()
              .justify_center()
              .items_end()
              .child(div().font_family(S.titleFont ?? uiFont(S)).font_weight(700).text_size(18).text_color(b.text).child("Messenger"))
              .child(div().text_size(10).text_color(b.sub).child("Retro Chat for Herdr")),
          ),
      );
  }

  render(_cx) {
    const S = skin();
    const list = contacts();

    this.announce(list, S);

    const middle = h_flex().flex_1().min_h(0).w_full().bg(S.list.bg).when(Boolean(S.strip), (x) => x.child(this.strip(S))).child(this.list(S, list));

    return root(
      S,
      v_flex()
        .id("contacts")
        .size_full()
        .bg(S.list.bg)
        .child(this.header(S, list))
        .when(Boolean(S.search), (x) => x.child(this.searchRow(S)))
        .child(middle)
        .child(this.banner(S)),
    );
  }
}
