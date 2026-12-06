// The window's title bar: the skin's gradient, our logo and "Messenger".
// On macOS the system's traffic lights sit at its left; elsewhere it draws
// minimize, maximize and close itself.

import { div, image } from "gpui-kit";
import { h_flex } from "gpui-base";
import { run, window as appWindow, nextCommand } from "herdr";
import { skin, art, uiFont, SKIN_IDS } from "../core/skin.js";
import { gradient, own, root, setOption, nudge } from "../core/kit.js";

function control(S, id, glyph, command) {
  return own(
    div()
      .id(id)
      .flex_none()
      .w(26)
      .h(20)
      .flex()
      .items_center()
      .justify_center()
      .rounded(3)
      .text_color(S.titlebar.text)
      .font_weight(700)
      .cursor_pointer()
      .hover((s) => s.bg("#ffffff33"))
      .on_click(() => run(command))
      .child(glyph),
  );
}

export default class TitleBar {
  init(_p, cx) {
    // The bar is always shown, so it listens for the mod's keyboard commands.
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();

        if (c === "nudge") nudge(null);

        if (c === "next_skin") {
          const S = skin();
          const next = SKIN_IDS[(SKIN_IDS.indexOf(S.id) + 1) % SKIN_IDS.length];

          await setOption("skin", next);
        }

        cx.notify();
      }
    });
  }

  render(_cx) {
    const S = skin();
    const win = appWindow();
    const mac = win?.platform === "macos";
    const buttons = Boolean(win?.buttons);
    const tb = S.titlebar;

    const title = div()
      .relative()
      .flex_1()
      .min_w(0)
      .truncate()
      .font_family(S.titleFont ? S.titleFont : uiFont(S))
      .text_size(tb.size)
      .text_color(tb.text)
      .when(tb.bold, (el) => el.font_weight(700))
      .child("Messenger");

    let bar = h_flex()
      .id("titlebar")
      .relative()
      .size_full()
      .items_center()
      .gap(6)
      .pl(mac ? 80 : 8)
      .pr(6)
      .child(gradient(tb.from, tb.to))
      .child(div().relative().flex_none().child(image(art(S, "logo.svg")).w(18).h(18)))
      .child(title);

    if (buttons) {
      bar = bar.child(
        h_flex()
          .relative()
          .flex_none()
          .gap(2)
          .child(control(S, "tb-min", "_", "window.minimize"))
          .child(control(S, "tb-max", "□", "window.maximize"))
          .child(control(S, "tb-close", "×", "window.close")),
      );
    }

    return root(S, bar);
  }
}
