# herdr-retro-chat

A Herdr layout with switchable skins, each one a homage to a chat app from the 90s and 00s. Agents are your contacts: their status, what they are doing, and a sound when they need you.

## Skins

| Skin | Homage to | Status |
|---|---|---|
| `msn7` | MSN Messenger 7 (2005) | planned, first |
| `wlm85` | Windows Live Messenger 8.5 (2007) | planned, second |

Candidates for later: Windows Live Messenger 2009, ICQ, AIM, Yahoo! Messenger, mIRC.

## How it is built

- One mod, `mods/retro-chat/`, holds all the logic: contact list, status mapping, pane header, tabs, toasts, sounds.
- Each skin lives in `mods/retro-chat/skins/<skin>/` and only defines the look: colors, gradients, assets, sizes, and row variants.
- One layout per skin, `layouts/<skin>.json`, mounts the same mod with `props: { skin: "<skin>" }` and names its own theme in `themes/<skin>.json`.
- Switching skin is switching layout. Terminals and agents keep running.

## Layout of this repo

It mirrors the Herdr home (`~/.config/herdr-app/`), so installing is copying or linking these folders there.

```
layouts/             one JSON per skin
themes/              one terminal and panel theme per skin
mods/retro-chat/     the mod and its skins
references/          local screenshots for visual reference (not committed)
```

## Assets

All art and sounds are redrawn or recreated for this project. Nothing is copied from the original apps.
