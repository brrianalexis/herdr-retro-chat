// mIRC's own roles. The base roles do the work; these change what makes an
// IRC client look like one: gray 3D edges, a nick list with channels and
// nick prefixes, window title bars on the panes, a switchbar of buttons and
// "* nick has joined #channel" lines for pop-ups.

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { run, spaces, fonts, notify, props, closeOverlay, window as appWindow } from "herdr";
import Contacts from "../../roles/contacts.js";
import Convo from "../../roles/convo.js";
import Tabs from "../../roles/tabs.js";
import TitleBar from "../../roles/titlebar.js";
import Menu from "../../roles/menu.js";
import Dialog from "../../roles/dialog.js";
import StatusBar from "../../roles/statusbar.js";
import Toast from "../../roles/toast.js";
import { skin, art, uiFont } from "../../core/skin.js";
import { t } from "../../core/i18n.js";
import { root, nick, nudge, own } from "../../core/kit.js";
import { safeText, stateOf } from "../../core/model.js";

const APP = "Retro Chat";

const STATE_LABEL = { online: "online", busy: "busy", away: "away", blocked: "blocked", done: "done", offline: "offline" };

// ---- fonts

const FONT_RETRY_MS = 30_000;
const MONO_SIZE = 12;

let monoPick = null;
let monoCheckedAt = 0;

/**
 * The skin's text font: the first of `S.mono` the machine has, with the size
 * it reads well at. Bundled fonts can load late, so a miss is asked again.
 */
function mono(S) {
  const wanted = Array.isArray(S.mono) ? S.mono : [];
  const stale = !monoPick || (monoPick.family !== wanted[0] && Date.now() - monoCheckedAt > FONT_RETRY_MS);

  if (stale) {
    let have = new Set();

    try {
      have = new Set(fonts());
    } catch {
      // No font list: the last name is used as it is.
    }

    const family = wanted.find((f) => have.has(f)) ?? wanted[wanted.length - 1] ?? uiFont(S);

    monoPick = { family, size: S.monoSize?.[family] ?? MONO_SIZE };
    monoCheckedAt = Date.now();
  }

  return monoPick;
}

/** An element written in the skin's text font. */
function typed(S, el) {
  const m = mono(S);

  return el.font_family(m.family).text_size(m.size).line_height(`${m.size}px`);
}

// ---- 3D edges

/** One-pixel edges over a (relative) element: lit top and left, shaded bottom and right. */
function edges(el, topLeft, bottomRight) {
  return el
    .child(div().absolute().top(0).left(0).w_full().h(1).bg(topLeft))
    .child(div().absolute().top(0).left(0).h_full().w(1).bg(topLeft))
    .child(div().absolute().bottom(0).left(0).w_full().h(1).bg(bottomRight))
    .child(div().absolute().top(0).right(0).h_full().w(1).bg(bottomRight));
}

/** A raised edge, as buttons and windows have. */
function raised(S, el) {
  return edges(el, S.bevel.light, S.bevel.shade);
}

/** A sunken edge, as pressed buttons and text fields have. */
function sunken(S, el) {
  return edges(el, S.bevel.shade, S.bevel.light);
}

/** A role's own drawing inside a raised gray window edge. */
function framed(S, inner) {
  const B = S.bevel;

  return div()
    .relative()
    .size_full()
    .child(inner)
    .child(div().absolute().top(0).left(0).w_full().h(1).bg(B.face))
    .child(div().absolute().top(0).left(0).h_full().w(1).bg(B.face))
    .child(div().absolute().top(1).left(1).right(1).h(1).bg(B.light))
    .child(div().absolute().top(1).left(1).bottom(1).w(1).bg(B.light))
    .child(div().absolute().bottom(1).left(1).right(1).h(1).bg(B.shade))
    .child(div().absolute().top(1).right(1).bottom(1).w(1).bg(B.shade))
    .child(div().absolute().bottom(0).left(0).w_full().h(1).bg(B.dark))
    .child(div().absolute().top(0).right(0).h_full().w(1).bg(B.dark));
}

// ---- channels

/** A name as a channel: "My Project" reads "#my-project". */
function channel(name) {
  const slug = safeText(name)
    .trim()
    .toLowerCase()
    .replace(/^#+/, "")
    .replace(/[\s,:]+/g, "-");

  return `#${slug || "herdr"}`;
}

/** The channel a group of the nick list stands for. */
function groupChannel(g) {
  if (g.id === "status:needs") return channel(t("channelNeeds"));

  if (g.id === "status:online") return channel(t("channelOnline"));

  if (g.offline) return channel(t("channelOffline"));

  return channel(g.title);
}

// ---- nick list

class MircContacts extends Contacts {
  /** A caption instead of a picture: "Nicklist", and how many are in or have news. */
  header(S, list) {
    const h = S.header;
    const unread = list.filter((c) => c.state === "done");
    const count = list.filter((c) => c.kind === "agent").length;

    const news = div()
      .id("unread")
      .flex_none()
      .cursor_pointer()
      .tooltip(t("unread"))
      .text_color(unread.length ? S.irc.highlight : h.status)
      .on_click(() => {
        if (unread[0]) run("agent.focus", { terminal: unread[0].address });
      })
      .child(unread.length ? t("unreadCount", { n: unread.length }) : t("nicks", { n: count }));

    return raised(
      S,
      h_flex()
        .relative()
        .flex_none()
        .w_full()
        .h(20)
        .px(6)
        .gap(6)
        .items_center()
        .bg(h.from)
        .child(div().flex_1().min_w(0).truncate().font_weight(700).text_color(h.name).child(t("nicklist")))
        .child(news),
    );
  }

  /** A nick: its prefix and name in the text font, colored by state. */
  row(S, c) {
    const color = c.focused ? S.list.selectedText : S.nick[c.state] ?? S.text;
    const list = c.focused ? { ...S.list, blocked: S.list.focusedBlocked } : S.list;
    const look = { ...S, list, text: color, muted: c.focused ? S.bevel.face : S.muted };

    return typed(S, super.row(look, c).text_color(color));
  }

  /** A group reads as a channel: "#my-space (3)". */
  group(S, g) {
    return typed(S, super.group(S, { ...g, title: groupChannel(g) }));
  }

  /** One quiet line where the others hang a banner. */
  banner(S) {
    const b = S.banner;

    return sunken(
      S,
      h_flex()
        .relative()
        .flex_none()
        .w_full()
        .h(20)
        .px(6)
        .items_center()
        .bg(b.bg)
        .child(div().flex_1().min_w(0).truncate().text_color(b.sub).child(`${APP} for Herdr`)),
    );
  }

  /** "* nick has joined #channel", as the channel window would say it. */
  say(who, S, state) {
    const joined = state === "online";
    const icon = art(S, `status-${state}.svg`);
    const timeout = joined ? 6000 : 4000;

    if (who.length > 3) {
      notify({ title: t(joined ? "joinedMany" : "quitMany", { n: who.length }), body: "", icon, level: "info", timeout });

      return;
    }

    for (const c of who) {
      const action = joined ? { name: "agent.focus", args: { terminal: c.address } } : undefined;
      const title = t(joined ? "joined" : "quit", { name: c.name, channel: channel(c.spaceName) });

      notify({ title, body: safeText(c.message), icon, level: "info", timeout, action });
    }
  }
}

// ---- pane title bars

function caption(S, id, icon, tip, onClick) {
  return div()
    .id(id)
    .flex_none()
    .w(18)
    .h(18)
    .cursor_pointer()
    .tooltip(tip)
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((_e, cx) => {
      cx.stop_propagation();
      onClick();
    })
    .child(image(art(S, icon)).w(18).h(18));
}

class MircConvo extends Convo {
  /** A window title: "@nick [Needs you]: what it's doing". */
  who(S, f) {
    const C = S.convo;
    const color = f.p.focused ? C.focusText : C.text;

    return typed(
      S,
      h_flex()
        .flex_1()
        .min_w(0)
        .gap(8)
        .items_center()
        .text_color(color)
        .child(div().flex_none().max_w(240).truncate().child(nick(S, f.name, f.state)))
        .child(div().flex_none().child(`[${t(STATE_LABEL[f.state])}]`))
        .when(Boolean(f.message), (x) => x.child(div().flex_1().min_w(0).truncate().child(f.message))),
    );
  }

  /** The window's buttons: the same five actions, as gray caption buttons. */
  tools(S, id) {
    return h_flex()
      .flex_none()
      .gap(2)
      .items_center()
      .child(caption(S, `inv-${id}`, "tb-invite.svg", t("splitRight"), () => run("pane.split", { direction: "right", pane: id })))
      .child(caption(S, `spl-${id}`, "tb-split-down.svg", t("splitDown"), () => run("pane.split", { direction: "down", pane: id })))
      .child(caption(S, `nudge-${id}`, "tb-nudge.svg", t("nudge"), () => nudge(id)))
      .child(div().flex_none().w(2))
      .child(caption(S, `zoom-${id}`, "tb-zoom.svg", t("zoom"), () => run("pane.zoom", { pane: id })))
      .child(caption(S, `close-${id}`, "tb-close.svg", t("closePane"), () => run("pane.close", { pane: id })));
  }
}

// ---- switchbar

class MircTabs extends Tabs {
  /** A switchbar button: raised, pressed in for the shown window, its text colored by news. */
  tab(S, tab, lead) {
    const T = S.tabs;
    const state = lead ? stateOf(lead.status, lead.since) : tab.status ? stateOf(tab.status, null) : null;
    const color = state === "blocked" || state === "done" ? S.nick[state] : T.tabText;
    const look = { ...S, tabs: { ...T, tabText: color, activeText: color } };
    const button = super.tab(look, tab, lead).relative().h(22).mb(2).border_0().min_w(90);

    return tab.active ? sunken(S, button) : raised(S, button);
  }
}

// ---- window chrome

function control(S, id, glyph, command) {
  return raised(
    S,
    own(
      div()
        .id(id)
        .relative()
        .flex_none()
        .w(16)
        .h(14)
        .flex()
        .items_center()
        .justify_center()
        .bg(S.bevel.face)
        .text_color(S.text)
        .font_weight(700)
        .cursor_pointer()
        .on_click(() => run(command))
        .child(glyph),
    ),
  );
}

class MircTitleBar extends TitleBar {
  /** "Retro Chat - [#channel]" on plain navy. */
  render(_cx) {
    const S = skin();
    const tb = S.titlebar;
    const win = appWindow();
    const mac = win?.platform === "macos";
    const active = spaces().find((s) => s.active);
    const title = active ? `${APP} - [${channel(active.name)}]` : APP;

    let bar = h_flex()
      .id("titlebar")
      .size_full()
      .items_center()
      .gap(5)
      .pl(mac ? 74 : 4)
      .pr(4)
      .bg(tb.from)
      .child(image(art(S, "logo.svg")).flex_none().w(16).h(16))
      .child(div().flex_1().min_w(0).truncate().text_size(tb.size).text_color(tb.text).font_weight(700).child(title));

    if (win?.buttons) {
      bar = bar.child(
        h_flex()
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

class MircMenu extends Menu {
  render(cx) {
    return framed(skin(), super.render(cx));
  }
}

class MircDialog extends Dialog {
  render(cx) {
    return framed(skin(), super.render(cx));
  }
}

class MircStatusBar extends StatusBar {
  render(cx) {
    const S = skin();

    return div()
      .relative()
      .size_full()
      .child(super.render(cx))
      .child(div().absolute().top(0).left(0).w_full().h(1).bg(S.bevel.shade));
  }
}

// ---- pop-ups

/** What a pop-up's first line is, from the picture our own alerts carry. */
function lineColor(S, icon) {
  if (typeof icon !== "string") return S.toast.text;

  if (icon.endsWith("status-online.svg")) return S.irc.join;

  if (icon.endsWith("status-offline.svg")) return S.irc.quit;

  return S.toast.text;
}

class MircToast extends Toast {
  /** A small gray window with the news as lines of text. */
  render(_cx) {
    const S = skin();
    const T = S.toast;
    const p = props() ?? {};
    const full = typeof p.body === "string" ? p.body : "";
    const body = safeText(full.split("\n", 1)[0]);
    const more = full.includes("\n");
    const link = Boolean(p.action?.name);
    const title = safeText(p.title);
    const event = title.startsWith("* ");

    const band = h_flex()
      .flex_none()
      .h(18)
      .mx(3)
      .mt(3)
      .px(3)
      .gap(4)
      .items_center()
      .bg(T.band)
      .child(image(art(S, "logo.svg")).flex_none().w(14).h(14))
      .child(div().flex_1().min_w(0).truncate().font_weight(700).text_color(T.title).child(APP))
      .child(
        div()
          .id("toast-x")
          .flex_none()
          .px(3)
          .text_color(T.title)
          .cursor_pointer()
          .on_click((_e, cx) => {
            cx.stop_propagation();
            closeOverlay(p.overlay);
          })
          .child("×"),
      );

    const lines = typed(
      S,
      v_flex()
        .flex_1()
        .min_h(0)
        .mx(4)
        .my(3)
        .px(5)
        .gap(3)
        .justify_center()
        .bg(S.list.bg)
        .border_1()
        .border_color(S.bevel.shade)
        .child(
          div()
            .id("toast-title")
            .truncate()
            .tooltip(title)
            .text_color(event ? lineColor(S, p.icon) : T.text)
            .child(title),
        )
        .when(Boolean(body), (x) =>
          x.child(
            div()
              .id("toast-body")
              .truncate()
              .when(more, (y) => y.tooltip(full))
              .text_color(link ? T.link : S.muted)
              .when(link, (y) => y.underline())
              .child(body),
          ),
        ),
    );

    return root(
      S,
      framed(
        S,
        v_flex()
          .id("toast")
          .size_full()
          .bg(S.bevel.face)
          .cursor_pointer()
          .on_click(() => {
            if (p.action?.name) run(p.action.name, p.action.args ?? {});

            closeOverlay(p.overlay);
          })
          .child(band)
          .child(lines),
      ),
    );
  }
}

export default {
  contacts: MircContacts,
  convo: MircConvo,
  tabs: MircTabs,
  titlebar: MircTitleBar,
  menu: MircMenu,
  dialog: MircDialog,
  statusbar: MircStatusBar,
  toast: MircToast,
};
