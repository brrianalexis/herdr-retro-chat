// A pane's header, the top of a conversation window: "To: <contact>
// (<status>)" and its personal message, then the toolbar: invite (split
// right), split down, enlarge (zoom), nudge and close. It shakes on a nudge,
// and when its contact starts needing you.

import { div, image } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, shared, agents } from "herdr";
import { MOD, skin, art } from "../core/skin.js";
import { t } from "../core/i18n.js";
import { gradient, root, statusIcon, nudge, nick, idleText, showsIcons } from "../core/kit.js";
import { cleanTitle, paneContactName, stateOf } from "../core/model.js";

const SHAKE_MS = 900;

const STATE_LABEL = { online: "online", busy: "busy", away: "away", blocked: "blocked", done: "done", offline: "offline" };

function tool(S, id, icon, tip, onClick) {
  return div()
    .id(id)
    .flex_none()
    .w(26)
    .h(26)
    .flex()
    .items_center()
    .justify_center()
    .rounded(3)
    .cursor_pointer()
    .hover((s) => s.bg("#ffffff99").border_1().border_color(S.convo.border))
    .tooltip(tip)
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((_e, cx) => {
      cx.stop_propagation();
      onClick();
    })
    .child(image(art(S, icon)).w(20).h(20));
}

export default class Convo {
  init() {
    this.lastNudge = 0;
    this.prevStatus = null;
    this.shakeUntil = 0;
    this.shakePending = false;
  }

  shaking(p, cx) {
    const now = Date.now();
    const n = shared(`${MOD}.nudge`);
    const mine = n && typeof n.at === "number" && (n.pane === p.pane || (n.pane === null && p.focused));

    // A nudge from the future would shake forever: only fresh, past ones count.
    if (mine && n.at !== this.lastNudge && n.at <= now && now - n.at < SHAKE_MS) {
      this.lastNudge = n.at;
      this.shakeUntil = n.at + SHAKE_MS;
    }

    if (p.status === "blocked" && this.prevStatus && this.prevStatus !== "blocked") this.shakeUntil = now + SHAKE_MS;

    this.prevStatus = p.status ?? "none";

    const on = now < this.shakeUntil;

    // One pending repaint at a time, however often this renders while shaking.
    if (on && !this.shakePending) {
      this.shakePending = true;
      cx.timer.after(this.shakeUntil - now + 30, (cx) => {
        this.shakePending = false;
        cx.notify();
      });
    }

    return on;
  }

  render(cx) {
    const S = skin();
    const C = S.convo;
    const id = props()?.pane;
    const p = panes().find((x) => x.pane === id);

    if (!p) return root(S, div().size_full().bg(C.to));

    const agent = p.terminal ? agents().find((a) => a.pane === p.pane) : null;
    const state = p.terminal ? stateOf(p.status, agent?.since ?? null) : "online";
    const name = paneContactName(p.name, p.tab, p.program, agent?.app);
    const live = cleanTitle(p.title);
    const message = live && live !== name && !/^[~/]/.test(live) ? live : p.cwd ?? "";
    const idle = idleText(S, state, agent?.since ?? null);
    const shake = this.shaking(p, cx);

    const who = h_flex()
      .flex_1()
      .min_w(0)
      .gap(5)
      .items_center()
      .child(div().flex_none().text_color(C.toLabel).child(t("to")))
      .when(showsIcons(S), (x) => x.child(statusIcon(S, state)))
      .child(div().flex_none().max_w(220).truncate().font_weight(700).child(nick(S, name, state)))
      .when(Boolean(idle), (x) => x.child(div().flex_none().text_color(S.muted).child(idle)))
      .child(div().flex_none().text_color(S.muted).child(`(${t(STATE_LABEL[state])})`))
      .when(Boolean(message), (x) => x.child(div().flex_1().min_w(0).truncate().text_color(S.muted).child(`- ${message}`)));

    const tools = h_flex()
      .flex_none()
      .gap(1)
      .items_center()
      .child(tool(S, `inv-${id}`, "tb-invite.svg", t("splitRight"), () => run("pane.split", { direction: "right", pane: id })))
      .child(tool(S, `spl-${id}`, "tb-split-down.svg", t("splitDown"), () => run("pane.split", { direction: "down", pane: id })))
      .child(tool(S, `zoom-${id}`, "tb-zoom.svg", t("zoom"), () => run("pane.zoom", { pane: id })))
      .child(tool(S, `nudge-${id}`, "tb-nudge.svg", t("nudge"), () => nudge(id)))
      .child(tool(S, `close-${id}`, "tb-close.svg", t("closePane"), () => run("pane.close", { pane: id })));

    const row = h_flex()
      .relative()
      .size_full()
      .px(8)
      .gap(8)
      .items_center()
      .when(shake, (x) => x.loop("left", { from: -4, to: 4, period: 110 }))
      .child(who)
      .child(tools);

    return root(
      S,
      div()
        .id(`convo-${id}`)
        .relative()
        .size_full()
        .overflow_hidden()
        .border_b(1)
        .border_color(C.border)
        .on_click((e) => {
          if (e.click_count >= 2) run("pane.zoom", { pane: id });
          else run("pane.focus", { pane: id });
        })
        .child(p.focused ? gradient(C.focusFrom, C.focusTo) : gradient(C.from, C.to))
        .child(row),
    );
  }
}
