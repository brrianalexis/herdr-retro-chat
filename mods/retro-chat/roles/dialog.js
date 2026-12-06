// Small windows in the skin's style. Today only "about": the logo, what
// Retro Chat is, the skins it has and an OK button. Dragged by any press
// outside its button (Herdr's window overlays move that way).

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay } from "herdr";
import { skin, art, uiFont, SKINS } from "../core/skin.js";
import { t } from "../core/i18n.js";
import { gradient, root } from "../core/kit.js";

function okButton(S, overlay) {
  const D = S.dialog;

  return div()
    .id("dlg-ok")
    .flex_none()
    .w(80)
    .h(24)
    .flex()
    .items_center()
    .justify_center()
    .bg(D.button)
    .border_1()
    .border_color(D.buttonBorder)
    .rounded(3)
    .cursor_pointer()
    .hover((s) => s.bg("#ffffff"))
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click(() => closeOverlay(overlay))
    .child(t("ok"));
}

export default class Dialog {
  init() {}

  about(S, overlay) {
    const D = S.dialog;
    const tb = S.titlebar;

    const title = h_flex()
      .relative()
      .flex_none()
      .w_full()
      .h(28)
      .px(8)
      .gap(6)
      .items_center()
      .child(gradient(tb.from, tb.to))
      .child(div().relative().child(image(art(S, "logo.svg")).w(16).h(16)))
      .child(div().relative().font_family(S.titleFont ?? uiFont(S)).font_weight(700).text_color(tb.text).child(t("aboutTitle")));

    const skins = Object.values(SKINS).map((x) => div().child(`• ${x.name} (${x.year})`));

    const body = h_flex()
      .flex_1()
      .p(14)
      .gap(14)
      .items_start()
      .child(image(art(S, "avatar-default.svg")).flex_none().w(72).h(72))
      .child(
        v_flex()
          .flex_1()
          .min_w(0)
          .gap(8)
          .child(div().font_weight(700).text_size(S.size + 3).child("Retro Chat"))
          .child(div().child(t("aboutBody")))
          .child(v_flex().gap(2).children(skins))
          .child(div().text_color(S.muted).child(t("aboutDisclaimer"))),
      );

    return v_flex()
      .id("about")
      .w_full()
      .bg(D.bg)
      .border_1()
      .border_color(D.border)
      .rounded(S.menu.radius)
      .shadow_lg()
      .overflow_hidden()
      .child(title)
      .child(body)
      .child(h_flex().w_full().px(14).pb(12).justify_end().child(okButton(S, overlay)));
  }

  render(_cx) {
    const S = skin();
    const p = props() ?? {};

    return root(S, p.kind === "about" ? this.about(S, p.overlay) : div().child(""));
  }
}
