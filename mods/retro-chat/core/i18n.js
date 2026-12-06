// The window's labels in each language the layout offers. `t(key, vars)`
// fills `{name}`-style placeholders.

import { layoutOptions } from "herdr";

const STRINGS = {
  en: {
    online: "Online",
    busy: "Busy",
    away: "Away",
    offline: "Offline",
    blocked: "Needs you",
    done: "New message",

    groupNeeds: "Needs you",
    groupOnline: "Online",
    groupOffline: "Offline",
    nobodyOnline: "None of your agents are online.",
    noAgentsHint: "Start one from Contacts > Start an agent.",
    personalPlaceholder: "<Type a personal message>",
    searchPlaceholder: "Search contacts...",
    unread: "Unread messages",

    to: "To:",
    typing: "{name} is typing a message...",
    lastMessage: "Last message received at {time} on {date}.",
    noConversation: "No conversation selected.",
    onlineCount: "{n} online",

    signedIn: "has just signed in.",
    signedOut: "has signed out.",
    signedInMany: "{n} contacts have just signed in.",
    signedOutMany: "{n} contacts have signed out.",
    says: "says:",
    clickToOpen: "Click here to open the conversation.",

    menuFile: "&File",
    menuContacts: "&Contacts",
    menuActions: "&Actions",
    menuTools: "&Tools",
    menuHelp: "&Help",

    newSpace: "New space",
    newTab: "New conversation tab",
    closeTab: "Close conversation tab",
    renameTab: "Rename conversation...",
    renameSpace: "Rename space...",
    switchLayout: "Switch layout",
    startAgent: "Start an agent",
    noKnownAgents: "No agents found on this computer",
    loadingAgents: "Looking for agents...",
    groupBySpace: "Group by space",
    groupByStatus: "Group by status",
    nextAgent: "Go to next contact",
    prevAgent: "Go to previous contact",
    nudge: "Send a nudge",
    splitRight: "Invite someone (split right)",
    splitDown: "Split down",
    zoom: "Enlarge conversation",
    closePane: "Close conversation",
    skins: "Skin",
    language: "Language",
    alerts: "Sign-in alerts",
    alertSounds: "Use retro sounds for Herdr alerts",
    options: "Options...",
    about: "About Retro Chat",
    herdrHelp: "Herdr help",

    open: "Open conversation",
    pin: "Pin to top",
    unpin: "Unpin",
    rename: "Rename contact...",

    aboutTitle: "About Retro Chat",
    aboutBody: "A homage to the instant messengers of the 2000s, for Herdr. Your agents are your contacts.",
    aboutDisclaimer: "Original art and sounds. Not affiliated with or endorsed by Microsoft.",
    ok: "OK",
    settingsError: "Couldn't save the setting",
  },
  es: {
    online: "Conectado",
    busy: "Ocupado",
    away: "Ausente",
    offline: "No conectado",
    blocked: "Te necesita",
    done: "Mensaje nuevo",

    groupNeeds: "Te necesitan",
    groupOnline: "Conectados",
    groupOffline: "No conectados",
    nobodyOnline: "Ninguno de tus agentes está conectado.",
    noAgentsHint: "Iniciá uno desde Contactos > Iniciar un agente.",
    personalPlaceholder: "<Escribí un mensaje personal>",
    searchPlaceholder: "Buscar contactos...",
    unread: "Mensajes sin leer",

    to: "Para:",
    typing: "{name} está escribiendo un mensaje...",
    lastMessage: "Último mensaje recibido a las {time} el {date}.",
    noConversation: "No hay ninguna conversación seleccionada.",
    onlineCount: "{n} conectados",

    signedIn: "acaba de iniciar sesión.",
    signedOut: "cerró sesión.",
    signedInMany: "{n} contactos acaban de iniciar sesión.",
    signedOutMany: "{n} contactos cerraron sesión.",
    says: "dice:",
    clickToOpen: "Hacé clic acá para abrir la conversación.",

    menuFile: "&Archivo",
    menuContacts: "&Contactos",
    menuActions: "A&cciones",
    menuTools: "&Herramientas",
    menuHelp: "A&yuda",

    newSpace: "Nuevo espacio",
    newTab: "Nueva pestaña de conversación",
    closeTab: "Cerrar pestaña de conversación",
    renameTab: "Renombrar conversación...",
    renameSpace: "Renombrar espacio...",
    switchLayout: "Cambiar de layout",
    startAgent: "Iniciar un agente",
    noKnownAgents: "No se encontraron agentes en esta computadora",
    loadingAgents: "Buscando agentes...",
    groupBySpace: "Agrupar por espacio",
    groupByStatus: "Agrupar por estado",
    nextAgent: "Ir al contacto siguiente",
    prevAgent: "Ir al contacto anterior",
    nudge: "Enviar un zumbido",
    splitRight: "Invitar a alguien (dividir a la derecha)",
    splitDown: "Dividir hacia abajo",
    zoom: "Ampliar conversación",
    closePane: "Cerrar conversación",
    skins: "Apariencia",
    language: "Idioma",
    alerts: "Avisos de inicio de sesión",
    alertSounds: "Usar sonidos retro para los avisos de Herdr",
    options: "Opciones...",
    about: "Acerca de Retro Chat",
    herdrHelp: "Ayuda de Herdr",

    open: "Abrir conversación",
    pin: "Fijar arriba",
    unpin: "Desfijar",
    rename: "Renombrar contacto...",

    aboutTitle: "Acerca de Retro Chat",
    aboutBody: "Un homenaje a los mensajeros instantáneos de los 2000, para Herdr. Tus agentes son tus contactos.",
    aboutDisclaimer: "Arte y sonidos originales. Sin relación ni aval de Microsoft.",
    ok: "Aceptar",
    settingsError: "No se pudo guardar la opción",
  },
};

export function lang() {
  const l = layoutOptions()?.language;

  return typeof l === "string" && Object.hasOwn(STRINGS, l) ? l : "en";
}

export function t(key, vars) {
  const table = STRINGS[lang()];
  const text = table[key] ?? STRINGS.en[key] ?? key;

  if (!vars) return text;

  return text.replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));
}

/** A label without its `&` access-key marker. */
export function plain(text) {
  return String(text ?? "").replace(/&(.)/, "$1");
}
