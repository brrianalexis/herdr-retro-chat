// The menu bar: File, Contacts, Actions, Tools, Help. Each opens a popup
// menu under itself. Contacts > Start an agent lists the agents this
// computer has (Herdr's knownAgents).

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { knownAgents, layoutOptions, focused, panes, shared, setShared, closeOverlay } from "herdr";
import { skin, SKINS } from "../core/skin.js";
import { t, plain } from "../core/i18n.js";
import { root, openMenu, below, alertSoundsOn, OPEN_MENU } from "../core/kit.js";

const BAR_HEIGHT = 22;

function fileMenu() {
  return [
    { label: t("newSpace"), act: { run: ["space.new"] } },
    { label: t("newTab"), act: { run: ["tab.new"] } },
    { sep: true },
    { label: t("renameTab"), act: { run: ["tab.rename"] } },
    { label: t("renameSpace"), act: { run: ["space.rename"] } },
    { sep: true },
    { label: t("closeTab"), act: { run: ["tab.close"] } },
    { sep: true },
    { label: t("switchLayout"), act: { run: ["layout.switch"] } },
  ];
}

function contactsMenu(known) {
  const by = layoutOptions()?.group_by;
  const items = [{ label: t("startAgent"), disabled: true, header: true }];

  if (known === null) items.push({ label: t("loadingAgents"), disabled: true });
  else if (!known.length) items.push({ label: t("noKnownAgents"), disabled: true });
  else {
    for (const a of known) items.push({ label: `   ${a.name}`, act: { run: ["tab.new", { argv: a.run }] } });
  }

  items.push(
    { sep: true },
    { label: t("groupBySpace"), checked: by !== "status", act: { option: ["group_by", "space"] } },
    { label: t("groupByStatus"), checked: by === "status", act: { option: ["group_by", "status"] } },
  );

  return items;
}

function actionsMenu() {
  const pane = focused()?.pane ?? null;
  const p = pane ? panes().find((x) => x.pane === pane) : null;

  return [
    { label: t("nextAgent"), act: { run: ["agent.next"] } },
    { label: t("prevAgent"), act: { run: ["agent.prev"] } },
    { sep: true },
    { label: t("nudge"), act: { nudge: pane ?? true } },
    { sep: true },
    { label: t("splitRight"), disabled: !pane, act: { run: ["pane.split", { direction: "right" }] } },
    { label: t("splitDown"), disabled: !pane, act: { run: ["pane.split", { direction: "down" }] } },
    { label: t("zoom"), disabled: !pane, checked: Boolean(p?.zoomed), act: { run: ["pane.zoom"] } },
    { label: t("closePane"), disabled: !pane, act: { run: ["pane.close"] } },
  ];
}

function toolsMenu() {
  const o = layoutOptions() ?? {};
  const items = [{ label: t("skins"), disabled: true, header: true }];

  const shown = skin().id;

  for (const S of Object.values(SKINS)) {
    items.push({ label: `   ${S.name} (${S.year})`, checked: shown === S.id, act: { skin: S.id } });
  }

  items.push(
    { sep: true },
    { label: t("language"), disabled: true, header: true },
    { label: "   English", checked: o.language !== "es", act: { option: ["language", "en"] } },
    { label: "   Español", checked: o.language === "es", act: { option: ["language", "es"] } },
    { sep: true },
    { label: t("alerts"), checked: o.contact_alerts !== false, act: { option: ["contact_alerts", o.contact_alerts === false] } },
    { label: t("alertSounds"), checked: alertSoundsOn(), act: { alertSounds: true } },
    { sep: true },
    { label: t("options"), act: { run: ["app.settings", { section: "look" }] } },
  );

  return items;
}

function helpMenu() {
  return [
    { label: t("about"), act: { dialog: "about" } },
    { label: t("herdrHelp"), act: { run: ["app.help"] } },
  ];
}

export default class MenuBar {
  init(_p, cx) {
    this.known = null;

    // Shared values persist: a menu left open when the app quit is long gone.
    setShared(OPEN_MENU, null);

    // Looked up ahead, so Contacts opens at once; each opening refreshes it.
    cx.spawn(() => this.loadKnown());
  }

  async loadKnown() {
    try {
      const list = await knownAgents();

      this.known = (Array.isArray(list) ? list : []).filter((a) => a.installed && Array.isArray(a.run) && a.run.length);
    } catch {
      this.known = [];
    }
  }

  /** The menu bar's entry whose menu is open, if any. */
  openEntry() {
    const m = shared(OPEN_MENU);
    const owner = typeof m?.owner === "string" ? m.owner : "";

    return owner.startsWith("menubar:") ? { name: owner.slice(8), overlay: m.overlay } : null;
  }

  open(name, e, cx) {
    const at = below(e, BAR_HEIGHT);
    const owner = `menubar:${name}`;

    if (name === "contacts") {
      openMenu(contactsMenu(this.known), at, owner);
      cx.spawn(() => this.loadKnown());

      return;
    }

    const build = { file: fileMenu, actions: actionsMenu, tools: toolsMenu, help: helpMenu }[name];

    openMenu(build(), at, owner);
  }

  render(_cx) {
    const S = skin();
    const m = S.menubar;
    const shown = this.openEntry();
    const entries = [
      ["file", t("menuFile")],
      ["contacts", t("menuContacts")],
      ["actions", t("menuActions")],
      ["tools", t("menuTools")],
      ["help", t("menuHelp")],
    ];

    return root(
      S,
      h_flex()
        .id("menubar")
        .size_full()
        .items_center()
        .px(4)
        .bg(m.bg)
        .border_b(1)
        .border_color(m.border)
        .children(
          entries.map(([name, label]) =>
            div()
              .id(`menu-${name}`)
              .flex_none()
              .h(BAR_HEIGHT - 4)
              .px(7)
              .flex()
              .items_center()
              .rounded(S.menu.radius)
              .text_color(m.text)
              .hover((s) => s.bg(m.hover).text_color(m.hoverText))
              .when(shown?.name === name, (x) => x.bg(m.hover).text_color(m.hoverText))
              .on_mouse_down("left", (e, cx) => {
                cx.stop_propagation();

                // A second press on the open entry closes its menu, as on Windows.
                if (shown?.name === name) {
                  closeOverlay(shown.overlay);

                  return;
                }

                this.open(name, e, cx);
              })
              // With a menu open, moving along the bar opens the menu under the pointer.
              .on_mouse_move((e, cx) => {
                const now = this.openEntry();

                if (!now || now.name === name) return;

                closeOverlay(now.overlay);
                this.open(name, e, cx);
              })
              .child(plain(label)),
          ),
        ),
    );
  }
}
