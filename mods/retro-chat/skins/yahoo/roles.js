// Yahoo! Messenger's own roles: a tab strip between your picture and the
// list (it picks the grouping), and a conversation toolbar of round buttons
// where the nudge is a labeled "Buzz!".

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { layoutOptions, run } from "herdr";
import Contacts from "../../roles/contacts.js";
import Convo from "../../roles/convo.js";
import { art } from "../../core/skin.js";
import { t } from "../../core/i18n.js";
import { gradient, nudge, setOption } from "../../core/kit.js";

function listTab(S, value, label, active) {
  const T = S.listTabs;

  return h_flex()
    .id(`list-tab-${value}`)
    .relative()
    .flex_none()
    .h(22)
    .px(12)
    .items_center()
    .bg(active ? T.active : T.tab)
    .text_color(active ? T.activeText : T.tabText)
    .border_1()
    .border_b(0)
    .border_color(T.border)
    .rounded_t(7)
    .cursor_pointer()
    .when(active, (x) => x.font_weight(700).child(div().absolute().top(0).left(7).right(7).h(2).bg(T.mark)))
    .when(!active, (x) => x.hover((s) => s.bg(T.hover)))
    .on_click(() => {
      setOption("group_by", value);
    })
    .child(label);
}

class YahooContacts extends Contacts {
  /** The tabs over the list: one per grouping, the shown one in front. */
  listTabs(S) {
    const T = S.listTabs;
    const by = layoutOptions()?.group_by === "status" ? "status" : "space";

    return h_flex()
      .relative()
      .flex_none()
      .w_full()
      .h(27)
      .px(6)
      .gap(2)
      .items_end()
      .border_b(1)
      .border_color(T.border)
      .child(gradient(T.from, T.to))
      .child(listTab(S, "space", t("listBySpace"), by === "space"))
      .child(listTab(S, "status", t("listByStatus"), by === "status"));
  }

  header(S, list) {
    return v_flex().flex_none().w_full().child(super.header(S, list)).child(this.listTabs(S));
  }
}

function roundTool(S, id, icon, tip, onClick, label = "") {
  const B = S.button;

  return h_flex()
    .id(id)
    .relative()
    .flex_none()
    .h(24)
    .when(!label, (x) => x.w(26))
    .when(Boolean(label), (x) => x.pl(5).pr(9))
    .gap(4)
    .items_center()
    .justify_center()
    .rounded(12)
    .bg(B.to)
    .border_1()
    .border_color(B.border)
    .text_color(B.text)
    .cursor_pointer()
    .hover((s) => s.bg(B.hover).border_color(B.hoverBorder))
    .tooltip(tip)
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((_e, cx) => {
      cx.stop_propagation();
      onClick();
    })
    .child(image(art(S, icon)).flex_none().w(18).h(18))
    .when(Boolean(label), (x) => x.child(div().flex_none().font_weight(700).child(label)));
}

class YahooConvo extends Convo {
  tools(S, id) {
    return h_flex()
      .flex_none()
      .gap(3)
      .items_center()
      .child(roundTool(S, `inv-${id}`, "tb-invite.svg", t("splitRight"), () => run("pane.split", { direction: "right", pane: id })))
      .child(roundTool(S, `spl-${id}`, "tb-split-down.svg", t("splitDown"), () => run("pane.split", { direction: "down", pane: id })))
      .child(roundTool(S, `zoom-${id}`, "tb-zoom.svg", t("zoom"), () => run("pane.zoom", { pane: id })))
      .child(roundTool(S, `nudge-${id}`, "tb-nudge.svg", t("nudge"), () => nudge(id), t("nudge")))
      .child(roundTool(S, `close-${id}`, "tb-close.svg", t("closePane"), () => run("pane.close", { pane: id })));
  }
}

export default { contacts: YahooContacts, convo: YahooConvo };
