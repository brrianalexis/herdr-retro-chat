# Writing a skin

A skin is a homage to one instant messenger. It is one folder,
`mods/retro-chat/skins/<id>/`, and becomes its own Herdr layout,
`retro-chat-<id>`, when you run the build. This guide is the contract:
follow it and your skin needs no changes outside its folder.

## The rules that matter most

- **Evoke, never copy.** Every picture, sound and color is your own
  work. No logos, mascots, screenshots, sound clips or fonts taken from
  the original. A yellow figure mid-stride says AIM; the AIM running man
  doesn't belong here. Fonts must be openly licensed (OFL or similar)
  or ones the system already has.
- **Names identify, they don't brand.** The skin's `name` in
  `skin.json` says what it pays homage to ("AIM Buddy List"). The window
  itself says "Retro Chat", and About carries the disclaimer.
- **Stay in your folder.** If your skin needs something the contract
  doesn't offer, keep the core change small and generic (any skin could
  use it), put it in its own commit, and call it out in your report.
- **Generated files are generated.** Never edit `layouts/retro-chat-*`,
  `themes/retro-chat-*`, `skins/index.js` or `skins/roles.js` by hand.
  Run `python3 scripts/build.py`.

## The folder

```
skins/<id>/
  skin.json     name, year, menu order, description, layout changes
  skin.js       design tokens (colors, fonts, sizes, features)
  theme.json    the terminal theme for this skin's layout
  preview.svg   320x200 schematic for Settings > Look
  art.py        draws the skin's pictures (build(skin_id))
  roles.js      optional: roles this skin replaces
  sounds/       optional: the skin's own sounds (see Sounds)
  sounds.sh     optional: the script that synthesizes them
  <tree>.json   optional: a whole tree, named by layout.tree in skin.json
```

`<id>` is 2 to 16 lowercase letters and digits, starting with a letter
(`aim`, `icq2003`, `mirc`).

## skin.json

```json
{
  "name": "AIM Buddy List",
  "year": 2003,
  "order": 30,
  "description": "One line for the About box and the docs.",
  "layout": {
    "nodes": {
      "root": { "background": "#c0c0c0" },
      "sidebar": { "size": { "px": 220 } }
    }
  }
}
```

- `order` sorts the skin in Tools > Skin and in the palette's next skin.
  The existing ones use 10 (msn7) and 20 (wlm85); pick a free multiple
  of 10.
- `layout.nodes` deep-merges into the template (`src/layout.json`) by
  node id: objects merge, other values replace. The ids are `root`,
  `titlebar`, `menubar`, `body`, `sidebar`, `work`, `tabs`, `main` and
  `statusbar`. Look at `src/layout.json` for their fields; `main` holds
  the pane frames (`content.pane`: background, border, focus, radius,
  gap, header height).
- `layout.tree` names a `.json` file in your folder (just the file name) holding a whole tree
  (`{ "children": [...] }`), for skins whose structure differs, such as a
  nick list on the right. Keep every role the template has, and keep the
  `options` (language, grouping, alerts) on the root, which the build
  copies from the template. `nodes` then patches your tree.

## skin.js

Tokens only: this file must not import anything, because `core/skin.js`
loads it and an import here makes a cycle. Copy `skins/msn7/skin.js` and
change it: the base roles read every key it has, so keep them all (nothing
checks this; a missing one shows up as a broken role). Beyond those:

| Key | What it does |
|---|---|
| `font`, `fallbackFont`, `titleFont`, `size` | UI font, the font to use while it's missing, title font, base size in px |
| `strip` | `null`, or the colored strip left of the list (msn7) |
| `search` | `null`, or the search box over the list (wlm85) |
| `strings` | `{ en: { key: "text" }, es: { ... } }`: replaces any label in `core/i18n.js`. ICQ says `busy: "Occupied"`. `brand` is the word in the title bar, pop-ups and banner ("Messenger"), and `aboutDisclaimer` names whose trademark the skin evokes |
| `features.idle` | `true` shows "(idle 15m)" after quiet contacts (AIM). Reword with `strings.idle` |
| `features.statusIcons` | `false` hides status icons next to names (mIRC) |
| `prefix` | `{ blocked: "@", busy: "+" }`: written before names by state (mIRC) |
| `sounds` | names of the sounds this skin brings (see Sounds) |

States are `online`, `busy`, `away`, `blocked`, `done` and `offline`.
They come from Herdr: working is busy, blocked is "needs you", done is a
new message, idle is online, idle for 15 minutes is away, and terminals
without an agent are offline. Your labels can rename them; they can't
add states.

## roles.js

When tokens aren't enough, replace a role. Extend the base class and
override only what differs:

```js
import Contacts from "../../roles/contacts.js";
import { h_flex } from "gpui-base";

class AimContacts extends Contacts {
  header(S, list) {
    return h_flex(); // the Buddy List has no picture header
  }
}

export default { contacts: AimContacts };
```

The roles and their methods you can override:

| Role | Methods |
|---|---|
| `contacts` | `header`, `searchRow`, `row`, `group`, `list`, `strip`, `banner`, `say` (sign-in pop-ups) |
| `convo` | `facts`, `who`, `tools`, `background` |
| `tabs` | `tab` |
| `menu` | `item` |
| `titlebar`, `menubar`, `statusbar`, `dialog`, `toast` | `render` |

Helpers live in `core/kit.js` (`gradient`, `statusIcon`, `nick`,
`idleText`, `openMenu`, `sfx`, ...) and `core/model.js` (the contact
list). `roles/contacts.js` also exports `openContact`, `contactMenu` and
`userName`, for a skin that redraws rows or the header from scratch. Read
the base role before overriding it: keep its ids, clicks and
keyboard behavior. Style hovers (`.hover()`) don't fire inside popups:
use `on_hover` with state, as `roles/menu.js` does.

## Art

`art.py` is required. It exposes `build(skin_id)` and writes into
`skins/<id>/` with the helpers in `art/lib.py` (`svg`, `write`, `lin`,
`rad`). `art/messenger.py` draws only msn7 and wlm85; a new skin draws its
own pictures, and may import that module's pieces (`buddy`, `badge`, ...)
if they fit. Run
`python3 mods/retro-chat/art/generate.py` to draw every skin. Static SVG
1.1 only, no scripts, no external references, no embedded bitmaps.

Every skin draws:

| File | Size | Used for |
|---|---|---|
| `status-<state>.svg` for the six states | 16x16 | list rows, pane headers, tabs (14px) |
| `avatar-default.svg` | 96x96 | your picture, pop-ups |
| `avatar-frame-<state>.svg` for online, busy, away, blocked, offline | 112x112 | the frame around your picture |
| `logo.svg` | 20x20 | title bar, pop-ups, About |
| `banner.svg` | 260x60 | the banner under the list |
| `group-open.svg`, `group-closed.svg` | 12x12 | group expanders |
| `tb-invite.svg`, `tb-split-down.svg`, `tb-zoom.svg`, `tb-nudge.svg`, `tb-close.svg` | 24x24 (drawn at 20) | the pane toolbar |

A replaced role may skip pictures it no longer draws; say which in your
report.

## Sounds

Shared sounds are `message`, `online`, `offline`, `nudge` and `typing`
in `mods/retro-chat/sounds/`. A skin may bring its own: put
`skins/<id>/sounds/<name>.mp3` and list the names in `sounds` in
`skin.js`. Synthesize them (see `art/sounds.sh`, ffmpeg with `aevalsrc`,
no samples) from `skins/<id>/sounds.sh`, so they can be regenerated.
With Tools > "Retro sounds for Herdr alerts" on, Herdr's done alert plays
the skin's `message` and its blocked alert the skin's `nudge`.
Keep them short (under 1.5s) and peaking around -3 dBFS.

## Fonts

Put openly licensed `.ttf`/`.otf` files in `mods/retro-chat/fonts/` with
their license next to them (`LICENSE-<Font>.txt`); Herdr loads that
folder. Set `fallbackFont` to a system font for the moment before it
loads.

## Testing

```sh
sh scripts/dev.sh start /tmp/rc-<id> <id>    # isolated window showing your skin
sh scripts/dev.sh reload /tmp/rc-<id> <id>   # after every change
HERDR_APP_HOME=/tmp/rc-<id> herdr-app shot /tmp/rc-<id>.png
sh scripts/dev.sh check                      # before every commit
```

The test window shares Herdr's spaces and agents with the person's own
windows, so look at real states: start an agent, let one finish, let one
block. Never point the scripts at `~/.config/herdr-app`.

Herdr's hot reload doesn't see edits made through the links, so always
`reload` after a change; a window that still shows old text is running
old code.

Test from a checkout whose path has no hidden folder in it (a
`.worktrees/` folder, say): Herdr loads no pictures from there, so every
icon comes up blank while the code is fine.

Herdr also remembers a picture it failed to load until the window
restarts: if pictures went blank while the links were being replaced,
close the test window and `start` it again.

## Done when

- `sh scripts/dev.sh check` passes and `herdr-app status` shows no errors
  with your layout.
- Screenshots show the skin with agents busy, done, blocked, idle and
  away, plain terminals offline, a menu open with a row hovered, a
  sign-in pop-up and the About box.
- Tools > Skin switches to and away from your skin, keeping language and
  grouping.
- Language `es` reads naturally: your `strings` have both languages.
- Nothing in the folder is copied from the original application.
- Commits are atomic, in English, with no session links, and no linter
  warning is silenced with a comment.
