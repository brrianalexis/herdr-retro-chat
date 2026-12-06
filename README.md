# Retro Chat for Herdr

A [Herdr](https://herdr.dev) layout that turns the window into a 2000s instant messenger. Your agents are your contacts: their status follows what they're doing, a pop-up says when one signs in, and the conversation window shakes when one needs you.

![Retro Chat](preview.png)

## Skins

Every skin is its own layout, `retro-chat-<skin>`, so each can bring its own structure and terminal theme. Pick one in Settings > Look, from Tools > Skin inside the window, or with the palette's "Retro Chat: next skin" (the palette commands are handled by the title bar, so they work while a Retro Chat layout is shown). Switching from the window keeps your language, grouping and alerts.

| Skin | Layout | Homage to |
|---|---|---|
| `msn7` | `retro-chat-msn7` | Messenger 7 (2005): Windows XP blues, buddy status icons |
| `wlm85` | `retro-chat-wlm85` | Live Messenger 8.5 (2007): Vista sky blues, glossy status pills, a search box |
| `aim` | `retro-chat-aim` | AIM's Buddy List (2001): gray Windows 98 chrome, idle times, a door when someone signs on |
| `icq` | `retro-chat-icq` | ICQ's contact list (2000 to 2003): green and white chrome, a flower per status, Online and Offline apart |
| `yahoo` | `retro-chat-yahoo` | Yahoo! Messenger (2002 to 2006): purple and yellow, smiley statuses, a tab strip over the list, a Buzz! |
| `mirc` | `retro-chat-mirc` | mIRC (1999): text first, a nick list on the right, nick prefixes instead of icons |
| `ichat` | `retro-chat-ichat` | iChat (2003 to 2007): Mac OS X gray metal, round status gems, a status line and a picture on every buddy, capsule buttons |
| `wlm2009` | `retro-chat-wlm2009` | Live Messenger 2009: a scene behind your picture, round glass frames that glow with your status, aqua glass |

Every layout offers English or Spanish labels, grouping contacts by space or by status, and sign-in alerts on or off. To write a skin, see [SKINS.md](SKINS.md).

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

Then pick a Retro Chat layout in Settings > Look. `HERDR_APP_HOME` selects another Herdr home. The script never replaces files it didn't install.

With `--link`, Herdr's hot reload doesn't see edits made through the link. After pulling or editing, run `sh install.sh --link` again: recreating the links reloads the mod. Installing also cleans up files an earlier version installed (the single `retro-chat` layout) and layouts of skins the checkout no longer has, when they're ours.

## What it touches

- It reads Herdr's own state (spaces, tabs, panes, agents) and runs Herdr commands when you click.
- The menu bar asks Herdr which agents this computer has (`knownAgents`) when it shows, for Contacts > Start an agent; Herdr runs a check in your shell for that.
- Changing an option from the menus writes `settings.json` in the Herdr home, under `layouts.<layout name>` (`layouts.retro-chat-msn7` and so on), exactly as Settings > Look does. Switching skins copies language, grouping and alerts to the new skin's entry.
- Tools > "Use retro sounds for Herdr alerts" points `settings.json`'s `sounds.done` and `sounds.blocked` at this mod's sounds and keeps what was there under `layouts.<layout name>.prev_sounds`; turning it off puts those back. Turn it off before `install.sh --remove`, which warns if you didn't.
- It makes no network requests and runs no programs of its own.

## Layout of this repo

It mirrors the Herdr home, so installing is copying these folders there.

```
src/layout.json                  the template every skin's layout starts from
layouts/retro-chat-<skin>.json   generated: each skin's layout and options
layouts/retro-chat-<skin>.svg    generated: its picture in Settings
themes/retro-chat-<skin>.json    generated: its terminal theme
mods/retro-chat/                 the mod: main.js, core/, roles/, skins/, sounds/, fonts/, art/
scripts/build.py                 builds the generated files from src/ and skins/
scripts/dev.sh                   isolated test windows and checks
```

`python3 scripts/build.py` rebuilds the layouts, themes and skin registry (`--check` verifies them). `mods/retro-chat/art/generate.py` redraws every SVG `mods/retro-chat/art/sounds.sh` resynthesizes the shared sounds, and each skin's `sounds.sh` its own (both need ffmpeg).

## Credits

All art and sounds are original, drawn and synthesized for this project: no logo, sound clip or font comes from the messengers the skins pay homage to. The wlm85 and wlm2009 skins use [Selawik](https://github.com/microsoft/Selawik) (SIL Open Font License 1.1). The others use fonts the system already has (Tahoma, Arial, Lucida Grande), and aim and mirc the pixel font Herdr ships with its Windows 98 layout, falling back to Tahoma without it.

Messenger, MSN and Windows Live are trademarks of Microsoft; AIM of AOL; ICQ of its owner; Yahoo! Messenger of Yahoo; mIRC of mIRC Co. Ltd.; iChat and Mac OS X of Apple. This project is a homage and isn't affiliated with or endorsed by any of them.
