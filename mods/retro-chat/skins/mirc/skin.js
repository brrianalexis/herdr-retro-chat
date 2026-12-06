// mIRC (about 1995 to 2005): text first. Plain gray Win9x chrome, a nick
// list on the right, a switchbar of windows, and state written as nick
// prefixes ("@" needs you, "+" busy) instead of status icons.

// Tokens only: this file must not import anything (core/skin.js loads it).
export default {
  // Herdr ships this pixel font with its own Win98 mod; Tahoma until it loads.
  font: "Pixelated MS Sans Serif",
  fallbackFont: "Tahoma",
  titleFont: null,
  size: 11,

  // The text font of the nick list, pane titles and pop-ups: the first one
  // the machine has. `monoSize` is the size the pixel font is crisp at.
  mono: ["PxPlus IBM VGA 8x16", "Monaco", "Menlo", "Consolas", "Courier New"],
  monoSize: { "PxPlus IBM VGA 8x16": 16 },

  text: "#000000",
  muted: "#505050",
  link: "#0c0c86",
  accent: "#000080",

  features: { statusIcons: false, idle: false },
  prefix: { blocked: "@", busy: "+" },
  sounds: ["message", "nudge", "online", "offline"],

  // The gray 3D look: face, the lit edge, the shaded edge and the outline.
  bevel: { face: "#c0c0c0", light: "#ffffff", shade: "#808080", dark: "#000000" },

  // Text colors by what a line is, in the spirit of an IRC client's event colors.
  irc: { join: "#0a8f1a", quit: "#0c0c86", action: "#961298", notice: "#84100c", highlight: "#ee1c14" },

  // A nick's color by state.
  nick: { blocked: "#ee1c14", done: "#0c0c86", busy: "#000000", online: "#000000", away: "#7a7a7a", offline: "#7a7a7a" },

  titlebar: { from: "#000080", to: "#000080", text: "#ffffff", bold: true, size: 11 },
  menubar: { bg: "#c0c0c0", text: "#000000", hover: "#000080", hoverText: "#ffffff", border: "#808080" },

  header: { from: "#c0c0c0", to: "#c0c0c0", border: "#808080", name: "#000000", status: "#404040" },
  strip: null,
  list: {
    bg: "#ffffff",
    group: "#000000",
    groupCount: "#505050",
    hover: "#e4e4f0",
    hoverBorder: "#e4e4f0",
    selected: "#000080",
    selectedBorder: "#000080",
    selectedText: "#ffffff",
    blocked: "#ffd0cc",
    // The flash under a focused nick that needs you: dark, so white text reads.
    focusedBlocked: "#800000",
    rowHeight: 17,
    radius: 0,
  },
  search: null,
  banner: { bg: "#c0c0c0", border: "#808080", text: "#000000", sub: "#404040" },

  tabs: {
    bg: "#c0c0c0",
    border: "#c0c0c0",
    tab: "#c0c0c0",
    tabText: "#000000",
    active: "#dcdcdc",
    activeText: "#000000",
    hover: "#cacaca",
    radius: 0,
  },
  convo: {
    from: "#808080",
    to: "#808080",
    focusFrom: "#000080",
    focusTo: "#000080",
    border: "#c0c0c0",
    toLabel: "#ffffff",
    text: "#c0c0c0",
    focusText: "#ffffff",
  },
  status: { bg: "#c0c0c0", text: "#000000", border: "#ffffff" },

  menu: {
    bg: "#c0c0c0",
    border: "#c0c0c0",
    text: "#000000",
    hover: "#000080",
    hoverText: "#ffffff",
    disabled: "#808080",
    sep: "#808080",
    gutter: "#c0c0c0",
    radius: 0,
  },
  toast: { title: "#ffffff", text: "#000000", link: "#0c0c86", band: "#000080", border: "#000000", radius: 0 },
  dialog: { bg: "#c0c0c0", border: "#000000", button: "#c0c0c0", buttonBorder: "#000000" },

  strings: {
    en: {
      nicklist: "Nicklist",
      switchbar: "Switchbar",
      nicks: "{n} nicks",
      unreadCount: "* {n} new",
      channelNeeds: "needs-you",
      channelOnline: "online",
      channelOffline: "offline",

      joined: "* {name} has joined {channel}",
      quit: "* {name} has quit {channel}",
      joinedMany: "* {n} nicks have joined",
      quitMany: "* {n} nicks have quit",

      nobodyOnline: "* No nicks here.",
      noAgentsHint: "Start one from Nicklist > Start an agent.",
      unread: "New messages: click to open the first",

      typing: "* {name} is typing...",
      noConversation: "No window selected.",
      onlineCount: "{n} nicks",

      menuContacts: "&Nicklist",
      menuActions: "&Commands",

      newTab: "New window",
      closeTab: "Close window",
      renameTab: "Rename window...",
      groupBySpace: "Group by channel (space)",
      nextAgent: "Next nick",
      prevAgent: "Previous nick",
      nudge: "Send a ping (CTCP)",
      zoom: "Maximize window",
      closePane: "Close window",
      alerts: "Join and quit alerts",

      open: "Open query",
      rename: "Rename nick...",

      aboutBody: "The chat clients of the 90s and 2000s, rebuilt for Herdr. Your agents are the nicks in your channels.",
      aboutDisclaimer: "Original art and sounds. mIRC is a trademark of mIRC Co. Ltd.; this homage isn't affiliated with or endorsed by them.",
    },
    es: {
      nicklist: "Lista de nicks",
      switchbar: "Barra de ventanas",
      nicks: "{n} nicks",
      unreadCount: "* {n} nuevos",
      channelNeeds: "te-necesitan",
      channelOnline: "conectados",
      channelOffline: "desconectados",

      joined: "* {name} entró a {channel}",
      quit: "* {name} se fue de {channel}",
      joinedMany: "* Entraron {n} nicks",
      quitMany: "* Se fueron {n} nicks",

      nobodyOnline: "* No hay ningún nick acá.",
      noAgentsHint: "Iniciá uno desde Nicks > Iniciar un agente.",
      unread: "Mensajes nuevos: hacé clic para abrir el primero",

      typing: "* {name} está escribiendo...",
      noConversation: "No hay ninguna ventana seleccionada.",
      onlineCount: "{n} nicks",

      menuContacts: "&Nicks",
      menuActions: "&Comandos",

      newTab: "Nueva ventana",
      closeTab: "Cerrar ventana",
      renameTab: "Renombrar ventana...",
      groupBySpace: "Agrupar por canal (espacio)",
      nextAgent: "Nick siguiente",
      prevAgent: "Nick anterior",
      nudge: "Mandar un ping (CTCP)",
      zoom: "Maximizar ventana",
      closePane: "Cerrar ventana",
      alerts: "Avisos de entrada y salida",

      open: "Abrir privado",
      rename: "Renombrar nick...",

      aboutBody: "Los clientes de chat de los 90 y los 2000, rehechos para Herdr. Tus agentes son los nicks de tus canales.",
      aboutDisclaimer: "Arte y sonidos originales. mIRC es una marca de mIRC Co. Ltd.; este homenaje no tiene relación ni aval de ellos.",
    },
  },
};
