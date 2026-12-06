// AIM Buddy List (about 1999 to 2005): the gray chrome of Windows 98 and
// 2000, beveled edges, navy title bars, a plain white list with tiny icons,
// and yellow and blue as the only accents.
//
// AIM's words for Herdr's states:
//   online  "Available"
//   busy    "Away": an agent at work left a note, its live title
//   away    "Idle": quiet for a while, grayed, with "(idle 15m)"
//   blocked "Needs you", done "New IM", offline "Offline"

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  // Herdr ships this pixel font with its own Windows 98 layout.
  font: "Pixelated MS Sans Serif",
  fallbackFont: "Tahoma",
  titleFont: null,
  size: 11,

  text: "#000000",
  muted: "#808080",
  link: "#000080",
  accent: "#000080",

  // The base roles draw from and to top to bottom; this skin's own title
  // bars run from `from` to `end`, left to right.
  titlebar: { from: "#000080", to: "#000080", end: "#1084d0", text: "#ffffff", bold: true, size: 11 },
  inactive: { from: "#808080", end: "#b5b5b5", text: "#dfdfdf" },
  menubar: { bg: "#c0c0c0", text: "#000000", hover: "#000080", hoverText: "#ffffff", border: "#808080" },

  bevel: { face: "#c0c0c0", hi: "#ffffff", light: "#dfdfdf", shadow: "#808080", dark: "#0a0a0a" },

  header: { from: "#c0c0c0", to: "#c0c0c0", border: "#808080", name: "#000000", status: "#000000" },
  strip: null,
  list: {
    bg: "#ffffff",
    group: "#000000",
    groupCount: "#000000",
    hover: "#ececec",
    hoverBorder: "#ececec",
    selected: "#000080",
    selectedText: "#ffffff",
    selectedBorder: "#000080",
    blocked: "#ffe58a",
    rowHeight: 17,
    radius: 0,
  },
  search: null,
  banner: { bg: "#c0c0c0", border: "#808080", text: "#ffd21f", sub: "#ffffff" },

  tabs: {
    bg: "#c0c0c0",
    border: "#808080",
    tab: "#b0b0b0",
    tabText: "#000000",
    active: "#c0c0c0",
    activeText: "#000000",
    hover: "#d0d0d0",
    radius: 2,
  },
  convo: {
    from: "#808080",
    to: "#808080",
    focusFrom: "#000080",
    focusTo: "#000080",
    border: "#c0c0c0",
    toLabel: "#ffffff",
  },
  status: { bg: "#c0c0c0", text: "#000000", border: "#808080" },

  menu: {
    bg: "#c0c0c0",
    border: "#0a0a0a",
    text: "#000000",
    hover: "#000080",
    hoverText: "#ffffff",
    disabled: "#808080",
    sep: "#808080",
    gutter: "#c0c0c0",
    radius: 0,
  },
  toast: { title: "#ffffff", text: "#000000", link: "#000080", band: "#000080", border: "#0a0a0a", radius: 0 },
  dialog: { bg: "#c0c0c0", border: "#0a0a0a", button: "#c0c0c0", buttonBorder: "#0a0a0a" },

  features: { idle: true },
  sounds: ["online", "offline"],

  strings: {
    en: {
      online: "Available",
      busy: "Away",
      away: "Idle",
      offline: "Offline",
      blocked: "Needs you",
      done: "New IM",

      groupNeeds: "Needs you",
      groupOnline: "Buddies",
      groupOffline: "Offline",
      nobodyOnline: "None of your buddies are online.",
      noAgentsHint: "Start one from People > Start an agent.",
      unread: "New IMs: click to open the first",

      typing: "{name} is typing...",
      lastMessage: "Last IM received at {time} on {date}.",
      noConversation: "No IM window selected.",

      signedIn: "has signed on.",
      signedOut: "has signed off.",
      signedInMany: "{n} buddies have signed on.",
      signedOutMany: "{n} buddies have signed off.",

      menuContacts: "&People",
      nextAgent: "Next buddy",
      prevAgent: "Previous buddy",
      zoom: "Maximize IM window",
      closePane: "Close IM window",
      alerts: "Sign-on alerts",
      open: "Send an IM",
      rename: "Rename buddy...",

      aboutDisclaimer: "Original art and sounds. Not affiliated with or endorsed by AOL.",

      // This skin's own labels.
      appName: "Retro Chat",
      buddyList: "Buddy List",
      windowTitle: "Retro Chat - {name}'s Buddy List",
      tabSpaces: "Spaces",
      tabStatus: "Status",
      instantMessage: "Instant Message",
    },
    es: {
      online: "Disponible",
      busy: "Ausente",
      away: "Inactivo",
      offline: "Desconectado",
      blocked: "Te necesita",
      done: "Mensaje nuevo",

      groupNeeds: "Te necesitan",
      groupOnline: "Amigos",
      groupOffline: "Desconectados",
      nobodyOnline: "Ninguno de tus amigos está conectado.",
      noAgentsHint: "Iniciá uno desde Gente > Iniciar un agente.",
      unread: "Mensajes nuevos: hacé clic para abrir el primero",

      typing: "{name} está escribiendo...",
      noConversation: "No hay ninguna ventana de mensajes seleccionada.",

      signedIn: "se conectó.",
      signedOut: "se desconectó.",
      signedInMany: "Se conectaron {n} amigos.",
      signedOutMany: "Se desconectaron {n} amigos.",

      menuContacts: "&Gente",
      nextAgent: "Amigo siguiente",
      prevAgent: "Amigo anterior",
      zoom: "Maximizar la ventana de mensajes",
      closePane: "Cerrar la ventana de mensajes",
      alerts: "Avisos de conexión",
      open: "Enviar un mensaje",
      rename: "Renombrar amigo...",

      aboutDisclaimer: "Arte y sonidos originales. Sin relación ni aval de AOL.",

      appName: "Retro Chat",
      buddyList: "Lista de amigos",
      windowTitle: "Retro Chat - Lista de amigos de {name}",
      tabSpaces: "Espacios",
      tabStatus: "Estado",
      instantMessage: "Mensaje instantáneo",
    },
  },
};
