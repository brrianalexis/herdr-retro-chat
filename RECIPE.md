# Retro Chat

The Herdr window as a 2000s instant messenger: a contact list of your agents with buddy status icons, conversation tabs, a "To:" header on every pane, a status bar that says who is typing, and a pop-up in the corner when an agent signs in. One layout, two skins (Messenger 7 and Live Messenger 8.5), English or Spanish.

![Retro Chat](preview.png)

## What you see

Top to bottom, left to right, at zoom 1:

- **Title bar**, 30px, draggable. The skin's vertical gradient (`msn7`: `#3d95ff` to `#0050e0`, white bold Trebuchet MS 13px; `wlm85`: `#eaf4fc` to `#bcd8f0`, `#1e3957` Selawik 13px), an 18px two-buddy logo and "Messenger". On macOS it starts 80px in, after the traffic lights at (12, 9); elsewhere it draws minimize, maximize and close at its right.
- **Menu bar**, 22px: File, Contacts, Actions, Tools, Help in the skin's menu colors (`msn7`: `#f2f1ea`, hover `#316ac5` with white text; `wlm85`: `#eef5fc`, hover `#dcebfc`).
- **Contact list**, 280px wide (220 to 440, resizable):
  - Header with a gradient (`msn7`: white to `#d5e3f6`): a 60px picture inside a 70px frame colored by your most urgent agent status, your login name in bold, "(Status)", the shown space and branch as the personal message (or "<Type a personal message>"), and an envelope with the count of agents that finished while you weren't looking.
  - `wlm85` only: a search box (22px, white, `#a9c6e2` border) that filters contacts by name, title and space.
  - `msn7` only: a 26px `#a9c4e8` strip on the left with a white tab holding the logo.
  - The list: groups with a 12px expander (`msn7`: XP plus and minus boxes; `wlm85`: triangles), a bold title and a count. Rows are 20px (`msn7`) or 21px (`wlm85`): 16px status icon, name, then " - " and the agent's live title in gray. The focused agent's row is `#c1d2ee` with a `#316ac5` border (`msn7`) or `#dcebfc` with `#99c9f5` and radius 3 (`wlm85`).
  - A 72px banner: a 260x60 picture with "Messenger" in bold 18px and "Retro Chat for Herdr" over its right side (`msn7`: light, dark blue text; `wlm85`: dark blue, white text).
- **Conversation tabs**, 30px: the shown space's tabs with rounded tops, a 14px status icon, the label (bold when active), a close button, and a "+" for a new tab.
- **Conversation window**: the active tab's panes on `#d6e4f5` (`wlm85`: `#e3f0fb`) with 6px padding and gaps, white panes with a 1px `#7f9db9` border and `#316ac5` focus (`wlm85`: `#a9c6e2` and `#5b9bd5`). Each pane has a 36px header with a gradient (stronger when focused): "To:", a status icon, the contact's name in bold, "(Status)", the title or folder in gray, and five 20px toolbar icons on the right.
- **Status bar**, 22px: "<Agent> is typing a message..." (pulsing) while the focused agent works, else "Last message received at HH:MM on DD/MM/YYYY.", else "No conversation selected."; "<n> online" at the right.

## How it behaves

- Status mapping: working is Busy (red badge), blocked is Needs you (orange "!" badge, the row flashes `#ffd8a8` and the pane header shakes for 0.9s when it starts), done is New message (envelope), idle is Online, and idle for 15 minutes is Away (clock badge). Terminals without an agent are Offline, listed in a folded Offline group.
- Grouping (option `group_by`): by space, one group per space with agents, most urgent first and pinned on top; or by status: Needs you, Online. Offline is always last. Group folds are remembered.
- Clicking a contact opens its conversation (`agent.focus`, or space, tab and pane selection for plain terminals). Right-click: Open, Pin or Unpin, Rename, Send a nudge, Close.
- The list publishes its order with `setAgentOrder`, so `agent.next` and `agent.prev` follow it.
- When an agent appears or goes away, and option `contact_alerts` is on, a pop-up says "<name> has just signed in." or "has signed out." and the online or offline sound plays. Nothing fires for agents already there when the list first shows.
- Every notification in the layout, Herdr's included, is drawn as the messenger pop-up: an 18px title band with the logo and "Messenger", a 36px picture with a status badge, the title in bold, and the body (blue and underlined when clicking does something).
- Toolbar and Actions: invite (split right), split down, enlarge (zoom), nudge (shakes the header and plays the nudge sound), close.
- Tools: skin, language, sign-in alerts, "Use retro sounds for Herdr alerts" (points `settings.json` sounds at this mod's and back), Options (Settings > Look). Help: About, Herdr help.
- Palette: "Retro Chat: send a nudge" and "Retro Chat: next skin", read by the title bar role's `nextCommand()` loop.

## Built from

- `layouts/retro-chat.json`: root column `titlebar` (block), `menubar` (block), `body` (row: `sidebar` block, `work` column: `tabs` block, `main` tab block with a pane header, `statusbar` block). Root sets `"titlebar": "none"`, `"traffic_lights": [12, 9]`, `"toast": "retro-chat"`, `"theme": "retro-chat"` and the `options` `skin` (with a `set` patch for `wlm85` backgrounds and pane frames), `language`, `group_by`, `contact_alerts`.
- `themes/retro-chat.json`: a light theme (white terminals, `#316ac5` accent).
- `mods/retro-chat/`: one mod, dispatching on `props.role`: `titlebar`, `menubar`, `contacts`, `tabs`, `convo` (pane header), `statusbar`, `menu` (popup), `dialog` (About window), and `toast` (props with a title and no role). `core/` holds the skin registry, the translations, the contact model and drawing and action helpers; `skins/<skin>/skin.js` holds each skin's tokens and its SVGs.
- `herdr` functions: `agents`, `panes`, `spaces`, `focused`, `layout`, `layoutOptions`, `setAgentOrder`, `knownAgents`, `run`, `openOverlay`, `closeOverlay`, `notify`, `playSound`, `shared`, `setShared`, `nextCommand`, `readTextFile` and `writeTextFile` (only `settings.json`), `home`, `appHome`, `fonts`, `window`.
- Commands: `agent.focus`, `agent.next`, `agent.prev`, `space.new`, `space.select`, `space.rename`, `tab.new`, `tab.select`, `tab.close`, `tab.rename`, `pane.focus`, `pane.split`, `pane.zoom`, `pane.close`, `pane.rename`, `terminal.pin`, `layout.switch`, `app.settings`, `app.help`, `window.*`.
- Art: original SVGs from `art/generate.py`; sounds synthesized with ffmpeg by `art/sounds.sh`; Selawik (OFL) in `fonts/` for `wlm85`, Tahoma and Trebuchet MS from the system for `msn7`.

## Watch out

- Create text input state (`InputState.new`) in `init`, never in render: switching skins live renders the search box for the first time.
- Option changes from the mod's menus write `settings.json` (`layouts.<layout name>.<key>`, the name from `shared("layout")`) with a read-then-conditional-write, and only for declared keys and values. The alert-sounds toggle keeps the replaced paths in the same write, under `prev_sounds`, and only restores ones without control characters or `..`.
- Closing a popup overlay stops its pending async work: a menu item that writes `settings.json` must finish before the menu calls `closeOverlay`.
- Style hovers (`.hover()`) don't fire inside popup overlays; track the hovered row with `on_hover` and state.
- Herdr doesn't reread `settings.json` when a mod writes it: after the write, run `layout.switch` with the shown layout's name so the new options (and sounds) apply.
- The layout's `set` can't change the theme, so both skins share one light theme; per-skin colors live in the mods and in the `set` patches.
- Herdr sizes notification pop-ups itself (about 70px tall): the toast fits two text lines.
- Sign-in alerts compare the agent list between renders; the first render only records it. More than three at once get one summary pop-up.
- Program-controlled text (titles, pane and tab names, notification text) goes through `safeText`, which drops control and format characters such as bidi overrides.
- Keep one pending repaint timer per shaking header: a `cx.timer.after` per render piles up.

## Done when

- `herdr-app check mods/retro-chat` passes.
- Switching to the layout shows the title bar, menu bar, contact list with your agents, tabs, pane headers and status bar with no errors in `herdr-app status`.
- Changing the skin in Settings > Look (or Tools > Skin) restyles everything at once, including the search box appearing for `wlm85`, without errors.
- Language `es` shows "Para:", "Ocupado", "está escribiendo un mensaje...".
- A notification shows as the messenger pop-up, and clicking it runs its action.
- Clicking a contact focuses its agent; Actions > Send a nudge shakes the focused pane's header.
