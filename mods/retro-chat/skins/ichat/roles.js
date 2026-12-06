// iChat's own roles: a Mac title bar, the buddy list with a status line
// under every name and a picture at its right, capsule toolbars, a speech
// bubble for pop-ups and a centered About box.

import { div, image, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { run, spaces, props, closeOverlay, window as appWindow } from "herdr";
import Contacts, { openContact, contactMenu, userName } from "../../roles/contacts.js";
import Convo from "../../roles/convo.js";
import TitleBar from "../../roles/titlebar.js";
import MenuBar from "../../roles/menubar.js";
import Toast from "../../roles/toast.js";
import Dialog from "../../roles/dialog.js";
import { skin, art, uiFont, SKINS } from "../../core/skin.js";
import { t } from "../../core/i18n.js";
import { contacts, overall, safeText } from "../../core/model.js";
import { gradient, root, statusIcon, openMenu, nudge, own } from "../../core/kit.js";

const FRAME_STATE = { online: "online", busy: "busy", away: "away", blocked: "blocked", done: "online", offline: "offline" };

const CLEAR = "#00000000";

/** Only Herdr's program icons and our own art are drawn as pictures. */
function safeIcon(icon) {
  return typeof icon === "string" && /^(mods|icons)\/[\w./-]+\.(svg|png)$/.test(icon) && !icon.includes("..") ? icon : null;
}

/**
 * A buddy picture: the program's icon on a rounded tile, or the default
 * picture when the program has none.
 */
function picture(S, program, size) {
  const icon = safeIcon(program?.icon);
  const box = div().relative().flex_none().w(size).h(size);

  if (!icon) return box.child(image(art(S, "avatar-default.svg")).w(size).h(size));

  const P = S.picture;
  const inner = Math.round(size * 0.64);
  const glyph = program.tint ? svg(icon).text_color(program.color ?? P.glyph) : image(icon);

  return box.child(
    div()
      .size_full()
      .flex()
      .items_center()
      .justify_center()
      .rounded(Math.round(size * 0.2))
      .bg(program.tile ?? (program.tint ? P.tile : "#ffffff"))
      .border_1()
      .border_color(P.border)
      .child(glyph.flex_none().w(inner).h(inner)),
  );
}

/** One segment of a capsule button: the glyph over the capsule's picture. */
function segment(S, id, icon, tip, place, onClick) {
  return div()
    .id(id)
    .flex_none()
    .w(26)
    .h(22)
    .flex()
    .items_center()
    .justify_center()
    .when(place === "first", (x) => x.rounded_l(11))
    .when(place === "last", (x) => x.rounded_r(11))
    .cursor_pointer()
    .hover((s) => s.bg("#0000001c"))
    .tooltip(tip)
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((_e, cx) => {
      cx.stop_propagation();
      onClick();
    })
    .child(image(art(S, icon)).w(18).h(18));
}

/** A capsule button of two or five segments (pill-2.svg, pill-5.svg). */
function capsule(S, segments) {
  const w = segments.length * 26;

  return div()
    .relative()
    .flex_none()
    .w(w)
    .h(22)
    .child(image(art(S, `pill-${segments.length}.svg`)).absolute().top(0).left(0).w(w).h(22))
    .child(h_flex().absolute().top(0).left(0).children(segments));
}

/** A window button for platforms without the system's traffic lights. */
function light(id, color, edge, onClick) {
  return own(
    div()
      .id(id)
      .flex_none()
      .w(12)
      .h(12)
      .rounded(6)
      .bg(color)
      .border_1()
      .border_color(edge)
      .cursor_pointer()
      .hover((s) => s.opacity(0.75))
      .on_click(onClick),
  );
}

class IchatTitleBar extends TitleBar {
  render(_cx) {
    const S = skin();
    const tb = S.titlebar;

    // Centered over the whole bar, as Mac windows write their title.
    const title = h_flex()
      .absolute()
      .top(0)
      .left(0)
      .size_full()
      .items_center()
      .justify_center()
      .font_family(S.titleFont ?? uiFont(S))
      .text_size(tb.size)
      .text_color(tb.text)
      .child("Retro Chat");

    let bar = h_flex().id("titlebar").relative().size_full().items_center().px(9).gap(7).child(gradient(tb.from, tb.to)).child(title);

    // macOS draws its own traffic lights; elsewhere ours stand in for them.
    if (appWindow()?.buttons) {
      bar = bar
        .child(light("tb-close", "#ff5f57", "#d9443c", () => run("window.close")))
        .child(light("tb-min", "#febc2e", "#d69a1c", () => run("window.minimize")))
        .child(light("tb-max", "#28c840", "#1ea030", () => run("window.maximize")));
    }

    return root(S, bar);
  }
}

class IchatMenuBar extends MenuBar {
  // The bar continues the title bar's metal, so the two read as one piece.
  render(cx) {
    const m = skin().menubar;

    return div().relative().size_full().child(gradient(m.from, m.to)).child(div().relative().size_full().child(super.render(cx)));
  }
}

class IchatContacts extends Contacts {
  /** Your status gem and name, your status line, and your picture at the right. */
  header(S, list) {
    const h = S.header;
    const me = overall(list);
    const active = spaces().find((s) => s.active);
    const where = active ? [active.name, active.branch].filter(Boolean).map(safeText).join(" · ") : "";

    const face = div()
      .relative()
      .flex_none()
      .w(48)
      .h(48)
      .child(image(art(S, "avatar-default.svg")).absolute().top(4).left(4).w(40).h(40))
      .child(image(art(S, `avatar-frame-${FRAME_STATE[me]}.svg`)).absolute().top(0).left(0).w(48).h(48));

    const nameRow = h_flex()
      .gap(5)
      .items_center()
      .min_w(0)
      .child(statusIcon(S, me, 14))
      .child(div().flex_1().min_w(0).truncate().font_weight(700).text_size(S.size + 1).text_color(h.name).child(userName()));

    const statusRow = div()
      .min_w(0)
      .pl(19)
      .truncate()
      .text_size(S.size - 1)
      .text_color(h.status)
      .child([t(me), where].filter(Boolean).join(" · "));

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
      .child(v_flex().relative().flex_1().min_w(0).gap(3).child(nameRow).child(statusRow))
      .child(face);
  }

  /** A buddy: gem, name over its status line, picture. */
  row(S, c) {
    const L = S.list;
    const on = c.focused;
    const sub = c.message || (c.state === "online" ? "" : t(c.state));

    let el = h_flex()
      .id(`c-${c.key}`)
      .relative()
      .flex_none()
      .w_full()
      .h(L.rowHeight)
      .pl(18)
      .pr(6)
      .gap(6)
      .items_center()
      .rounded(L.radius)
      .overflow_hidden()
      .when(on, (x) => x.bg(L.selected).child(gradient(L.selectedFrom, L.selectedTo)))
      .when(!on, (x) => x.hover((s) => s.bg(L.hover)))
      .cursor_pointer()
      .on_click(() => openContact(c))
      .on_mouse_down("right", (_e, cx) => {
        cx.stop_propagation();
        openMenu(contactMenu(c));
      });

    if (c.state === "blocked" && !on) {
      el = el.child(div().absolute().top(0).left(0).size_full().bg(L.blocked).loop("opacity", { from: 0.15, to: 1, period: 900 }));
    }

    const name = div()
      .truncate()
      .text_color(on ? L.selectedText : c.kind === "agent" ? S.text : S.muted)
      .when(c.state === "blocked" || c.state === "done", (x) => x.font_weight(700))
      .child(c.name);

    const text = v_flex()
      .relative()
      .flex_1()
      .min_w(0)
      .gap(1)
      .child(name)
      .when(Boolean(sub), (x) => x.child(div().truncate().text_size(S.size - 1.5).text_color(on ? L.selectedSub : S.muted).child(sub)));

    return el
      .child(div().relative().flex_none().child(statusIcon(S, c.state, 14)))
      .child(text)
      .child(picture(S, c.program, 28));
  }

  /** The bar under the list: a capsule to start a chat or open a new message. */
  banner(S) {
    const b = S.banner;
    const unread = contacts().filter((c) => c.state === "done");

    const buttons = capsule(S, [
      segment(S, "bar-new", "tb-add.svg", t("newTab"), "first", () => run("tab.new")),
      segment(S, "bar-unread", "tb-chat.svg", t(unread.length ? "unread" : "noUnread"), "last", () => {
        if (unread[0]) openContact(unread[0]);
      }),
    ]);

    return h_flex()
      .relative()
      .flex_none()
      .w_full()
      .h(34)
      .px(8)
      .gap(6)
      .items_center()
      .border_t(1)
      .border_color(b.border)
      .child(gradient(b.from, b.to))
      .child(div().relative().child(buttons))
      .when(unread.length > 0, (x) =>
        x.child(
          div()
            .relative()
            .flex_none()
            .h(16)
            .min_w(16)
            .px(5)
            .flex()
            .items_center()
            .justify_center()
            .rounded(8)
            .bg("#e3342b")
            .text_size(S.size - 1.5)
            .font_weight(700)
            .text_color("#ffffff")
            .child(`${unread.length}`),
        ),
      )
      .child(div().relative().flex_1())
      .child(image(art(S, "logo.svg")).relative().flex_none().w(16).h(16))
      .child(div().relative().flex_none().text_size(S.size - 1.5).text_color(b.sub).child("Retro Chat"));
  }
}

class IchatConvo extends Convo {
  /** "<picture> Chat with <name> <gem> (Status)" over the buddy's status line. */
  who(S, f) {
    const C = S.convo;

    const top = h_flex()
      .gap(5)
      .items_center()
      .min_w(0)
      .child(div().flex_none().text_color(C.toLabel).child(t("chatWith")))
      .child(div().flex_none().max_w(240).truncate().font_weight(700).child(f.name))
      .child(statusIcon(S, f.state, 12))
      .child(div().flex_none().text_color(S.muted).child(t(f.state)));

    return h_flex()
      .flex_1()
      .min_w(0)
      .gap(8)
      .items_center()
      .child(picture(S, f.p.program, 28))
      .child(
        v_flex()
          .flex_1()
          .min_w(0)
          .gap(1)
          .child(top)
          .when(Boolean(f.message), (x) => x.child(div().truncate().text_size(S.size - 1.5).text_color(S.muted).child(f.message))),
      );
  }

  /** The toolbar as one capsule: invite, split down, zoom, nudge, close. */
  tools(S, id) {
    return capsule(S, [
      segment(S, `inv-${id}`, "tb-invite.svg", t("splitRight"), "first", () => run("pane.split", { direction: "right", pane: id })),
      segment(S, `spl-${id}`, "tb-split-down.svg", t("splitDown"), "mid", () => run("pane.split", { direction: "down", pane: id })),
      segment(S, `zoom-${id}`, "tb-zoom.svg", t("zoom"), "mid", () => run("pane.zoom", { pane: id })),
      segment(S, `nudge-${id}`, "tb-nudge.svg", t("nudge"), "mid", () => nudge(id)),
      segment(S, `close-${id}`, "tb-close.svg", t("closePane"), "last", () => run("pane.close", { pane: id })),
    ]);
  }
}

const ICON_FOR_LEVEL = { error: "status-blocked.svg", warning: "status-away.svg", success: "status-done.svg", info: "status-online.svg" };

class IchatToast extends Toast {
  // A pop-up is one speech bubble: the buddy's picture, who it is and what
  // happened. No title band: Mac pop-ups of the time had none.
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

    const face = div()
      .relative()
      .flex_none()
      .w(38)
      .h(38)
      .child(image(art(S, "avatar-default.svg")).absolute().top(0).left(0).w(38).h(38))
      .child(image(icon).absolute().bottom(-3).right(-3).w(16).h(16));

    const text = v_flex()
      .flex_1()
      .min_w(0)
      .gap(2)
      .child(div().truncate().font_weight(700).text_color(T.title).child(safeText(p.title)))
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
      );

    const close = div()
      .id("toast-x")
      .flex_none()
      .w(16)
      .h(16)
      .flex()
      .items_center()
      .justify_center()
      .rounded(8)
      .text_color(S.muted)
      .cursor_pointer()
      .hover((s) => s.bg("#00000022").text_color(S.text))
      .on_click((_e, cx) => {
        cx.stop_propagation();
        closeOverlay(p.overlay);
      })
      .child("×");

    return root(
      S,
      h_flex()
        .id("toast")
        .size_full()
        .px(10)
        .gap(10)
        .items_center()
        .bg(T.band)
        .border_1()
        .border_color(T.border)
        .rounded(T.radius)
        .cursor_pointer()
        .on_click(() => {
          if (p.action?.name) run(p.action.name, p.action.args ?? {});

          closeOverlay(p.overlay);
        })
        .child(face)
        .child(text)
        .child(close),
    );
  }
}

class IchatDialog extends Dialog {
  /** A Mac About box: everything centered under a plain title bar. */
  about(S, overlay) {
    const D = S.dialog;
    const tb = S.titlebar;

    const title = h_flex()
      .relative()
      .flex_none()
      .w_full()
      .h(22)
      .px(8)
      .items_center()
      .border_b(1)
      .border_color(S.header.border)
      .child(gradient(tb.from, tb.to))
      .child(
        h_flex()
          .absolute()
          .top(0)
          .left(0)
          .size_full()
          .items_center()
          .justify_center()
          .font_family(S.titleFont ?? uiFont(S))
          .text_color(tb.text)
          .child(t("aboutTitle")),
      )
      .child(div().relative().child(light("dlg-close", "#ff5f57", "#d9443c", () => closeOverlay(overlay))));

    const skins = Object.values(SKINS).map((x) => div().text_color(S.muted).child(`${x.name} (${x.year})`));

    const ok = div()
      .id("dlg-ok")
      .flex_none()
      .w(84)
      .h(22)
      .flex()
      .items_center()
      .justify_center()
      .bg(D.button)
      .border_1()
      .border_color(D.buttonBorder)
      .rounded(11)
      .text_color("#ffffff")
      .cursor_pointer()
      .hover((s) => s.opacity(0.85))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click(() => closeOverlay(overlay))
      .child(t("ok"));

    const body = v_flex()
      .w_full()
      .px(22)
      .pt(16)
      .pb(14)
      .gap(8)
      .items_center()
      .child(image(art(S, "avatar-default.svg")).flex_none().w(72).h(72))
      .child(div().font_weight(700).text_size(S.size + 4).child("Retro Chat"))
      .child(div().child(t("aboutBody")))
      .child(v_flex().gap(2).items_center().children(skins))
      .child(div().text_size(S.size - 1.5).text_color(S.muted).child(t("aboutDisclaimer")))
      .child(div().pt(4).child(ok));

    return v_flex()
      .id("about")
      .w_full()
      .bg(D.bg)
      .border_1()
      .border_color(D.border)
      .rounded(6)
      .shadow_lg()
      .overflow_hidden()
      .child(title)
      .child(body);
  }
}

export default {
  titlebar: IchatTitleBar,
  menubar: IchatMenuBar,
  contacts: IchatContacts,
  convo: IchatConvo,
  toast: IchatToast,
  dialog: IchatDialog,
};
