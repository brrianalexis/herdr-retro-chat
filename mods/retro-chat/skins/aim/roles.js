// The AIM Buddy List skin's own roles: everything that needs a Windows 98
// bevel, a left-to-right title bar or AIM's way of laying out the list.
//
//   contacts  a compact header (no picture), tabs that pick the grouping,
//             a sunken white list, groups counted "(3/7)", idle names in gray
//   titlebar  the navy title bar with caption buttons
//   convo     every pane as a small window: a title bar with caption buttons
//   menu      the raised gray popup menu
//   toast     the pop-up as a small window
//   statusbar sunken panels

import { div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, closeOverlay, focused, layoutOptions, props, run, window as appWindow } from "herdr";
import Contacts, { contactMenu, openContact, userName } from "../../roles/contacts.js";
import Convo from "../../roles/convo.js";
import Menu from "../../roles/menu.js";
import StatusBar from "../../roles/statusbar.js";
import TitleBar from "../../roles/titlebar.js";
import Toast from "../../roles/toast.js";
import { art, skin, SKINS } from "../../core/skin.js";
import { t } from "../../core/i18n.js";
import { clock, day, gradient, idleText, MENU, nick, nudge, openMenu, own, perform, root, statusIcon } from "../../core/kit.js";
import { overall, paneContactName, safeText } from "../../core/model.js";

// ---- tokens

/**
 * This skin's tokens. A pop-up or menu opened here can outlive a switch to
 * another skin, whose tokens lack the bevel and title colors these roles
 * draw with: they keep drawing as what they are.
 */
function aim(S = skin()) {
  return S?.id === "aim" ? S : SKINS.aim;
}

// ---- bevels

// Layers from the outside in: [right and bottom color, top and left color].
const EDGES = {
  raised: (b) => [[b.dark, b.hi], [b.shadow, b.light]],
  window: (b) => [[b.dark, b.light], [b.shadow, b.hi]],
  sunken: (b) => [[b.hi, b.shadow], [b.light, b.dark]],
  well: (b) => [[b.hi, b.shadow]],
};

/**
 * Wraps content in a Windows 98 edge. An element's border has one color, so
 * each layer is two nested boxes: one draws the top and left, one the right
 * and bottom. Chain size and flex on what comes back.
 */
function bevel(S, kind, content) {
  const layers = EDGES[kind](S.bevel);
  let el = content;

  for (let i = layers.length - 1; i >= 0; i -= 1) {
    const [rb, tl] = layers[i];
    const lit = div().flex().flex_col().flex_1().min_w(0).min_h(0).border_t(1).border_l(1).border_color(tl).child(el);
    let shaded = div().flex().flex_col().min_w(0).min_h(0).border_r(1).border_b(1).border_color(rb).child(lit);

    if (i > 0) shaded = shaded.flex_1();

    el = shaded;
  }

  return el;
}

/** A small raised button holding one glyph or picture. */
function captionButton(S, id, content, tip, onClick) {
  const face = div().flex().flex_1().items_center().justify_center().bg(S.bevel.face).text_color(S.text).child(content);

  return own(
    bevel(S, "raised", face)
      .id(id)
      .flex_none()
      .w(18)
      .h(16)
      .cursor_pointer()
      .when(Boolean(tip), (x) => x.tooltip(tip))
      .on_click((_e, cx) => {
        cx.stop_propagation();
        onClick();
      }),
  );
}

/** One of the toolbar pictures at a caption button's size. */
function glyph(S, file, size = 12) {
  return image(art(S, file)).w(size).h(size);
}

/** A title bar's fill: navy to blue with the keyboard, grays without. */
function titleFill(S, active) {
  return active ? gradient(S.titlebar.from, S.titlebar.end, 90) : gradient(S.inactive.from, S.inactive.end, 90);
}

// ---- the Buddy List

const STATE_LABEL = { online: "online", busy: "busy", away: "away", blocked: "blocked", done: "done", offline: "offline" };

class AimContacts extends Contacts {
  /** One of the two tabs over the list: they pick how it's grouped. */
  groupTab(S, value, label, active) {
    const b = S.bevel;
    const face = div()
      .flex()
      .flex_1()
      .items_center()
      .px(8)
      .border_t(1)
      .border_l(1)
      .border_color(b.hi)
      .bg(b.face)
      .when(active, (x) => x.font_weight(700))
      .child(label);

    return div()
      .id(`group-tab-${value}`)
      .flex()
      .flex_none()
      .h(active ? 20 : 18)
      .border_r(1)
      .border_color(b.dark)
      .cursor_pointer()
      .on_click((_e, cx) => {
        cx.spawn(() => perform({ option: ["group_by", value] }));
      })
      .child(face);
  }

  /** No picture: your name and status on one line, then the grouping tabs. */
  header(shown, list) {
    const S = aim(shown);
    const b = S.bevel;
    const me = overall(list);
    const unread = list.filter((c) => c.state === "done");
    const by = layoutOptions()?.group_by === "status" ? "status" : "space";

    const mail = h_flex()
      .id("unread")
      .flex_none()
      .gap(3)
      .items_center()
      .text_color(S.link)
      .cursor_pointer()
      .tooltip(t("unread"))
      .on_click(() => {
        if (unread[0]) openContact(unread[0]);
      })
      .child(statusIcon(S, "done"))
      .child(`(${unread.length})`);

    const who = h_flex()
      .flex_none()
      .w_full()
      .h(24)
      .px(6)
      .gap(5)
      .items_center()
      .child(statusIcon(S, me))
      .child(div().flex_none().max_w(110).truncate().font_weight(700).text_color(S.header.name).child(userName()))
      .child(div().flex_1().min_w(0).truncate().text_color(S.header.status).child(`(${t(STATE_LABEL[me])})`))
      .child(mail);

    const tabs = h_flex()
      .flex_none()
      .w_full()
      .h(21)
      .px(4)
      .gap(1)
      .items_end()
      .border_b(1)
      .border_color(b.hi)
      .child(this.groupTab(S, "space", t("tabSpaces"), by === "space"))
      .child(this.groupTab(S, "status", t("tabStatus"), by === "status"));

    return v_flex().flex_none().w_full().bg(b.face).child(who).child(tabs);
  }

  row(shown, c) {
    const S = aim(shown);
    const L = S.list;
    const idle = idleText(S, c.state, c.since);
    // Idle and offline buddies are grayed, as their names were.
    const quiet = c.kind !== "agent" || c.state === "away";
    const name = c.focused ? L.selectedText : quiet ? S.muted : S.text;
    const rest = c.focused ? L.selectedText : S.muted;

    let el = h_flex()
      .id(`c-${c.key}`)
      .relative()
      .flex_none()
      .w_full()
      .h(L.rowHeight)
      .pl(16)
      .pr(4)
      .gap(4)
      .items_center()
      .when(c.focused, (x) => x.bg(L.selected))
      .when(!c.focused, (x) => x.hover((s) => s.bg(L.hover)))
      .cursor_pointer()
      .on_click(() => openContact(c))
      .on_mouse_down("right", (_e, cx) => {
        cx.stop_propagation();
        openMenu(contactMenu(c));
      });

    if (c.state === "blocked" && !c.focused) {
      el = el.child(div().absolute().top(0).left(0).size_full().bg(L.blocked).loop("opacity", { from: 0.15, to: 1, period: 900 }));
    }

    const text = h_flex()
      .relative()
      .flex_1()
      .min_w(0)
      .gap(0)
      .child(div().flex_none().max_w(150).truncate().text_color(name).child(nick(S, c.name, c.state)))
      .when(Boolean(idle), (x) => x.child(div().flex_none().pl(4).text_color(rest).child(idle)))
      .when(Boolean(c.message), (x) => x.child(div().flex_1().min_w(0).truncate().text_color(rest).child(` - ${c.message}`)));

    return el.child(div().relative().flex_none().child(statusIcon(S, c.state, 14))).child(text);
  }

  /**
   * "(3/7)": who is there, out of everyone the group could hold. A space
   * counts its agents out of all its terminals; the other groups count
   * themselves out of the whole list.
   */
  count(g) {
    const all = this.everyone ?? [];
    const total = g.space ? all.filter((c) => c.space === g.space).length : all.length;

    return `(${g.contacts.length}/${Math.max(total, g.contacts.length)})`;
  }

  group(shown, g) {
    const S = aim(shown);
    const folded = this.isFolded(g);

    const head = h_flex()
      .id(`g-${g.id}`)
      .flex_none()
      .w_full()
      .h(S.list.rowHeight)
      .px(2)
      .gap(3)
      .items_center()
      .cursor_pointer()
      .on_click((_e, cx) => {
        this.toggleFold(g.id, folded);
        cx.notify();
      })
      .child(image(art(S, folded ? "group-closed.svg" : "group-open.svg")).flex_none().w(12).h(12))
      .child(div().flex_none().max_w(150).truncate().font_weight(700).text_color(S.list.group).child(g.title))
      .child(div().flex_none().text_color(S.list.groupCount).child(this.count(g)));

    let col = v_flex().w_full().flex_none().child(head);

    if (!folded) col = col.children(g.contacts.map((c) => this.row(S, c)));

    return col;
  }

  /** The list in its sunken white field. */
  list(shown, list) {
    const S = aim(shown);
    this.everyone = list;

    return div()
      .flex()
      .flex_1()
      .h_full()
      .min_w(0)
      .min_h(0)
      .px(4)
      .pt(0)
      .pb(4)
      .bg(S.bevel.face)
      .child(bevel(S, "sunken", div().flex().flex_1().min_w(0).min_h(0).bg(S.list.bg).child(super.list(S, list))).flex_1());
  }

  banner(shown) {
    const S = aim(shown);
    const b = S.banner;

    const picture = div()
      .relative()
      .w_full()
      .h(60)
      .overflow_hidden()
      .bg(S.titlebar.from)
      .child(image(art(S, "banner.svg")).absolute().top(0).left(0).w(260).h(60))
      .child(
        v_flex()
          .absolute()
          .top(0)
          .right(8)
          .h(50)
          .justify_center()
          .items_end()
          .child(div().font_weight(700).text_size(S.size + 5).text_color(b.text).child(t("appName")))
          .child(div().text_color(b.sub).child(t("buddyList"))),
      );

    return div().flex().flex_none().w_full().px(4).pb(4).bg(b.bg).child(bevel(S, "sunken", picture).flex_1());
  }
}

// ---- the window's title bar

class AimTitleBar extends TitleBar {
  render(_cx) {
    const S = aim();
    const win = appWindow();
    const mac = win?.platform === "macos";
    const tb = S.titlebar;

    const title = div()
      .relative()
      .flex_1()
      .min_w(0)
      .truncate()
      .font_weight(700)
      .text_size(tb.size)
      .text_color(tb.text)
      .child(t("windowTitle", { name: userName() }));

    let bar = h_flex()
      .id("titlebar")
      .relative()
      .size_full()
      .items_center()
      .gap(5)
      .pl(mac ? 78 : 4)
      .pr(4)
      .child(titleFill(S, true))
      .child(div().relative().flex_none().child(image(art(S, "logo.svg")).w(18).h(18)))
      .child(title);

    if (win?.buttons) {
      bar = bar.child(
        h_flex()
          .relative()
          .flex_none()
          .gap(2)
          .child(captionButton(S, "tb-min", div().mt(7).w(6).h(2).bg(S.text), null, () => run("window.minimize")))
          .child(captionButton(S, "tb-max", glyph(S, "tb-zoom.svg"), null, () => run("window.maximize")))
          .child(captionButton(S, "tb-close", glyph(S, "tb-close.svg"), null, () => run("window.close"))),
      );
    }

    return root(S, bar);
  }
}

// ---- a pane as a small window

class AimConvo extends Convo {
  /** "<icon> <name> - Instant Message (Away) - <the note>", as a window title. */
  who(shown, f) {
    const S = aim(shown);
    const on = f.p.focused;
    const strong = on ? S.titlebar.text : S.inactive.text;
    // Idle time already says "idle": the status after it would say it twice.
    const status = f.state === "away" && f.idle ? "" : `(${t(STATE_LABEL[f.state])})`;

    return h_flex()
      .flex_1()
      .min_w(0)
      .gap(5)
      .items_center()
      .text_color(strong)
      .child(statusIcon(S, f.state))
      .child(div().flex_none().max_w(220).truncate().font_weight(700).child(`${nick(S, f.name, f.state)} - ${t("instantMessage")}`))
      .when(Boolean(f.idle), (x) => x.child(div().flex_none().child(f.idle)))
      .when(Boolean(status), (x) => x.child(div().flex_none().child(status)))
      .when(Boolean(f.message), (x) => x.child(div().flex_1().min_w(0).truncate().child(`- ${f.message}`)));
  }

  tools(shown, id) {
    const S = aim(shown);

    return h_flex()
      .flex_none()
      .gap(2)
      .items_center()
      .child(captionButton(S, `inv-${id}`, glyph(S, "tb-invite.svg"), t("splitRight"), () => run("pane.split", { direction: "right", pane: id })))
      .child(captionButton(S, `spl-${id}`, glyph(S, "tb-split-down.svg"), t("splitDown"), () => run("pane.split", { direction: "down", pane: id })))
      .child(captionButton(S, `nudge-${id}`, glyph(S, "tb-nudge.svg"), t("nudge"), () => nudge(id)))
      .child(div().flex_none().w(2))
      .child(captionButton(S, `zoom-${id}`, glyph(S, "tb-zoom.svg"), t("zoom"), () => run("pane.zoom", { pane: id })))
      .child(captionButton(S, `close-${id}`, glyph(S, "tb-close.svg"), t("closePane"), () => run("pane.close", { pane: id })));
  }

  background(shown, p) {
    const S = aim(shown);

    return titleFill(S, p.focused);
  }
}

// ---- popup menus

class AimMenu extends Menu {
  render(_cx) {
    const S = aim();
    const p = props() ?? {};
    const items = Array.isArray(p.items) ? p.items : [];

    // The edge takes two of the padding's three pixels.
    const body = v_flex()
      .id("menu")
      .flex_1()
      .p(MENU.pad - 2)
      .bg(S.menu.bg)
      .children(items.map((it, i) => this.item(S, it, i, p.overlay)));

    return root(S, bevel(S, "window", body).size_full());
  }
}

// ---- pop-ups

const ICON_FOR_LEVEL = { error: "status-blocked.svg", warning: "status-away.svg", success: "status-done.svg", info: "status-online.svg" };

/** Only our own art, or the Herdr program icons it hands us, are drawn as pictures. */
function safeIcon(icon) {
  return typeof icon === "string" && /^(mods|icons)\/[\w./-]+\.(svg|png)$/.test(icon) && !icon.includes("..") ? icon : null;
}

class AimToast extends Toast {
  render(_cx) {
    const S = aim();
    const T = S.toast;
    const p = props() ?? {};
    const icon = safeIcon(p.icon) ?? art(S, ICON_FOR_LEVEL[p.level] ?? "status-online.svg");
    // The pop-up has room for one line of body; the rest shows on hover.
    const full = typeof p.body === "string" ? p.body : "";
    const body = safeText(full.split("\n", 1)[0]);
    const more = full.includes("\n");
    const link = Boolean(p.action?.name);

    const band = h_flex()
      .relative()
      .flex_none()
      .w_full()
      .h(18)
      .pl(3)
      .pr(2)
      .gap(4)
      .items_center()
      .child(titleFill(S, true))
      .child(image(art(S, "logo.svg")).relative().flex_none().w(14).h(14))
      .child(div().relative().flex_1().min_w(0).truncate().font_weight(700).text_color(T.title).child(t("appName")))
      .child(
        div().relative().flex_none().child(
          captionButton(S, "toast-x", glyph(S, "tb-close.svg", 10), null, () => closeOverlay(p.overlay)).h(14).w(16),
        ),
      );

    const content = h_flex()
      .flex_1()
      .min_h(0)
      .w_full()
      .px(8)
      .gap(8)
      .items_center()
      .child(image(icon).flex_none().w(24).h(24))
      .child(
        v_flex()
          .flex_1()
          .min_w(0)
          .gap(1)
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

    const face = v_flex()
      .id("toast")
      .flex_1()
      .min_h(0)
      .p(1)
      .bg(S.bevel.face)
      .cursor_pointer()
      .on_click(() => {
        if (p.action?.name) run(p.action.name, p.action.args ?? {});

        closeOverlay(p.overlay);
      })
      .child(band)
      .child(content);

    return root(S, bevel(S, "window", face).size_full());
  }
}

// ---- the status bar

class AimStatusBar extends StatusBar {
  render(_cx) {
    const S = aim();
    const all = agents();
    const f = focused();
    const agent = all.find((a) => a.focused) ?? (f?.pane ? all.find((a) => a.pane === f.pane) : null);
    const name = agent ? paneContactName(agent.pane_name, agent.tab, agent.program, agent.app) : "";
    const typing = agent?.status === "working";

    let left = t("noConversation");

    if (typing) left = t("typing", { name });
    else if (typeof agent?.since === "number") left = t("lastMessage", { time: clock(agent.since), date: day(agent.since) });
    else if (agent) left = name;

    const panel = (content) => bevel(S, "well", h_flex().flex_1().min_w(0).px(4).items_center().child(content));

    return root(
      S,
      h_flex()
        .id("statusbar")
        .size_full()
        .px(2)
        .py(2)
        .gap(2)
        .bg(S.status.bg)
        .text_color(S.status.text)
        .child(
          panel(
            div()
              .flex_1()
              .min_w(0)
              .truncate()
              .when(typing, (x) => x.loop("opacity", { from: 0.45, to: 1, period: 1400 }))
              .child(left),
          ).flex_1(),
        )
        .child(panel(div().flex_none().child(t("onlineCount", { n: all.length }))).flex_none()),
    );
  }
}

export default {
  contacts: AimContacts,
  titlebar: AimTitleBar,
  convo: AimConvo,
  menu: AimMenu,
  toast: AimToast,
  statusbar: AimStatusBar,
};
