// ICQ's contact list (2000 to 2003): a white list under green and white
// Windows-era chrome, a flower per status, blue names for whoever is around
// and red ones for whoever isn't, Online and Offline apart.

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  font: "Tahoma",
  titleFont: "Tahoma",
  size: 11.5,

  text: "#000000",
  muted: "#7f7f7f",
  link: "#0a2a9a",
  accent: "#1f6a08",

  titlebar: { from: "#4fae3a", to: "#1e7a1a", text: "#ffffff", bold: true, size: 13 },
  menubar: { bg: "#eef2e8", text: "#000000", hover: "#2f8a1c", hoverText: "#ffffff", border: "#b9c9b0" },

  header: { from: "#ffffff", to: "#dcefd0", border: "#a9c79c", name: "#000000", status: "#4a5a44" },
  strip: null,
  list: {
    bg: "#ffffff",
    group: "#1f4a12",
    groupCount: "#5a6a54",
    hover: "#eef7e6",
    hoverBorder: "#cfe6c0",
    selected: "#cfe8bf",
    selectedBorder: "#3f9a2a",
    blocked: "#ffd9a0",
    rowHeight: 20,
    radius: 0,

    // This skin's own: name colors, the band behind a space's title and the
    // rules beside Online and Offline.
    name: "#0a2a9a",
    offlineName: "#b02a1c",
    band: "#e3efd9",
    rule: "#a9c79c",
    offlineRule: "#dcb4ac",
  },
  search: null,
  banner: { bg: "#eef2e8", border: "#a9c79c", text: "#000000", sub: "#4a5a44", button: "#f8faf4", buttonBorder: "#6f8f68" },

  tabs: {
    bg: "#dfe9d8",
    border: "#6f8f68",
    tab: "#eef4e8",
    tabText: "#1a1a1a",
    active: "#ffffff",
    activeText: "#000000",
    hover: "#f7fbf3",
    radius: 2,
  },
  convo: {
    from: "#ffffff",
    to: "#e6f2dc",
    focusFrom: "#ffffff",
    focusTo: "#cfe8bf",
    border: "#a9c79c",
    toLabel: "#000000",
  },
  status: { bg: "#eef2e8", text: "#3a4a34", border: "#a9c79c" },

  menu: {
    bg: "#ffffff",
    border: "#6f8f68",
    text: "#000000",
    hover: "#2f8a1c",
    hoverText: "#ffffff",
    disabled: "#a0a0a0",
    sep: "#c9d6c0",
    gutter: "#eef2e8",
    radius: 0,
  },
  toast: { title: "#1f5a10", text: "#000000", link: "#0a2a9a", band: "#cfe8bf", border: "#1f6a08", radius: 0 },
  dialog: { bg: "#eef2e8", border: "#1f6a08", button: "#f8faf4", buttonBorder: "#4a7a40" },

  sounds: ["message"],

  strings: {
    en: {
      brand: "Retro Chat",

      online: "Available",
      busy: "Occupied",
      away: "Away",
      blocked: "Do Not Disturb",
      done: "New message",
      offline: "Offline",
      na: "(N/A)",

      signedIn: "is online.",
      signedOut: "went offline.",
      signedInMany: "{n} contacts are online.",
      signedOutMany: "{n} contacts went offline.",

      unreadNone: "No new messages",
      unreadSome: "{n} new",

      aboutDisclaimer: "Original art and sounds. ICQ is a trademark of its owner, who neither made nor endorses this.",
    },
    es: {
      brand: "Retro Chat",

      online: "Disponible",
      busy: "Ocupado",
      away: "Ausente",
      blocked: "No molestar",
      done: "Mensaje nuevo",
      offline: "Desconectado",
      na: "(No disponible)",

      groupOffline: "Desconectados",

      signedIn: "se conectó.",
      signedOut: "se desconectó.",
      signedInMany: "Se conectaron {n} contactos.",
      signedOutMany: "Se desconectaron {n} contactos.",

      unreadNone: "Sin mensajes nuevos",
      unreadSome: "{n} sin leer",

      aboutDisclaimer: "Arte y sonidos originales. ICQ es una marca de su dueño, que no hizo ni avala esto.",
    },
  },
};
