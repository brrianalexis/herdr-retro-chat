# Retro Chat for Herdr

A [Herdr](https://herdr.dev) layout that turns the window into a 2000s instant messenger. Your agents are your contacts: their status follows what they're doing, a pop-up says when one signs in, and the conversation window shakes when one needs you.

![Retro Chat](layouts/retro-chat.svg)

## Skins

Pick one in Settings > Look, from Tools > Skin inside the window, or with the palette's "Retro Chat: next skin" (the palette commands are handled by the title bar, so they work while the layout is shown).

| Skin | Homage to |
|---|---|
| `msn7` | Messenger 7 (2005): Windows XP blues, buddy status icons |
| `wlm85` | Live Messenger 8.5 (2007): Vista sky blues, glossy status pills, a search box |

The same layout also offers English or Spanish labels, grouping contacts by space or by status, and sign-in alerts on or off.

## What you see

- **Title bar** with the skin's gradient.
- **Menu bar**: File (spaces and tabs), Contacts (start an agent this computer has, grouping), Actions (next contact, nudge, split, enlarge, close), Tools (skin, language, alerts, options), Help.
- **Contact list**: your picture framed in your overall status, your name and the shown space as your personal message, an envelope with how many agents finished while you weren't looking, then your agents grouped by space (or by status). Plain terminals sit under Offline. The banner closes the column.
- **Conversation tabs**: the shown space's tabs, each with its most urgent status.
- **Conversation window**: every pane gets a header with "To: <agent> (<status>)" and a toolbar: invite (split right), split down, enlarge, nudge and close.
- **Status bar**: "<agent> is typing a message..." while the focused agent works, else when its last message came in.

## How agents map to statuses

| Herdr | Messenger |
|---|---|
| working | Busy |
| blocked | Needs you: the row flashes and the conversation window shakes |
| done | New message (counts in the envelope) |
| idle | Online, then Away after 15 minutes |
| plain terminal | Offline |

## Install

```sh
git clone https://github.com/brrianalexis/herdr-retro-chat
cd herdr-retro-chat
sh install.sh           # copies the files into ~/.config/herdr-app
sh install.sh --link    # or symlinks them, to hack on it
sh install.sh --remove  # takes them out again
```

Then pick Retro Chat in Settings > Look. `HERDR_APP_HOME` selects another Herdr home. The script never replaces files it didn't install.

With `--link`, Herdr's hot reload doesn't see edits made through the link. After pulling or editing, run `sh install.sh --link` again: recreating the links reloads the mod.

## What it touches

- It reads Herdr's own state (spaces, tabs, panes, agents) and runs Herdr commands when you click.
- The menu bar asks Herdr which agents this computer has (`knownAgents`) when it shows, for Contacts > Start an agent; Herdr runs a check in your shell for that.
- Changing an option from the menus writes `settings.json` in the Herdr home, under `layouts.<layout name>` (`layouts.retro-chat` when installed as is), exactly as Settings > Look does.
- Tools > "Use retro sounds for Herdr alerts" points `settings.json`'s `sounds.done` and `sounds.blocked` at this mod's sounds and keeps what was there under `layouts.<layout name>.prev_sounds`; turning it off puts those back. Turn it off before `install.sh --remove`, which warns if you didn't.
- It makes no network requests and runs no programs of its own.

## Layout of this repo

It mirrors the Herdr home, so installing is copying these folders there.

```
layouts/retro-chat.json   the layout, with its options
layouts/retro-chat.svg    its picture in Settings
themes/retro-chat.json    the light theme
mods/retro-chat/          the mod: main.js, core/, roles/, skins/, sounds/, fonts/, art/
```

`mods/retro-chat/art/generate.py` redraws every SVG and `mods/retro-chat/art/sounds.sh` resynthesizes every sound (needs ffmpeg).

## Credits

All art and sounds are original, drawn and synthesized for this project. The wlm85 skin uses [Selawik](https://github.com/microsoft/Selawik) (SIL Open Font License 1.1). Messenger, MSN and Windows Live are trademarks of Microsoft; this project is a homage and isn't affiliated with or endorsed by Microsoft.
