// The bottom of the conversation window: "<contact> is typing a
// message..." while the focused agent works, else when its last message
// came in. The right side counts who's online.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { agents, focused } from "herdr";
import { skin } from "../core/skin.js";
import { t } from "../core/i18n.js";
import { root, clock, day } from "../core/kit.js";
import { paneContactName } from "../core/model.js";

export default class StatusBar {
  init() {}

  render(_cx) {
    const S = skin();
    const B = S.status;
    const all = agents();
    const f = focused();
    const agent = all.find((a) => a.focused) ?? (f?.pane ? all.find((a) => a.pane === f.pane) : null);
    const name = agent ? paneContactName(agent.pane_name, agent.tab, agent.program, agent.app) : "";
    const online = all.length;

    const typing = agent?.status === "working";

    let left = t("noConversation");

    if (typing) left = t("typing", { name });
    else if (typeof agent?.since === "number") left = t("lastMessage", { time: clock(agent.since), date: day(agent.since) });
    else if (agent) left = name;

    return root(
      S,
      h_flex()
        .id("statusbar")
        .size_full()
        .px(8)
        .gap(8)
        .items_center()
        .bg(B.bg)
        .border_t(1)
        .border_color(B.border)
        .text_color(B.text)
        .child(
          div()
            .flex_1()
            .min_w(0)
            .truncate()
            .when(typing, (x) => x.loop("opacity", { from: 0.45, to: 1, period: 1400 }))
            .child(left),
        )
        .child(div().flex_none().child(t("onlineCount", { n: online }))),
    );
  }
}
