// Live Messenger 8.5 (2007): soft Vista sky blues, glossy status pills,
// colored picture frames, a search box over the list and rounded selections.

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  font: "Selawik",
  fallbackFont: "Tahoma",
  titleFont: "Selawik",
  size: 12,

  text: "#1e2a36",
  muted: "#7a8a99",
  link: "#0066cc",
  accent: "#1e5a96",

  titlebar: { from: "#eaf4fc", to: "#bcd8f0", text: "#1e3957", bold: false, size: 13 },
  menubar: { bg: "#eef5fc", text: "#1e2a36", hover: "#dcebfc", hoverText: "#1e2a36", border: "#c3d9ee" },

  header: { from: "#bfdcf3", to: "#f3f9fe", border: "#c3d9ee", name: "#1e2a36", status: "#4f6478" },
  strip: null,
  list: {
    bg: "#ffffff",
    group: "#22405f",
    groupCount: "#7a8a99",
    hover: "#eef6fe",
    hoverBorder: "#cfe4f9",
    selected: "#dcebfc",
    selectedBorder: "#99c9f5",
    blocked: "#ffe2c2",
    rowHeight: 21,
    radius: 3,
  },
  search: { bg: "#ffffff", border: "#a9c6e2", text: "#1e2a36", placeholder: "#8a9aa9", radius: 2 },
  banner: { bg: "#0d3a75", border: "#0a2f5f", text: "#ffffff", sub: "#cfe4f9" },

  tabs: {
    bg: "#e3f0fb",
    border: "#a9c6e2",
    tab: "#eef6fe",
    tabText: "#1e2a36",
    active: "#ffffff",
    activeText: "#1e2a36",
    hover: "#f7fbff",
    radius: 4,
  },
  convo: {
    from: "#f7fbff",
    to: "#e3f0fb",
    focusFrom: "#ffffff",
    focusTo: "#cfe4f9",
    border: "#c3d9ee",
    toLabel: "#4f6478",
  },
  status: { bg: "#eef5fc", text: "#4f6478", border: "#c3d9ee" },

  menu: {
    bg: "#ffffff",
    border: "#a9c6e2",
    text: "#1e2a36",
    hover: "#dcebfc",
    hoverText: "#1e2a36",
    disabled: "#a8b4bf",
    sep: "#dde8f2",
    gutter: "#f3f9fe",
    radius: 3,
  },
  toast: { title: "#1e5a96", text: "#1e2a36", link: "#0066cc", band: "#e3f0fb", border: "#a9c6e2", radius: 3 },
  dialog: { bg: "#f3f9fe", border: "#a9c6e2", button: "#ffffff", buttonBorder: "#7fa9d1" },
};
