// The window's labels in each language the layout offers. `t(key, vars)`
// fills `{name}`-style placeholders.

import { layoutOptions } from "herdr";
import { skin } from "./skin.js";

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
    searchPlaceholder: "Find a contact...",
    unread: "Unread messages: click to open the first",

    to: "To:",
    typing: "{name} is typing a message...",
    lastMessage: "Last message received at {time} on {date}.",
    noConversation: "No conversation selected.",
    onlineCount: "{n} online",

    signedIn: "has just signed in.",
    signedOut: "has signed out.",
    idle: "(idle {time})",
    signedInMany: "{n} contacts have just signed in.",
    signedOutMany: "{n} contacts have signed out.",

    menuFile: "&File",
    menuContacts: "&Contacts",
    menuActions: "&Actions",
    menuTools: "&Tools",
    menuHelp: "&Help",

    newSpace: "New space",
    newTab: "New tab",
    closeTab: "Close tab",
    renameTab: "Rename tab...",
    renameSpace: "Rename space...",
    switchLayout: "Switch layout...",
    startAgent: "Start an agent",
    noKnownAgents: "No agents found on this computer",
    loadingAgents: "Looking for agents...",
    groupBySpace: "Group by space",
    groupByStatus: "Group by status",
    nextAgent: "Next contact",
    prevAgent: "Previous contact",
    nudge: "Send a nudge",
    splitRight: "Invite (split right)",
    splitDown: "Split down",
    zoom: "Zoom conversation",
    closePane: "Close conversation",
    skins: "Skin",
    language: "Language",
    alerts: "Sign-in alerts",
    alertSounds: "Retro sounds for Herdr alerts",
    options: "Options...",
    about: "About Retro Chat",
    herdrHelp: "Herdr help",

    open: "Open conversation",
    pin: "Pin to top",
    unpin: "Unpin",
    rename: "Rename contact...",

    brand: "Messenger",

    aboutTitle: "About Retro Chat",
    aboutBody: "The instant messengers of the 2000s, rebuilt for Herdr. Your agents are your contacts.",
    aboutDisclaimer: "Original art and sounds. Not affiliated with or endorsed by Microsoft.",
    ok: "OK",
    settingsError: "Couldn't save that setting",
    settingsErrorBody: "{reason}. Try again, or change it in Settings.",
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
    searchPlaceholder: "Buscar un contacto...",
    unread: "Mensajes sin leer: hacé clic para abrir el primero",

    to: "Para:",
    typing: "{name} está escribiendo un mensaje...",
    lastMessage: "Último mensaje recibido a las {time} el {date}.",
    noConversation: "No hay ninguna conversación seleccionada.",
    onlineCount: "{n} conectados",

    signedIn: "acaba de iniciar sesión.",
    signedOut: "cerró sesión.",
    idle: "(inactivo {time})",
    signedInMany: "{n} contactos acaban de iniciar sesión.",
    signedOutMany: "{n} contactos cerraron sesión.",

    menuFile: "&Archivo",
    menuContacts: "&Contactos",
    menuActions: "A&cciones",
    menuTools: "&Herramientas",
    menuHelp: "A&yuda",

    newSpace: "Nuevo espacio",
    newTab: "Nueva pestaña",
    closeTab: "Cerrar pestaña",
    renameTab: "Renombrar pestaña...",
    renameSpace: "Renombrar espacio...",
    switchLayout: "Cambiar de layout...",
    startAgent: "Iniciar un agente",
    noKnownAgents: "No se encontraron agentes en esta computadora",
    loadingAgents: "Buscando agentes...",
    groupBySpace: "Agrupar por espacio",
    groupByStatus: "Agrupar por estado",
    nextAgent: "Contacto siguiente",
    prevAgent: "Contacto anterior",
    nudge: "Enviar un zumbido",
    splitRight: "Invitar (dividir a la derecha)",
    splitDown: "Dividir hacia abajo",
    zoom: "Ampliar conversación",
    closePane: "Cerrar conversación",
    skins: "Apariencia",
    language: "Idioma",
    alerts: "Avisos de inicio de sesión",
    alertSounds: "Sonidos retro para los avisos de Herdr",
    options: "Opciones...",
    about: "Acerca de Retro Chat",
    herdrHelp: "Ayuda de Herdr",

    open: "Abrir conversación",
    pin: "Fijar arriba",
    unpin: "Desfijar",
    rename: "Renombrar contacto...",

    brand: "Messenger",

    aboutTitle: "Acerca de Retro Chat",
    aboutBody: "Los mensajeros instantáneos de los 2000, rehechos para Herdr. Tus agentes son tus contactos.",
    aboutDisclaimer: "Arte y sonidos originales. Sin relación ni aval de Microsoft.",
    ok: "Aceptar",
    settingsError: "No se pudo guardar la opción",
    settingsErrorBody: "{reason}. Probá de nuevo o cambiala en Configuración.",
  },
};

export function lang() {
  const l = layoutOptions()?.language;

  return typeof l === "string" && Object.hasOwn(STRINGS, l) ? l : "en";
}

/** One string from a table, as an own key only. */
function from(table, key) {
  return table && Object.hasOwn(table, key) && typeof table[key] === "string" ? table[key] : undefined;
}

/**
 * A label in the window's language. A skin's own `strings` win, so ICQ can
 * say "Occupied" where Messenger says "Busy".
 */
export function t(key, vars) {
  const l = lang();
  const own = skin().strings;
  const text = from(own?.[l], key) ?? from(STRINGS[l], key) ?? from(own?.en, key) ?? from(STRINGS.en, key) ?? key;

  if (!vars) return text;

  return text.replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));
}

/** A label without its `&` access-key marker. */
export function plain(text) {
  return String(text ?? "").replace(/&(.)/, "$1");
}
