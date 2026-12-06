// A popup menu in the skin's style. Items are data: { label, act, checked,
// disabled, header, shortcut, sep }. Picking one closes the menu and runs
// its act through perform(); headers and disabled items do nothing.

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, shared, setShared } from "herdr";
import { skin } from "../core/skin.js";
import { plain } from "../core/i18n.js";
import { root, perform, MENU, OPEN_MENU } from "../core/kit.js";

// Highlights are kept here, not with .hover(): style hovers don't fire
// inside popup overlays, while on_hover does.
export default class Menu {
  init(p) {
    this.hot = -1;
    this.overlay = p?.overlay ?? null;

    if (typeof p?.owner === "string") setShared(OPEN_MENU, { overlay: this.overlay, owner: p.owner });
  }

  close() {
    if (shared(OPEN_MENU)?.overlay === this.overlay) setShared(OPEN_MENU, null);
  }

  item(S, it, i, overlay) {
    const M = S.menu;

    if (it.sep) {
      return div()
        .flex_none()
        .w_full()
        .h(MENU.sep)
        .flex()
        .items_center()
        .pl(26)
        .pr(4)
        .child(div().w_full().h(1).bg(M.sep));
    }

    const enabled = !it.disabled && Boolean(it.act);
    const color = it.header ? S.text : it.disabled ? M.disabled : M.text;

    let row = h_flex()
      .id(`mi-${i}`)
      .flex_none()
      .w_full()
      .h(MENU.row)
      .pr(12)
      .items_center()
      .rounded(M.radius)
      .text_color(color)
      .when(enabled && this.hot === i, (x) => x.bg(M.hover).text_color(M.hoverText))
      .child(
        div()
          .flex_none()
          .w(26)
          .h_full()
          .flex()
          .items_center()
          .justify_center()
          .child(it.checked ? "✓" : ""),
      )
      .child(div().flex_1().min_w(0).truncate().when(Boolean(it.header), (x) => x.font_weight(700)).child(plain(it.label)))
      .when(Boolean(it.shortcut), (x) => x.child(div().flex_none().pl(16).child(it.shortcut)));

    if (enabled) {
      row = row
        .cursor_pointer()
        .on_hover((hovered, cx) => {
          if (hovered) this.hot = i;
          else if (this.hot === i) this.hot = -1;

          cx.notify();
        })
        .on_click((_e, cx) => {
          // Closing first would cancel a settings write still in flight.
          cx.spawn(async () => {
            try {
              await perform(it.act);
            } finally {
              closeOverlay(overlay);
            }
          });
        });
    }

    return row;
  }

  render(_cx) {
    const S = skin();
    const M = S.menu;
    const p = props() ?? {};
    const items = Array.isArray(p.items) ? p.items : [];

    return root(
      S,
      v_flex()
        .id("menu")
        .size_full()
        .p(MENU.pad)
        .bg(M.bg)
        .border_1()
        .border_color(M.border)
        .rounded(M.radius)
        .shadow_md()
        .children(items.map((it, i) => this.item(S, it, i, p.overlay))),
    );
  }
}
