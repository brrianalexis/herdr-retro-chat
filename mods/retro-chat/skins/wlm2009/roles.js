// Live Messenger 2009's own roles: the contact list's header sits on the
// scene, with a larger picture in its glowing frame, and conversation
// headers get a band of glass.

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { home, run, spaces } from "herdr";
import Contacts from "../../roles/contacts.js";
import Convo from "../../roles/convo.js";
import { art } from "../../core/skin.js";
import { t } from "../../core/i18n.js";
import { overall } from "../../core/model.js";
import { gradient } from "../../core/kit.js";

// Half of the pane header's height (36px in the layout).
const GLOSS_H = 18;

// The scene is drawn at the widest the list gets, and cut by the header.
const SCENE = { w: 440, h: 92 };

const FRAME_STATE = { online: "online", busy: "busy", away: "away", blocked: "blocked", done: "online", offline: "offline" };

function userName() {
  const base = String(home() ?? "").split(/[\\/]/).filter(Boolean).pop() ?? "";

  return base || "Me";
}

class SceneContacts extends Contacts {
  header(S, list) {
    const h = S.header;
    const me = overall(list);
    const active = spaces().find((s) => s.active);
    const message = active ? [active.name, active.branch].filter(Boolean).join(" · ") : "";
    const unread = list.filter((c) => c.state === "done");

    // A 60px picture in a 76px frame: 8px of rim and glow all around.
    const picture = div()
      .relative()
      .flex_none()
      .w(76)
      .h(76)
      .child(image(art(S, "avatar-default.svg")).absolute().top(8).left(8).w(60).h(60))
      .child(image(art(S, `avatar-frame-${FRAME_STATE[me]}.svg`)).absolute().top(0).left(0).w(76).h(76));

    const nameRow = h_flex()
      .gap(5)
      .items_center()
      .min_w(0)
      .child(div().min_w(0).truncate().text_size(S.size + 4).text_color(h.name).child(userName()))
      .child(div().flex_none().text_color(h.status).child(`(${t(me)})`))
      .child(image(art(S, "group-open.svg")).flex_none().w(10).h(10));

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
        // Only agents have new messages, so the first one opens as an agent.
        if (unread[0]) run("agent.focus", { terminal: unread[0].address });
      })
      .child(image(art(S, "status-done.svg")).w(16).h(16))
      .child(`(${unread.length})`);

    return h_flex()
      .relative()
      .flex_none()
      .w_full()
      .h(SCENE.h)
      .px(8)
      .gap(6)
      .items_center()
      .overflow_hidden()
      .child(gradient(h.from, h.to))
      .child(image(art(S, "scene.svg")).absolute().top(0).left(0).w(SCENE.w).h(SCENE.h))
      .child(picture)
      .child(v_flex().relative().flex_1().min_w(0).gap(3).child(nameRow).child(messageRow).child(mailRow));
  }
}

class GlassConvo extends Convo {
  /** The header's gradient under a band of glass over its top half. */
  background(S, p) {
    return div()
      .absolute()
      .top(0)
      .left(0)
      .size_full()
      .child(super.background(S, p))
      .child(div().absolute().top(0).left(0).w_full().h(GLOSS_H).bg(S.convo.gloss));
  }
}

export default { contacts: SceneContacts, convo: GlassConvo };
