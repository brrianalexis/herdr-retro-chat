// iChat (2003 to 2007): the Mac OS X buddy list. Unified gray metal from the
// title bar down, round glass status gems, a status line under every name,
// large rounded buddy pictures and capsule buttons.

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  font: "Lucida Grande",
  fallbackFont: "Verdana",
  titleFont: "Lucida Grande",
  size: 12,

  text: "#1f1f1f",
  muted: "#7d7d7d",
  link: "#2a62c4",
  accent: "#3875d7",

  titlebar: { from: "#ececec", to: "#d2d2d2", text: "#2e2e2e", bold: false, size: 13 },
  menubar: { bg: "#00000000", from: "#d2d2d2", to: "#b4b4b4", text: "#262626", hover: "#00000022", hoverText: "#000000", border: "#7f7f7f" },

  header: { from: "#f6f6f6", to: "#dcdcdc", border: "#a3a3a3", name: "#111111", status: "#5c5c5c" },
  strip: null,
  list: {
    bg: "#ffffff",
    group: "#59606b",
    groupCount: "#8d939c",
    groupBand: "#eef0f3",
    hover: "#edf2fb",
    hoverBorder: "#edf2fb",
    selected: "#3875d7",
    selectedFrom: "#6ea3ea",
    selectedTo: "#2f69cf",
    selectedBorder: "#2a5db8",
    selectedText: "#ffffff",
    selectedSub: "#dce8fb",
    blocked: "#ffd9a0",
    rowHeight: 36,
    radius: 0,
  },
  search: null,
  banner: { bg: "#dcdcdc", from: "#f2f2f2", to: "#cfcfcf", border: "#a3a3a3", text: "#3a3a3a", sub: "#6a6a6a" },

  tabs: {
    bg: "#cfcfcf",
    border: "#9a9a9a",
    tab: "#dcdcdc",
    tabText: "#3a3a3a",
    active: "#f4f4f4",
    activeText: "#111111",
    hover: "#e8e8e8",
    radius: 5,
  },
  convo: {
    from: "#eeeeee",
    to: "#dadada",
    focusFrom: "#f8f8f8",
    focusTo: "#d3d3d3",
    border: "#a3a3a3",
    toLabel: "#5c5c5c",
  },
  status: { bg: "#dcdcdc", text: "#3f3f3f", border: "#a3a3a3" },

  menu: {
    bg: "#f9f9f9",
    border: "#b2b2b2",
    text: "#1f1f1f",
    hover: "#3875d7",
    hoverText: "#ffffff",
    disabled: "#a6a6a6",
    sep: "#dcdcdc",
    gutter: "#f9f9f9",
    radius: 5,
  },
  toast: { title: "#111111", text: "#1f1f1f", link: "#2a62c4", band: "#d6e6fb", border: "#86abe3", radius: 10 },
  dialog: { bg: "#ececec", border: "#8a8a8a", button: "#3f82e6", buttonBorder: "#2456b0" },

  // The pictures a tinted program glyph sits on when its program has no tile.
  picture: { tile: "#5d93e0", glyph: "#ffffff", border: "#00000040" },

  sounds: ["message", "online", "offline"],


  strings: {
    en: {
      online: "Available",
      away: "Idle",
      offline: "Offline",
      groupOnline: "Buddies",
      groupOffline: "Offline",
      onlineCount: "{n} available",
      signedIn: "is now available.",
      signedOut: "went offline.",
      signedInMany: "{n} buddies are now available.",
      signedOutMany: "{n} buddies went offline.",
      nobodyOnline: "None of your buddies are available.",
      unread: "New messages: click to open the first",
      noUnread: "No new messages",
      chatWith: "Chat with",
      aboutDisclaimer: "Original art and sounds. Not affiliated with or endorsed by Apple.",
    },
    es: {
      online: "Disponible",
      away: "Inactivo",
      offline: "Desconectado",
      groupOnline: "Contactos",
      groupOffline: "Desconectados",
      onlineCount: "{n} disponibles",
      signedIn: "ahora está disponible.",
      signedOut: "se desconectó.",
      signedInMany: "{n} contactos ahora están disponibles.",
      signedOutMany: "{n} contactos se desconectaron.",
      nobodyOnline: "Ninguno de tus contactos está disponible.",
      unread: "Mensajes nuevos: hacé clic para abrir el primero",
      noUnread: "No hay mensajes nuevos",
      chatWith: "Chat con",
      aboutDisclaimer: "Arte y sonidos originales. Sin relación ni aval de Apple.",
    },
  },
};
