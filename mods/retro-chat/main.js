// Retro Chat: the whole layout is this one mod, in roles. The layout and
// overlays give each copy props { role }:
//   titlebar   the window's title bar
//   menubar    File, Contacts, Actions, Tools, Help
//   contacts   your picture, the contact list (agents) and the banner
//   tabs       the shown space's tabs, as conversation tabs
//   convo      a pane's header: "To: <contact>" and the conversation toolbar
//   statusbar  "<contact> is typing a message..." and friends
//   menu       a popup menu
//   dialog     About and other small windows
// Herdr's notifications come here too (the layout's "toast"): their props
// carry a title instead of a role.

import { View, div } from "gpui-kit";
import { props } from "herdr";
import TitleBar from "./roles/titlebar.js";
import MenuBar from "./roles/menubar.js";
import Contacts from "./roles/contacts.js";
import Tabs from "./roles/tabs.js";
import Convo from "./roles/convo.js";
import StatusBar from "./roles/statusbar.js";
import Menu from "./roles/menu.js";
import Dialog from "./roles/dialog.js";
import Toast from "./roles/toast.js";

const ROLES = {
  titlebar: TitleBar,
  menubar: MenuBar,
  contacts: Contacts,
  tabs: Tabs,
  convo: Convo,
  statusbar: StatusBar,
  menu: Menu,
  dialog: Dialog,
  toast: Toast,
};

function roleOf(p) {
  if (typeof p?.role === "string") return p.role;

  if (p && typeof p.overlay === "string" && "title" in p) return "toast";

  return null;
}

export default class RetroChat extends View {
  init(p, cx) {
    const pr = props() ?? p ?? {};
    const name = roleOf(pr);
    const R = name && Object.hasOwn(ROLES, name) ? ROLES[name] : null;

    this.role = R ? new R() : null;
    this.role?.init?.(pr, cx);
  }

  render(cx) {
    if (!this.role) return div().child(`retro-chat: unknown role "${String(props()?.role)}"`);

    return this.role.render(cx);
  }

  async close(cx) {
    await this.role?.close?.(cx);
  }
}
