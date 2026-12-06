"""The ICQ skin's pictures: a six-petal flower with notched petals as the
status icon, a paper note for new messages, flat Windows-era toolbar
icons and the Settings preview. Original drawings.

The header shows a big status flower and the list ends in buttons, so this
skin draws no avatar frames and no banner.
"""

from lib import lin, rad, svg, write

# ---------------------------------------------------------------- palettes

PETAL = {
    # light, mid, dark, outline
    "green": ("#e2ffc0", "#62cc22", "#2c8f0c", "#1f6a08"),
    "orange": ("#ffe9b8", "#ffa01e", "#dc6800", "#9c4800"),
    "pale": ("#f2fae8", "#b7dc9c", "#7fae66", "#5f8c48"),
    "purple": ("#f0dcff", "#a862ea", "#6c28b6", "#4e1a88"),
    "red": ("#f6cdc4", "#d3503e", "#9a2a1c", "#751d12"),
}

HEART = {
    # light, mid, dark, outline
    "gold": ("#fffbc4", "#ffd826", "#dfa200", "#9c6c00"),
    "ash": ("#f4f1ea", "#cfc8b8", "#a39a86", "#7c7462"),
}

# Which flower each state wears: petals, heart.
STATE = {
    "online": ("green", "gold"),
    "busy": ("orange", "gold"),
    "away": ("pale", "gold"),
    "blocked": ("purple", "gold"),
    "offline": ("red", "ash"),
}

GREEN_DARK = "#1f6a08"
TITLE = [(0, "#4fae3a"), (1, "#1e7a1a")]
FACE = "#eef2e8"
EDGE = "#6f8f68"

# ---------------------------------------------------------------- flower

# One petal pointing up, its tip notched like a primrose's. The unit flower
# spans a 7.4 radius around its center.
PETAL_PATH = (
    "M0 -1C-2.6 -2-3.7 -5.6-1.7 -7C-0.9 -7.5-0.3 -7.1 0 -6.3"
    "C0.3 -7.1 0.9 -7.5 1.7 -7C3.7 -5.6 2.6 -2 0 -1Z"
)
PETALS = 6


def flower_defs(pal, heart="gold"):
    light, mid, dark, _ = PETAL[pal]
    hl, hm, hd, _ = HEART[heart]

    return (
        rad(f"pt-{pal}", [(0, light), (0.5, mid), (1, dark)], cx=0.5, cy=1.0, r=1.0)
        + "\n"
        + rad(f"ht-{heart}", [(0, hl), (0.55, hm), (1, hd)], cx=0.4, cy=0.35, r=0.75)
    )


def flower(cx, cy, s, pal, heart="gold", turn=0, ow=0.7, opacity=1.0):
    """The flower, centered on (cx, cy) and scaled by s."""
    outline = PETAL[pal][3]
    heart_edge = HEART[heart][3]
    sw = ow / s
    op = f' opacity="{opacity}"' if opacity != 1 else ""
    petals = "".join(
        f'<path d="{PETAL_PATH}" transform="rotate({turn + i * 360 / PETALS:g})" '
        f'fill="url(#pt-{pal})" stroke="{outline}" stroke-width="{sw:.3f}" stroke-linejoin="round"/>'
        for i in range(PETALS)
    )

    return (
        f'<g transform="translate({cx} {cy}) scale({s})"{op}>'
        + petals
        + f'<circle cx="0" cy="0" r="2.1" fill="url(#ht-{heart})" stroke="{heart_edge}" stroke-width="{sw:.3f}"/>'
        + '<ellipse cx="-0.6" cy="-0.7" rx="0.8" ry="0.5" fill="#ffffff" opacity="0.7"/>'
        + "</g>"
    )


def state_flower(state, cx, cy, s, turn=0):
    pal, heart = STATE[state]

    return flower_defs(pal, heart), flower(cx, cy, s, pal, heart, turn)


# ---------------------------------------------------------------- badges

BADGE = {
    "amber": ("#ffe9a0", "#f5a800", "#b46c00", "#7c4a00"),
    "red": ("#ffa898", "#e2281a", "#a00c04", "#740802"),
}


def badge(kind, cx=11.8, cy=11.8, r=3.5):
    """The small corner mark that tells apart the states sharing a flower."""
    if kind == "note":
        # A leaning paper slip: "I left you a note, I'm away."
        return "", (
            f'<g transform="translate({cx} {cy}) rotate(-8)">'
            '<rect x="-3.6" y="-3.9" width="7.2" height="7.8" fill="#ffffff"/>'
            '<path d="M-3 -3.3H1.4L3 -1.7V3.3H-3Z" fill="#fff6a8" stroke="#8a6a00" stroke-width="0.8" stroke-linejoin="round"/>'
            '<path d="M-1.6 -0.6H1.6M-1.6 1.2H1.6" fill="none" stroke="#8a6a00" stroke-width="0.8"/>'
            "</g>"
        )

    color = "amber" if kind == "minus" else "red"
    light, mid, dark, edge = BADGE[color]
    defs = rad(f"bd-{color}", [(0, light), (0.5, mid), (1, dark)], cx=0.38, cy=0.3, r=0.8)
    out = (
        f'<circle cx="{cx}" cy="{cy}" r="{r + 0.9}" fill="#ffffff"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#bd-{color})" stroke="{edge}" stroke-width="0.8"/>'
    )

    if kind == "minus":
        out += f'<rect x="{cx - 2}" y="{cy - 0.9}" width="4" height="1.8" rx="0.4" fill="#ffffff"/>'
    else:
        # A struck-out ring: do not disturb.
        out += (
            f'<circle cx="{cx}" cy="{cy}" r="{r - 1.5}" fill="none" stroke="#ffffff" stroke-width="1.1"/>'
            f'<path d="M{cx - 1.5} {cy + 1.5}L{cx + 1.5} {cy - 1.5}" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/>'
        )

    return defs, out


def status(skin):
    d, b = state_flower("online", 8, 8, 1.0)
    write(f"skins/{skin}/status-online.svg", svg(16, 16, d, b))

    d, b = state_flower("offline", 8, 8, 1.0)
    write(f"skins/{skin}/status-offline.svg", svg(16, 16, d, b))

    for state, kind in (("busy", "minus"), ("away", "note"), ("blocked", "bar")):
        d, b = state_flower(state, 7, 7, 0.9)
        bd, bb = badge(kind)
        write(f"skins/{skin}/status-{state}.svg", svg(16, 16, d + "\n" + bd, b + bb))

    write(f"skins/{skin}/status-done.svg", svg(16, 16, note_defs(), note(8, 8, 1.0)))


# ---------------------------------------------------------------- message note


def note_defs():
    return lin("nt", [(0, "#fffbd0"), (1, "#ffd84a")])


def note(cx, cy, s):
    """A yellow note with a folded corner: a message waiting to be read."""
    return (
        f'<g transform="translate({cx} {cy}) scale({s})">'
        '<path d="M-5.5 -5.5H2.5L5.5 -2.5V5.5H-5.5Z" fill="url(#nt)" stroke="#8a6200" stroke-linejoin="round"/>'
        '<path d="M2.5 -5.5V-2.5H5.5" fill="#fff3a0" stroke="#8a6200" stroke-linejoin="round"/>'
        '<path d="M-3.4 -2.4H0.6M-3.4 0.1H3.4M-3.4 2.6H3.4" fill="none" stroke="#7a5600" stroke-width="1"/>'
        "</g>"
    )


# ---------------------------------------------------------------- avatar, logo


def avatar(skin):
    defs = (
        lin("field", [(0, "#ffffff"), (0.6, "#e6f5d8"), (1, "#bfe3a6")])
        + "\n"
        + lin("stem", [(0, "#3f9a1c"), (1, "#1f6a08")], 0, 0, 1, 0)
        + "\n"
        + rad("glow", [(0, "#ffffff", 0.95), (1, "#ffffff", 0)])
        + "\n"
        + flower_defs("green")
    )
    body = (
        '<rect x="0" y="0" width="96" height="96" rx="3" fill="url(#field)"/>'
        '<circle cx="46" cy="40" r="40" fill="url(#glow)"/>'
        '<path d="M0 82Q28 70 52 78T96 72V93Q96 96 93 96H3Q0 96 0 93Z" fill="#8fcf6a" opacity="0.55"/>'
        '<path d="M47 50C45 66 50 78 46 96H52C55 78 50 66 52 50Z" fill="url(#stem)"/>'
        '<path d="M50 80C58 68 72 68 80 72C74 82 62 86 50 80Z" fill="#4fb026" stroke="#1f6a08" stroke-width="1.2" stroke-linejoin="round"/>'
        '<path d="M52 79C62 74 70 73 78 73" fill="none" stroke="#1f6a08" stroke-width="0.9" opacity="0.7"/>'
        + flower(48, 40, 4.6, "green", turn=12, ow=1.4)
        + f'<rect x="0.5" y="0.5" width="95" height="95" rx="2.5" fill="none" stroke="{EDGE}"/>'
    )
    write(f"skins/{skin}/avatar-default.svg", svg(96, 96, defs, body))


def logo(skin):
    write(f"skins/{skin}/logo.svg", svg(20, 20, flower_defs("green"), flower(10, 10, 1.28, "green", ow=0.8)))


# ---------------------------------------------------------------- group expanders


def groups(skin):
    write(f"skins/{skin}/group-open.svg", svg(12, 12, "", f'<path d="M2 4H10L6 9Z" fill="{GREEN_DARK}"/>'))
    write(f"skins/{skin}/group-closed.svg", svg(12, 12, "", f'<path d="M4 2V10L9 6Z" fill="{GREEN_DARK}"/>'))


# ---------------------------------------------------------------- toolbar


def window(x, y, w, h, t):
    return (
        f'<rect x="{x + 0.5}" y="{y + 0.5}" width="{w - 1}" height="{h - 1}" fill="#ffffff" stroke="{GREEN_DARK}"/>'
        f'<rect x="{x + 1}" y="{y + 1}" width="{w - 2}" height="{t}" fill="url(#wt)"/>'
    )


def toolbar(skin):
    wdefs = lin("wt", TITLE)

    # invite: a flower and a plus
    plus = (
        '<circle cx="17.5" cy="17.5" r="5.4" fill="#ffffff"/>'
        f'<circle cx="17.5" cy="17.5" r="4.5" fill="#3fa51a" stroke="{GREEN_DARK}"/>'
        '<rect x="14.5" y="16.5" width="6" height="2" fill="#ffffff"/>'
        '<rect x="16.5" y="14.5" width="2" height="6" fill="#ffffff"/>'
    )
    write(
        f"skins/{skin}/tb-invite.svg",
        svg(24, 24, flower_defs("green"), flower(10, 10, 1.25, "green") + plus),
    )

    # split down: two stacked windows
    write(f"skins/{skin}/tb-split-down.svg", svg(24, 24, wdefs, window(2, 2, 20, 10, 3) + window(2, 13, 20, 10, 3)))

    # zoom: a window with arrows to its corners
    a = "#2c8f0c"
    arrows = (
        f'<path d="M6 9H9.5L8.3 10.2L10.6 12.5L9.5 13.6L7.2 11.3L6 12.5Z" fill="{a}"/>'
        f'<path d="M18 9H14.5L15.7 10.2L13.4 12.5L14.5 13.6L16.8 11.3L18 12.5Z" fill="{a}"/>'
        f'<path d="M6 19H9.5L8.3 17.8L10.6 15.5L9.5 14.4L7.2 16.7L6 15.5Z" fill="{a}"/>'
        f'<path d="M18 19H14.5L15.7 17.8L13.4 15.5L14.5 14.4L16.8 16.7L18 15.5Z" fill="{a}"/>'
    )
    write(f"skins/{skin}/tb-zoom.svg", svg(24, 24, wdefs, window(2, 3, 20, 18, 3) + arrows))

    # nudge: a flower caught mid-shake
    zz = "#e07a10"
    shake = (
        flower(10.6, 12, 1.2, "green", opacity=0.35)
        + flower(12.6, 12, 1.2, "green", turn=14)
        + f'<path d="M2.8 6L1.4 8L2.8 10L1.4 12" fill="none" stroke="{zz}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
        + f'<path d="M21.2 12L22.6 14L21.2 16L22.6 18" fill="none" stroke="{zz}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
    )
    write(f"skins/{skin}/tb-nudge.svg", svg(24, 24, flower_defs("green"), shake))

    # close: a flat red button with a cross
    defs = lin("rd", [(0, "#f08878"), (1, "#c0281a")])
    close = (
        '<rect x="2.5" y="2.5" width="19" height="19" rx="1.5" fill="url(#rd)" stroke="#7a1208"/>'
        '<path d="M3.5 20.5V3.5H20.5" fill="none" stroke="#ffffff" stroke-opacity="0.55"/>'
        '<path d="M8 8L16 16M16 8L8 16" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>'
    )
    write(f"skins/{skin}/tb-close.svg", svg(24, 24, defs, close))


# ---------------------------------------------------------------- preview


def bar(x, y, w, h, color):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}"/>'


def preview(skin):
    """The 320x200 schematic Settings > Look shows for the layout."""
    defs = "\n".join(
        [
            lin("title", TITLE),
            lin("head", [(0, "#ffffff"), (1, "#dcefd0")]),
            flower_defs("green"),
            flower_defs("orange"),
            flower_defs("purple"),
            flower_defs("red", "ash"),
            note_defs(),
        ]
    )
    name, quiet = "#0a2a9a", "#9a9a9a"
    parts = [
        # window, title bar, menu bar
        bar(0, 0, 320, 200, "#dfe9d8"),
        '<rect width="320" height="14" fill="url(#title)"/>',
        '<circle cx="7" cy="7" r="2.5" fill="#ff5f57"/>',
        '<circle cx="14" cy="7" r="2.5" fill="#febc2e"/>',
        '<circle cx="21" cy="7" r="2.5" fill="#28c840"/>',
        flower(33, 7, 0.62, "green", ow=0.5),
        bar(40, 4, 36, 6, "#ffffff"),
        bar(0, 14, 320, 9, FACE),
        bar(4, 17, 12, 3, "#5a5a5a"),
        bar(20, 17, 18, 3, "#5a5a5a"),
        bar(42, 17, 16, 3, "#5a5a5a"),
        # contact list: header, groups, rows
        bar(0, 23, 96, 177, "#ffffff"),
        '<rect y="23" width="96" height="24" fill="url(#head)"/>',
        flower(13, 35, 1.15, "green", ow=0.6),
        bar(26, 28, 36, 5, "#1a1a1a"),
        bar(26, 37, 50, 3, quiet),
        bar(0, 47, 96, 0.8, "#a9c79c"),
        bar(3, 51, 90, 9, "#e3efd9"),
        f'<path d="M6 53.5H11L8.5 57Z" fill="{GREEN_DARK}"/>',
        bar(14, 53.5, 30, 4, "#1a1a1a"),
        flower(10, 67, 0.5, "orange", ow=0.4),
        bar(17, 65, 30, 4, name),
        bar(50, 65, 38, 4, quiet),
        bar(3, 72, 90, 10, "#ffd9a0"),
        flower(10, 77, 0.5, "purple", ow=0.4),
        bar(17, 75, 24, 4, name),
        bar(44, 75, 40, 4, quiet),
        note(10, 87, 0.5),
        bar(17, 85, 34, 4, name),
        bar(54, 85, 30, 4, quiet),
        flower(10, 97, 0.5, "green", ow=0.4),
        bar(17, 95, 28, 4, name),
        bar(48, 95, 36, 4, quiet),
        bar(6, 110, 26, 0.8, "#c9a9a0"),
        bar(36, 108, 24, 4, "#b02a1c"),
        bar(64, 110, 26, 0.8, "#c9a9a0"),
        flower(10, 120, 0.5, "red", "ash", ow=0.4),
        bar(17, 118, 26, 4, "#b02a1c"),
        # the buttons that close the list
        bar(0, 178, 96, 22, FACE),
        bar(0, 178, 96, 0.8, "#a9c79c"),
        f'<rect x="4.5" y="182.5" width="52" height="13" fill="#f8faf4" stroke="{EDGE}"/>',
        flower(12, 189, 0.5, "green", ow=0.4),
        bar(19, 187, 30, 4, "#1a1a1a"),
        f'<rect x="60.5" y="182.5" width="31" height="13" fill="#f8faf4" stroke="{EDGE}"/>',
        flower(67, 189, 0.5, "green", ow=0.4),
        bar(73, 187, 14, 4, "#1a1a1a"),
        bar(96, 23, 1, 177, EDGE),
        # tabs
        f'<rect x="102" y="27" width="70" height="10" fill="#ffffff" stroke="{EDGE}" stroke-width="0.8"/>',
        flower(108, 32, 0.42, "green", ow=0.4),
        bar(113, 30, 44, 4, "#1a1a1a"),
        f'<rect x="174" y="27" width="56" height="10" fill="#eef4e8" stroke="{EDGE}" stroke-width="0.8"/>',
        bar(182, 30, 38, 4, "#5a5a5a"),
        # conversation
        '<rect x="100" y="38" width="216" height="150" fill="#ffffff" stroke="#2f8a1c"/>',
        '<rect x="100.5" y="38.5" width="215" height="13" fill="url(#head)"/>',
        bar(104, 43, 10, 4, "#1a1a1a"),
        flower(121, 45, 0.42, "green", ow=0.4),
        bar(127, 43, 34, 4, "#1a1a1a"),
        bar(164, 43, 40, 4, quiet),
        flower(270, 45, 0.42, "green", ow=0.4),
        f'<rect x="277" y="42" width="7" height="6" fill="#ffffff" stroke="{GREEN_DARK}" stroke-width="0.8"/>',
        f'<rect x="288" y="42" width="7" height="6" fill="#ffffff" stroke="{GREEN_DARK}" stroke-width="0.8"/>',
        '<rect x="306" y="42" width="6" height="6" fill="#c0281a"/>',
        bar(106, 60, 120, 3, quiet),
        bar(106, 67, 160, 3, quiet),
        bar(106, 74, 90, 3, quiet),
        bar(106, 86, 40, 3, "#1a7f1a"),
        bar(106, 93, 140, 3, "#1a1a1a"),
        bar(106, 100, 110, 3, "#1a1a1a"),
        bar(106, 107, 150, 3, "#1a1a1a"),
        bar(106, 170, 204, 1, "#c9c9c9"),
        bar(106, 176, 4, 5, "#1a1a1a"),
        # status bar
        bar(97, 191, 223, 9, FACE),
        bar(102, 194, 90, 3, "#4a5a44"),
        bar(294, 194, 20, 3, "#4a5a44"),
    ]
    write(f"skins/{skin}/preview.svg", svg(320, 200, defs, "\n".join(parts)))


def build(skin):
    for draw in (status, avatar, logo, groups, toolbar, preview):
        draw(skin)
