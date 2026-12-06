// Every notification in this layout (Herdr's own and ours), drawn as the
// messenger pop-up that slid in at the bottom right: a title band, the
// contact's picture, who it is and what happened. Click runs its action.

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, run } from "herdr";
import { skin, art, uiFont } from "../core/skin.js";
import { t } from "../core/i18n.js";
import { root, gradient } from "../core/kit.js";
import { safeText } from "../core/model.js";

const ICON_FOR_LEVEL = { error: "status-blocked.svg", warning: "status-away.svg", success: "status-done.svg", info: "status-online.svg" };

/** Only our own art, or the Herdr program icons it hands us, are drawn as pictures. */
function safeIcon(icon) {
  return typeof icon === "string" && /^(mods|icons)\/[\w./-]+\.(svg|png)$/.test(icon) && !icon.includes("..") ? icon : null;
}

export default class Toast {
  init() {}

  render(_cx) {
    const S = skin();
    const T = S.toast;
    const p = props() ?? {};
    const icon = safeIcon(p.icon) ?? art(S, ICON_FOR_LEVEL[p.level] ?? "status-online.svg");
    // The pop-up has room for one line of body; the rest shows on hover.
    const full = typeof p.body === "string" ? p.body : "";
    const body = safeText(full.split("\n", 1)[0]);
    const more = full.includes("\n");
    const link = Boolean(p.action?.name);

    const band = h_flex()
      .flex_none()
      .w_full()
      .relative()
      .h(18)
      .px(6)
      .gap(5)
      .items_center()
      .bg(T.band)
      .child(image(art(S, "logo.svg")).w(14).h(14))
      .child(div().flex_1().font_family(S.titleFont ?? uiFont(S)).font_weight(700).text_color(T.title).child(t("brand")))
      .child(div().id("toast-x").flex_none().px(3).text_color(T.title).cursor_pointer().on_click((_e, cx) => {
        cx.stop_propagation();
        closeOverlay(p.overlay);
      }).child("×"));

    const content = h_flex()
      .relative()
      .flex_1()
      .min_h(0)
      .w_full()
      .px(8)
      .py(4)
      .gap(8)
      .items_center()
      .child(
        div()
          .relative()
          .flex_none()
          .w(36)
          .h(36)
          .child(image(art(S, "avatar-default.svg")).absolute().top(0).left(0).w(36).h(36))
          .child(image(icon).absolute().bottom(-2).right(-2).w(16).h(16)),
      )
      .child(
        v_flex()
          .flex_1()
          .min_w(0)
          .gap(2)
          .child(div().truncate().font_weight(700).text_color(T.text).child(safeText(p.title)))
          .when(Boolean(body), (x) =>
            x.child(
              div()
                .id("toast-body")
                .truncate()
                .when(more, (y) => y.tooltip(full))
                .text_color(link ? T.link : T.text)
                .when(link, (y) => y.underline())
                .child(body),
            ),
          ),
      );

    return root(
      S,
      v_flex()
        .id("toast")
        .relative()
        .size_full()
        .bg(S.list.bg)
        .border_1()
        .border_color(T.border)
        .rounded(T.radius)
        .overflow_hidden()
        .child(gradient("#ffffff", T.band))
        .child(band)
        .child(content)
        .cursor_pointer()
        .on_click(() => {
          if (p.action?.name) run(p.action.name, p.action.args ?? {});

          closeOverlay(p.overlay);
        }),
    );
  }
}
