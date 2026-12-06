// Live Messenger 2009 (2008 to 2010): the Windows 7-era look. A soft scene
// behind your picture, round-cornered glass frames that glow in your status
// color, aqua glass instead of sky blue, more air between things.

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  font: "Selawik",
  fallbackFont: "Helvetica Neue",
  titleFont: "Selawik",
  size: 12,

  text: "#1c2b33",
  muted: "#7b8c96",
  link: "#1a7fa8",
  accent: "#1f86ad",

  titlebar: { from: "#e6f6fa", to: "#b4e2ee", text: "#17414f", bold: false, size: 13 },
  menubar: { bg: "#f4fbfd", text: "#1c2b33", hover: "#d6f0f7", hoverText: "#12303b", border: "#cfe8ef" },

  // The header draws scene.svg; these colors stand in while it loads, and
  // `to` is what the scene fades into (the search row sits on it).
  header: { from: "#9adbe8", to: "#ffffff", border: "#d5ebf1", name: "#12303b", status: "#3f6170" },
  strip: null,
  list: {
    bg: "#ffffff",
    group: "#1d5266",
    groupCount: "#7b8c96",
    hover: "#eef9fc",
    hoverBorder: "#cdebf3",
    selected: "#d6f0f7",
    selectedBorder: "#8fd0e3",
    blocked: "#ffe2c2",
    rowHeight: 22,
    radius: 4,
  },
  search: { bg: "#ffffff", border: "#b5dbe7", text: "#1c2b33", placeholder: "#8a9ba5", radius: 11 },
  banner: { bg: "#f4fbfd", border: "#d5ebf1", text: "#14506a", sub: "#2f6f86" },

  tabs: {
    bg: "#eaf7fa",
    border: "#b5dbe7",
    tab: "#f4fbfd",
    tabText: "#3f6170",
    active: "#ffffff",
    activeText: "#12303b",
    hover: "#ffffff",
    radius: 6,
  },
  convo: {
    from: "#fafdfe",
    to: "#e3f4f8",
    focusFrom: "#f4fbfd",
    focusTo: "#bfe6f1",
    border: "#cfe8ef",
    toLabel: "#3f6170",
    gloss: "#ffffff80",
  },
  status: { bg: "#f4fbfd", text: "#3f6170", border: "#cfe8ef" },

  menu: {
    bg: "#ffffff",
    border: "#b5dbe7",
    text: "#1c2b33",
    hover: "#d6f0f7",
    hoverText: "#12303b",
    disabled: "#a9b8bf",
    sep: "#e0f0f4",
    gutter: "#f4fbfd",
    radius: 5,
  },
  toast: { title: "#1f86ad", text: "#1c2b33", link: "#1a7fa8", band: "#dff3f8", border: "#b5dbe7", radius: 6 },
  dialog: { bg: "#f4fbfd", border: "#b5dbe7", button: "#ffffff", buttonBorder: "#8fc7da" },

  // The 2009 wording: you're "Available", and the personal message is a
  // quick message you share.
  strings: {
    en: {
      online: "Available",
      groupOnline: "Available",
      onlineCount: "{n} available",
      personalPlaceholder: "Share a quick message",
      searchPlaceholder: "Search contacts...",
    },
    es: {
      online: "Disponible",
      groupOnline: "Disponibles",
      onlineCount: "{n} disponibles",
      personalPlaceholder: "Compartí un mensaje rápido",
      searchPlaceholder: "Buscar contactos...",
    },
  },

  sounds: ["online", "offline"],
};
