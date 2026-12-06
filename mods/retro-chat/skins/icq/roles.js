// ICQ's contact list: no picture, a big status flower next to your name;
// names in blue while a contact is around and in red when it isn't; Online
// and Offline as ruled dividers; a note that blinks where the flower was
// when a message came in; and buttons, not a banner, closing the list.

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, home } from "herdr";
import Contacts, { openContact, contactMenu } from "../../roles/contacts.js";
import { art } from "../../core/skin.js";
import { t } from "../../core/i18n.js";
import { contacts, overall } from "../../core/model.js";
import { gradient, statusIcon, openMenu, openDialog, nick } from "../../core/kit.js";

// Away for this long reads as "N/A", the status ICQ kept for a long absence.
const NA_AFTER_MS = 60 * 60 * 1000;

const BLINK_MS = 1000;

function userName() {
  const base = String(home() ?? "").split(/[\\/]/).filter(Boolean).pop() ?? "";

  return base || "Me";
}

/** The flower a state wears; a waiting message isn't a status of yours. */
function flowerOf(state) {
  return state === "done" ? "online" : state;
}

function longGone(c, now = Date.now()) {
  return c.state === "away" && typeof c.since === "number" && now - c.since > NA_AFTER_MS;
}

/** A flat Windows-era button: a picture and a label. */
function button(S, id, icon, label) {
  const b = S.banner;

  return h_flex()
    .id(id)
    .h(26)
    .min_w(0)
    .px(8)
    .gap(6)
    .items_center()
    .bg(b.button)
    .border_1()
    .border_color(b.buttonBorder)
    .text_color(b.text)
    .child(image(icon).flex_none().w(16).h(16))
    .child(div().min_w(0).truncate().child(label));
}

class IcqContacts extends Contacts {
  header(S, list) {
    const h = S.header;
    const me = flowerOf(overall(list));
    const active = spaces().find((s) => s.active);
    const message = active ? [active.name, active.branch].filter(Boolean).join(" · ") : "";
    const unread = list.filter((c) => c.state === "done");

    const nameRow = div().min_w(0).truncate().font_weight(700).text_size(S.size + 1.5).text_color(h.name).child(userName());

    // "Available - <space> · <branch>": the status, then the personal message.
    const statusRow = h_flex()
      .min_w(0)
      .gap(0)
      .child(div().flex_none().text_color(h.status).child(t(me)))
      .when(Boolean(message), (x) => x.child(div().flex_1().min_w(0).truncate().text_color(S.muted).child(` - ${message}`)));

    const mailRow = h_flex()
      .id("unread")
      .gap(4)
      .items_center()
      .text_color(unread.length ? S.link : S.muted)
      .cursor_pointer()
      .tooltip(t("unread"))
      .on_click(() => {
        if (unread[0]) openContact(unread[0]);
      })
      .child(
        div()
          .flex_none()
          .when(unread.length > 0, (x) => x.loop("opacity", { from: 0.25, to: 1, period: BLINK_MS }))
          .child(statusIcon(S, "done", 14)),
      )
      .child(unread.length ? t("unreadSome", { n: unread.length }) : t("unreadNone"));

    return h_flex()
      .relative()
      .flex_none()
      .w_full()
      .px(8)
      .py(7)
      .gap(8)
      .items_center()
      .border_b(1)
      .border_color(h.border)
      .child(gradient(h.from, h.to))
      .child(div().relative().flex_none().child(statusIcon(S, me, 40)))
      .child(v_flex().relative().flex_1().min_w(0).gap(2).child(nameRow).child(statusRow).child(mailRow));
  }

  row(S, c) {
    const L = S.list;
    const here = c.kind === "agent";

    let el = h_flex()
      .id(`c-${c.key}`)
      .relative()
      .flex_none()
      .w_full()
      .h(L.rowHeight)
      .pl(14)
      .pr(6)
      .gap(5)
      .items_center()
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
      el = el.child(div().absolute().top(0).left(0).size_full().bg(L.blocked).loop("opacity", { from: 0.15, to: 1, period: 900 }));
    }

    const icon = div()
      .relative()
      .flex_none()
      .when(c.state === "done", (x) => x.loop("opacity", { from: 0.25, to: 1, period: BLINK_MS }))
      .child(statusIcon(S, c.state));

    const text = h_flex()
      .relative()
      .flex_1()
      .min_w(0)
      .gap(0)
      .child(
        div()
          .flex_none()
          .max_w(160)
          .truncate()
          .text_color(here ? L.name : L.offlineName)
          .when(c.state === "done", (x) => x.font_weight(700))
          .child(nick(S, c.name, c.state)),
      )
      .when(longGone(c), (x) => x.child(div().flex_none().pl(4).text_color(S.muted).child(t("na"))))
      .when(Boolean(c.message), (x) => x.child(div().flex_1().min_w(0).truncate().text_color(S.muted).child(` - ${c.message}`)));

    return el.child(icon).child(text);
  }

  /** "---- Online (3) ----": the divider over a group that is a status, not a space. */
  divider(S, g, folded, count) {
    const L = S.list;
    const color = g.offline ? L.offlineName : L.name;
    const rule = () => div().flex_1().h(1).bg(g.offline ? L.offlineRule : L.rule);

    return h_flex()
      .w_full()
      .gap(6)
      .items_center()
      .child(rule())
      .child(image(art(S, folded ? "group-closed.svg" : "group-open.svg")).flex_none().w(10).h(10))
      .child(div().flex_none().max_w(140).truncate().font_weight(700).text_color(color).child(g.title))
      .child(div().flex_none().text_color(S.list.groupCount).child(count))
      .child(rule());
  }

  /** A space's title on a pale band, as the list's own groups were. */
  band(S, g, folded, count) {
    return h_flex()
      .size_full()
      .px(4)
      .gap(5)
      .items_center()
      .bg(S.list.band)
      .child(image(art(S, folded ? "group-closed.svg" : "group-open.svg")).flex_none().w(12).h(12))
      .child(div().min_w(0).truncate().font_weight(700).text_color(S.list.group).child(g.title))
      .child(div().flex_none().text_color(S.list.groupCount).child(count));
  }

  group(S, g) {
    const folded = this.isFolded(g);
    const count = g.offline ? `(${g.contacts.length})` : `(${g.online})`;
    const status = g.offline || g.id.startsWith("status:");

    const head = h_flex()
      .id(`g-${g.id}`)
      .flex_none()
      .w_full()
      .h(S.list.rowHeight)
      .items_center()
      .cursor_pointer()
      .on_click((_e, cx) => {
        this.toggleFold(g.id, folded);
        cx.notify();
      })
      .child(status ? this.divider(S, g, folded, count) : this.band(S, g, folded, count));

    let col = v_flex().w_full().flex_none().gap(1).child(head);

    if (!folded) col = col.children(g.contacts.map((c) => this.row(S, c)));

    return col;
  }

  /** The list's foot: the main button (About) and the one showing your status. */
  banner(S) {
    const b = S.banner;
    const me = flowerOf(overall(contacts()));

    return h_flex()
      .flex_none()
      .w_full()
      .p(6)
      .gap(6)
      .items_center()
      .bg(b.bg)
      .border_t(1)
      .border_color(b.border)
      .child(
        button(S, "foot-main", art(S, "logo.svg"), t("brand"))
          .flex_1()
          .font_weight(700)
          .cursor_pointer()
          .hover((s) => s.bg("#ffffff"))
          .tooltip(t("about"))
          .on_click(() => openDialog("about")),
      )
      .child(button(S, "foot-status", art(S, `status-${me}.svg`), t(me)).flex_none().max_w(130));
  }
}

export default { contacts: IcqContacts };
