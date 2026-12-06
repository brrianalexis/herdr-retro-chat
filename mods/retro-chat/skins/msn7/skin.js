// Messenger 7 (2005): Windows XP Luna blues, buddy status icons, a glossy
// title bar and white lists framed in pale blue.

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  font: "Tahoma",
  titleFont: "Trebuchet MS",
  size: 11.5,

  text: "#000000",
  muted: "#7f7f7f",
  link: "#0033cc",
  accent: "#0a246a",

  titlebar: { from: "#3d95ff", to: "#0050e0", text: "#ffffff", bold: true, size: 13 },
  menubar: { bg: "#f2f1ea", text: "#000000", hover: "#316ac5", hoverText: "#ffffff", border: "#c9c7ba" },

  header: { from: "#ffffff", to: "#d5e3f6", border: "#9bb4d6", name: "#000000", status: "#4d4d4d" },
  strip: { bg: "#a9c4e8", edge: "#7f9db9", tab: "#ffffff" },
  list: {
    bg: "#ffffff",
    group: "#000000",
    groupCount: "#000000",
    hover: "#eef3fa",
    hoverBorder: "#c1d2ee",
    selected: "#c1d2ee",
    selectedBorder: "#316ac5",
    blocked: "#ffd8a8",
    rowHeight: 20,
    radius: 0,
  },
  search: null,
  banner: { bg: "#eef3fa", border: "#c1d2ee", text: "#0a246a", sub: "#3a5a8c" },

  tabs: {
    bg: "#d6e4f5",
    border: "#7f9db9",
    tab: "#e9f0fa",
    tabText: "#1a1a1a",
    active: "#ffffff",
    activeText: "#000000",
    hover: "#f5f8fd",
    radius: 3,
  },
  convo: {
    from: "#ffffff",
    to: "#e4edf8",
    focusFrom: "#ffffff",
    focusTo: "#d0e0f5",
    border: "#9bb4d6",
    toLabel: "#000000",
  },
  status: { bg: "#e4edf8", text: "#3c4f6b", border: "#9bb4d6" },

  menu: {
    bg: "#ffffff",
    border: "#7f9db9",
    text: "#000000",
    hover: "#316ac5",
    hoverText: "#ffffff",
    disabled: "#a0a0a0",
    sep: "#c9c7ba",
    gutter: "#eef3fa",
    radius: 0,
  },
  toast: { title: "#0a246a", text: "#000000", link: "#0033cc", band: "#c6d9f1", border: "#0a246a", radius: 0 },
  dialog: { bg: "#ece9d8", border: "#0a246a", button: "#f4f3ee", buttonBorder: "#003c74" },
};
