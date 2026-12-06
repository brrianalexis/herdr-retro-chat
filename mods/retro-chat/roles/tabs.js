// The shown space's tabs as conversation tabs: each with its most urgent
// contact's status icon. Click selects, double-click renames, middle-click
// or × closes, + opens a new one. Settled tabs stay out of the strip.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { spaces, agents, run } from "herdr";
import { skin } from "../core/skin.js";
import { t } from "../core/i18n.js";
import { root, statusIcon, own, showsIcons } from "../core/kit.js";
import { byUrgency, cleanTitle, safeText, stateOf } from "../core/model.js";

/** A tab Herdr named follows its agent's live title; a name the person gave stays. */
function label(tab, lead) {
  if (tab.named) return safeText(tab.name);

  const prog = lead?.program?.name;
  const live = cleanTitle(lead?.title);

  if (lead && live && live !== prog && !/^[~/]/.test(live)) return live;

  return prog ?? `${tab.index}`;
}

/** A tab's most urgent agent: its icon and its label speak for the tab. */
function leadOf(all, tabId) {
  const mine = all.filter((a) => a.tab === tabId).map((a) => ({ a, state: stateOf(a.status, a.since), pinned: false }));

  return mine.sort(byUrgency)[0]?.a ?? null;
}

export default class Tabs {
  init() {}

  tab(S, tab, lead) {
    const T = S.tabs;
    const state = lead ? stateOf(lead.status, lead.since) : tab.status ? stateOf(tab.status, null) : null;
    const active = tab.active;

    return h_flex()
      .id(`tab-${tab.id}`)
      .flex_none()
      .max_w(220)
      .h_full()
      .px(8)
      .gap(5)
      .items_center()
      .bg(active ? T.active : T.tab)
      .text_color(active ? T.activeText : T.tabText)
      .border_1()
      .border_b(active ? 0 : 1)
      .border_color(T.border)
      .rounded_t(T.radius)
      .cursor_pointer()
      .when(!active, (x) => x.hover((s) => s.bg(T.hover)))
      .on_click((e) => {
        if (e.click_count >= 2) run("tab.rename", { id: tab.id });
        else run("tab.select", { id: tab.id });
      })
      .on_mouse_down("middle", (_e, cx) => {
        cx.stop_propagation();
        run("tab.close", { id: tab.id });
      })
      .when(Boolean(state) && showsIcons(S), (x) => x.child(statusIcon(S, state, 14)))
      .child(div().flex_1().min_w(0).truncate().when(active, (x) => x.font_weight(700)).child(label(tab, lead)))
      .child(
        own(
          div()
            .id(`tab-x-${tab.id}`)
            .flex_none()
            .w(14)
            .h(14)
            .flex()
            .items_center()
            .justify_center()
            .rounded(2)
            .text_color(S.muted)
            .hover((s) => s.bg("#d93025").text_color("#ffffff"))
            .tooltip(t("closeTab"))
            .on_click((_e, cx) => {
              cx.stop_propagation();
              run("tab.close", { id: tab.id });
            })
            .child("×"),
        ),
      );
  }

  render(_cx) {
    const S = skin();
    const T = S.tabs;
    const space = spaces().find((s) => s.active);
    const tabs = (space?.tabs ?? []).filter((x) => !x.settled || x.active);
    const all = agents();

    const plus = div()
      .id("tab-new")
      .flex_none()
      .w(24)
      .h(22)
      .ml(4)
      .flex()
      .items_center()
      .justify_center()
      .rounded(T.radius)
      .text_color(S.muted)
      .font_weight(700)
      .cursor_pointer()
      .hover((s) => s.bg(T.hover).text_color(S.text))
      .tooltip(t("newTab"))
      .on_click(() => run("tab.new"))
      .child("+");

    return root(
      S,
      h_flex()
        .id("tabs")
        .size_full()
        .items_end()
        .pl(6)
        .pr(6)
        .pt(4)
        .gap(2)
        .bg(T.bg)
        .border_b(1)
        .border_color(T.border)
        .children(tabs.map((tab) => this.tab(S, tab, leadOf(all, tab.id))))
        .child(h_flex().h_full().items_center().child(plus)),
    );
  }
}
