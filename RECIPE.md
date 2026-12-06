# Retro Chat

The Herdr window as a 2000s instant messenger. Your agents are your contacts: a contact list with buddy status icons, conversation tabs, a "To:" header on every pane, a status bar that says who is typing, and a pop-up in the corner when an agent signs in. Eight skins, each its own layout (Messenger 7, Live Messenger 8.5, AIM, ICQ, Yahoo! Messenger, mIRC, iChat, Live Messenger 2009), in English or Spanish.

![Retro Chat](preview.png)

## What you see

The base layout is `msn7`; every other skin keeps its regions and roles and changes what the list below says.

Top to bottom, left to right, at zoom 1:

- **Title bar**, 30px, draggable. The skin's vertical gradient (`msn7`: `#3d95ff` to `#0050e0`, white bold Trebuchet MS 13px), an 18px logo and the skin's brand word ("Messenger" for `msn7` and `wlm85`, "Retro Chat" for the rest). On macOS it starts 80px in, after the traffic lights at (12, 9); elsewhere it draws minimize, maximize and close at its right.
- **Menu bar**, 22px: File, Contacts, Actions, Tools, Help (`msn7`: `#f2f1ea`, hover `#316ac5` with white text).
- **Contact list**, 280px wide (220 to 440, resizable):
  - Header with a gradient (white to `#d5e3f6`): a 60px picture inside a 70px frame colored by your most urgent agent status, your login name in bold, "(Status)", the shown space and branch as the personal message (or "<Type a personal message>"), and an envelope with the count of agents that finished while you weren't looking.
  - A 26px `#a9c4e8` strip on the left with a white tab holding the logo.
  - The list: groups with a 12px XP plus or minus box, a bold title and a count. Rows are 20px: 16px status icon, name, then " - " and the agent's live title in gray. The focused agent's row is `#c1d2ee` with a `#316ac5` border.
  - A 72px banner: a 260x60 picture with the brand word in bold 18px and "Retro Chat for Herdr" in 10px over its right side.
- **Conversation tabs**, 30px: the shown space's tabs with rounded tops, a 14px status icon, the label (bold when active), a close button, and a "+" for a new tab.
- **Conversation window**: the active tab's panes on `#d6e4f5` with 6px padding and gaps, white panes with a 1px `#7f9db9` border and `#316ac5` focus. Each pane has a 36px header with a gradient (stronger when focused): "To:", a status icon, the contact's name in bold, "(Status)", the title or folder in gray, and five 20px toolbar icons on the right.
- **Status bar**, 22px: "<Agent> is typing a message..." (pulsing) while the focused agent works, else "Last message received at HH:MM on DD/MM/YYYY.", else "No conversation selected."; "<n> online" at the right.

### The skins

- **`wlm85`**, Live Messenger 8.5 (2007). Selawik 12px (Tahoma until it loads). Pale sky title bar (`#eaf4fc` to `#bcd8f0`, `#1e3957` text, not bold), menu `#eef5fc`. No strip; instead a 22px search box (white, `#a9c6e2` border, radius 2) that filters contacts by name, title and space. Triangle expanders, 21px rows, focused row `#dcebfc` with `#99c9f5` and radius 3. Dark blue banner (`#0d3a75`, white text). Panes on `#e3f0fb` with `#a9c6e2` borders and `#5b9bd5` focus.
- **`aim`**, AIM Buddy List (2001). Gray Windows 98 chrome (`#c0c0c0`, beveled with `#ffffff`, `#dfdfdf`, `#808080`, `#0a0a0a`) in the pixel font Herdr ships with its Windows 98 layout ("Pixelated MS Sans Serif" 11px, Tahoma without it). A 26px navy title bar (`#000080` fading to `#1084d0` at its end) reading "Retro Chat - <name>'s Buddy List" with caption buttons. Menus say People instead of Contacts. No picture header: a compact line with your status and two tabs, Spaces and Status, that pick the grouping. A sunken white list, 17px rows, groups counted "(3/7)", the selected row navy with white text, quiet contacts written "(idle 4m)" in gray. A banner with a yellow figure mid-stride. Every pane is a small window: a 24px title bar (navy when focused, gray otherwise) with caption buttons. Sunken status bar panels. Labels: busy is "Away", away is "Idle", done is "New IM", sign-ins "has signed on.".
- **`icq`**, ICQ Contact List (2001). Green and white: title bar `#4fae3a` to `#1e7a1a`, Tahoma. No picture: a big status flower next to your name. Names are blue (`#0a2a9a`) while a contact is around and red (`#b02a1c`) when it isn't; Online and Offline are ruled dividers. Away long enough reads "(N/A)". A note blinks where the flower was when a message came in. Buttons close the list instead of a banner. Busy is "Occupied", blocked is "Do Not Disturb".
- **`yahoo`**, Yahoo! Messenger (2004). Purple and yellow: title bar `#9668d8` to `#4a1f8a` in Verdana, Arial 12px, smiley status icons. A tab strip (Spaces, Status) between your picture and the list picks the grouping; its active tab has a `#ffcc00` mark. Rows 21px with radius 4. Panes have radius 5. The pane toolbar is round buttons, and the nudge is a labeled "Buzz!". Away is "Be Right Back".
- **`mirc`**, mIRC (1999). Its own tree: title bar 24px, menu bar 22px, then a 28px switchbar of window buttons (the tabs) above a row with the panes on the left and a 200px nick list on the right (130 to 380). Terminals use PxPlus IBM VGA 8x16 at 16px. No status icons: nicks carry prefixes, "@" for blocked and "+" for busy, and are colored (blocked `#ee1c14`, done `#0c0c86`, away and offline `#7a7a7a`). Groups are channels: a space "My Project" is #my-project, and grouping by status gives #needs-you and #online; plain terminals sit in #offline. Each pane gets a 22px window title bar. Pop-ups read "* checkout has joined #shop". Menus say Nicklist and Commands; the nudge is "Send a ping (CTCP)".
- **`ichat`**, iChat (2005). Mac OS X gray metal: title bar `#ececec` to `#d2d2d2`, menu bar 24px, Lucida Grande 12px. Round status gems. Rows are 36px: the name, a status line under it, and the agent's picture at the right; the selected row is a blue gradient (`#6ea3ea` to `#2f69cf`) with white text. Capsule toolbar buttons, 40px pane headers, pop-ups as a speech bubble, a centered About box. Away is "Idle".
- **`wlm2009`**, Live Messenger 2009. Selawik 12px. A scene (`scene.svg`) behind the header, a larger picture in a round glass frame that glows with your status, a round search box (radius 11) reading "Search contacts...". Light and airy: `#eaf7fa` around panes with 8px padding and gaps, radius 6, 22px rows, and a band of glass across each pane header. Online is "Available".

Each skin has a matching terminal theme, `retro-chat-<skin>`.

## How it behaves

- Status mapping: working is Busy (red badge), blocked is Needs you (orange "!" badge, the row flashes `#ffd8a8` and the pane header shakes for 0.9s when it starts), done is New message (envelope), idle is Online, and idle for 15 minutes is Away (clock badge). Terminals without an agent are Offline, listed in a folded Offline group. Skins rename these labels but never add states.
- Grouping (option `group_by`): by space, one group per space with agents, most urgent first and pinned on top; or by status: Needs you, Online. Offline is always last. Group folds are remembered.
- Clicking a contact opens its conversation (`agent.focus`, or space, tab and pane selection for plain terminals). Right-click: Open, Pin or Unpin, Rename, Send a nudge, Close.
- The list publishes its order with `setAgentOrder`, so `agent.next` and `agent.prev` follow it.
- When an agent appears or goes away, and option `contact_alerts` is on, a pop-up says "<name> has just signed in." or "has signed out." (each skin words it its own way) and the online or offline sound plays. Nothing fires for agents already there when the list first shows. More than three at once get one summary pop-up.
- Every notification in the layout, Herdr's included, is drawn as the skin's pop-up: by default an 18px title band with the logo and brand, a 36px picture with a status badge, the title in bold, and the body (blue and underlined when clicking does something).
- Toolbar and Actions: invite (split right), split down, enlarge (zoom), nudge (shakes the header and plays the nudge sound), close.
- Tools: Skin (switches to that skin's layout, carrying language, grouping and alerts), Language, sign-in alerts, "Retro sounds for Herdr alerts" (points `settings.json` sounds at the skin's sounds and back), Options (Settings > Look). Help: About, Herdr help.
- Palette: "Retro Chat: send a nudge" and "Retro Chat: next skin" (skins in their `order`: msn7, wlm85, aim, icq, yahoo, mirc, ichat, wlm2009), read by the title bar role's `nextCommand()` loop.

## Built from

- One layout per skin, `layouts/retro-chat-<skin>.json`, generated by `scripts/build.py` from the template `src/layout.json` and each `skins/<skin>/skin.json`. `layout.nodes` deep-merges into the template by node id; `layout.tree` (mirc) names a whole tree file in the skin's folder, which `nodes` then patches. The template: root column `titlebar` (block, 30px), `menubar` (block, 22px), `body` (row: `sidebar` block 280px, `work` column: `tabs` block 30px, `main` tab block with a pane header, `statusbar` block 22px). Root sets `"titlebar": "none"`, `"traffic_lights": [12, 9]`, `"toast": "retro-chat"` and the `options` `language` (en, es), `group_by` (space, status), `contact_alerts` (switch); the build adds the title, preview and `"theme": "retro-chat-<skin>"`.
- `themes/retro-chat-<skin>.json`: each skin's terminal theme, from `skins/<skin>/theme.json`.
- `mods/retro-chat/`: one mod, dispatching on `props.role`: `titlebar`, `menubar`, `contacts`, `tabs`, `convo` (pane header), `statusbar`, `menu` (popup), `dialog` (About window), and `toast` (props with a title and no role). `core/` holds the skin registry, the translations (`i18n.js`), the contact model and drawing and action helpers. The skin comes from the shown layout's name (`shared("layout")`, copies included).
- `skins/<skin>/`: `skin.js` (tokens: colors, fonts, sizes, `strings` that replace labels per language, `features.idle`, `features.statusIcons`, `prefix`, `sounds`), optional `roles.js` (subclasses of the base roles, overriding only what differs: `header`, `row`, `group`, `banner`, `say`, `who`, `tools`, `background`, `tab`, `render`), `art.py` and its SVGs, optional `sounds/` and `sounds.sh`. The build collects every `roles.js` into the generated `skins/roles.js` and the skins into `skins/index.js`. SKINS.md is the contract for writing one.
- `herdr` functions: `agents`, `panes`, `spaces`, `focused`, `layout`, `layoutOptions`, `setAgentOrder`, `knownAgents`, `run`, `openOverlay`, `closeOverlay`, `notify`, `playSound`, `shared`, `setShared`, `nextCommand`, `readTextFile` and `writeTextFile` (only `settings.json`), `home`, `appHome`, `fonts`, `window`.
- Commands: `agent.focus`, `agent.next`, `agent.prev`, `space.new`, `space.select`, `space.rename`, `tab.new`, `tab.select`, `tab.close`, `tab.rename`, `pane.focus`, `pane.split`, `pane.zoom`, `pane.close`, `pane.rename`, `terminal.pin`, `layout.switch`, `app.settings`, `app.help`, `window.*`.
- Art: original static SVGs drawn by each skin's `art.py` (`art/generate.py` runs them all): six 16px status icons, a 96px default picture, 112px status frames, a 20px logo, a 260x60 banner, 12px expanders and five toolbar icons. Sounds synthesized with ffmpeg (`aevalsrc`, no samples) by `art/sounds.sh` (shared: message, online, offline, nudge, typing) and each skin's `sounds.sh`. Fonts: Selawik (OFL) in `fonts/` for `wlm85` and `wlm2009`; system fonts (Tahoma, Trebuchet MS, Arial, Verdana, Lucida Grande) for the rest, and for `aim` and `mirc` the pixel fonts Herdr ships with its Windows 98 layout.
- `install.sh` copies (or with `--link` symlinks) `layouts/`, `themes/` and `mods/retro-chat` into the Herdr home; the themes are needed, each layout names its own.

## Watch out

- A choice option takes at most six values, and `set` can't change a layout's theme or structure: that's why each skin is its own layout rather than a `skin` option.
- Skin token files must not import anything: `core/skin.js` loads them, so an import there makes a cycle. Role overrides live in `skins/<skin>/roles.js`, collected into the generated `skins/roles.js` that only `main.js` imports.
- Create text input state (`InputState.new`) in `init`, never in render: switching skins live renders the search box for the first time.
- Option changes from the mod's menus write `settings.json` (`layouts.<layout name>.<key>`, the name from `shared("layout")`) with a read-then-conditional-write, and only for declared keys and values. The alert-sounds toggle keeps the replaced paths in the same write, under `prev_sounds`, and only restores ones without control characters or `..`.
- Herdr doesn't reread `settings.json` when a mod writes it: after the write, run `layout.switch` with the shown layout's name so the new options (and sounds) apply.
- Closing a popup overlay stops its pending async work: a menu item that writes `settings.json` must finish before the menu calls `closeOverlay`.
- Style hovers (`.hover()`) don't fire inside popup overlays; track the hovered row with `on_hover` and state.
- Herdr loads no pictures from a path with a hidden folder in it (a checkout under `.worktrees/`, say): every icon comes up blank while the code is fine.
- Herdr remembers a picture it failed to load until the window restarts. If pictures went blank while files were being replaced, restart the window. A first load can take several seconds.
- Hot reload doesn't see edits made through symlinks: after editing a linked install, recreate the links (`sh install.sh --link`) to reload the mod.
- Herdr sizes notification pop-ups itself (about 70px tall): the toast fits two text lines.
- Sign-in alerts compare the agent list between renders; the first render only records it.
- Program-controlled text (titles, pane and tab names, notification text) goes through `safeText`, which drops control and format characters such as bidi overrides.
- Keep one pending repaint timer per shaking header: a `cx.timer.after` per render piles up.
- Every picture, sound and font is original or openly licensed: no logos, mascots, clips or fonts from the messengers the skins evoke. The About box names whose trademark each skin evokes.

## Done when

- `sh scripts/dev.sh check` passes: `python3 scripts/build.py --check` (generated layouts, themes and registry up to date) and `herdr-app check mods/retro-chat`.
- Switching to `retro-chat-msn7` shows the title bar, menu bar, contact list with your agents, tabs, pane headers and status bar with no errors in `herdr-app status`.
- Each of the eight layouts shows its own look with every icon loaded: `aim` gray with "(idle 4m)" names, `mirc` with the nick list on the right and "@" before a blocked nick, `ichat` with 36px rows, `wlm2009` with the scene behind the header.
- Tools > Skin and the palette's "Retro Chat: next skin" go through all eight in order, keeping language and grouping, with the search box appearing for `wlm85` and `wlm2009`.
- Language `es` shows "Para:", "Ocupado", "está escribiendo un mensaje...".
- A notification shows as the skin's pop-up, and clicking it runs its action.
- Clicking a contact focuses its agent; Actions > Send a nudge shakes the focused pane's header.
