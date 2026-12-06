// Yahoo! Messenger 5 to 8 (2002 to 2006): purple chrome, yellow smileys for
// statuses, a tab strip over the contact list, round buttons and the Buzz!

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  font: "Arial",
  titleFont: "Verdana",
  size: 12,

  text: "#1d1230",
  muted: "#7d7390",
  link: "#5a2ca0",
  accent: "#4a1f8a",

  titlebar: { from: "#9668d8", to: "#4a1f8a", text: "#ffffff", bold: true, size: 12.5 },
  menubar: { bg: "#f3eefb", text: "#1d1230", hover: "#6a3bb5", hoverText: "#ffffff", border: "#cdbfe6" },

  header: { from: "#d9c8f5", to: "#f8f4fd", border: "#b9a7d9", name: "#2c1259", status: "#5b4a7a" },
  strip: null,
  list: {
    bg: "#ffffff",
    group: "#4a1f8a",
    groupCount: "#7d7390",
    hover: "#f6f1fd",
    hoverBorder: "#dccdf3",
    selected: "#e6dbf8",
    selectedBorder: "#9a78d6",
    blocked: "#ffe08a",
    rowHeight: 21,
    radius: 4,
  },
  search: null,
  banner: { bg: "#f3eefb", border: "#cdbfe6", text: "#ffffff", sub: "#ffe680" },

  // The tab strip over the list (this skin's own contacts role reads it).
  listTabs: {
    from: "#cbb6ee",
    to: "#b39ae0",
    border: "#8f74c4",
    tab: "#dccdf3",
    tabText: "#3a2466",
    active: "#ffffff",
    activeText: "#2c1259",
    hover: "#efe7fb",
    mark: "#ffcc00",
  },
  // The conversation toolbar's round buttons (this skin's own convo role).
  button: { from: "#ffffff", to: "#e9defa", border: "#a58fd0", hover: "#fff3b8", hoverBorder: "#e0a800", text: "#3a2466" },

  tabs: {
    bg: "#e6dcf6",
    border: "#a58fd0",
    tab: "#efe7fb",
    tabText: "#3a2466",
    active: "#ffffff",
    activeText: "#2c1259",
    hover: "#f8f4fd",
    radius: 7,
  },
  convo: {
    from: "#fbf9fe",
    to: "#ece3fa",
    focusFrom: "#f8f4fd",
    focusTo: "#d9c8f5",
    border: "#b9a7d9",
    toLabel: "#5b4a7a",
  },
  status: { bg: "#ece3fa", text: "#4a3a6b", border: "#b9a7d9" },

  menu: {
    bg: "#ffffff",
    border: "#8f74c4",
    text: "#1d1230",
    hover: "#6a3bb5",
    hoverText: "#ffffff",
    disabled: "#aaa2b8",
    sep: "#dccdf3",
    gutter: "#f3eefb",
    radius: 5,
  },
  toast: { title: "#4a1f8a", text: "#1d1230", link: "#5a2ca0", band: "#d9c8f5", border: "#6a3bb5", radius: 6 },
  dialog: { bg: "#f6f1fd", border: "#6a3bb5", button: "#ffe680", buttonBorder: "#c79a00" },

  sounds: ["nudge"],

  strings: {
    en: {
      online: "Available",
      away: "Be Right Back",
      groupOnline: "Available",
      onlineCount: "{n} available",
      signedIn: "is now available.",
      signedOut: "has signed off.",
      signedInMany: "{n} friends are now available.",
      signedOutMany: "{n} friends have signed off.",
      nudge: "Buzz!",
      personalPlaceholder: "<Type a status message>",
      listBySpace: "Spaces",
      listByStatus: "Status",
      aboutDisclaimer: "Original art and sounds. Not affiliated with or endorsed by Yahoo.",
    },
    es: {
      online: "Disponible",
      away: "Ya vuelvo",
      offline: "Desconectado",
      groupOnline: "Disponibles",
      groupOffline: "Desconectados",
      onlineCount: "{n} disponibles",
      signedIn: "ahora está disponible.",
      signedOut: "se desconectó.",
      signedInMany: "{n} amigos ahora están disponibles.",
      signedOutMany: "{n} amigos se desconectaron.",
      nudge: "¡Zumbido!",
      personalPlaceholder: "<Escribí un mensaje de estado>",
      listBySpace: "Espacios",
      listByStatus: "Estado",
      aboutDisclaimer: "Arte y sonidos originales. Sin relación ni aval de Yahoo.",
    },
  },
};
