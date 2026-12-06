"""The AIM Buddy List skin's pictures. Original drawings.

The mascot is our own: a little yellow robot courier mid-stride, with a
square head and an antenna. Everything else is drawn in the flat, hard-edged
way of late-90s Windows icons: a few solid colors and a dark outline.

The skin's header shows no picture, so no avatar frames are drawn.
"""

from lib import lin, svg, write

YELLOW = "#ffd21f"
YELLOW_DARK = "#e0a400"
INK = "#3d2a00"
NAVY = "#000080"
BLUE = "#1c5fd6"
FACE = "#c0c0c0"
SHADOW = "#808080"
BLACK = "#000000"
WHITE = "#ffffff"

# ---------------------------------------------------------------- the runner

# The figure in a 100x100 box, running to the right. Each limb is one
# polyline, drawn twice: a wider dark stroke under a yellow one.
TORSO = "M57 37L45 60"
LIMBS = (
    "M55 39L38 45L29 57",  # back arm
    "M45 60L31 74L13 71",  # back leg
    "M45 60L63 68L58 88L70 88",  # front leg
    "M55 39L71 47L82 36",  # front arm
)


def runner(x, y, size, body=YELLOW, ink=INK, outline=3.0, limb=9.0, face=True):
    """The robot courier, fitted in a size x size box whose corner is (x, y)."""
    k = size / 100.0
    parts = []

    def stroke(d, width, color):
        return (
            f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width:.2f}" '
            f'stroke-linecap="round" stroke-linejoin="round"/>'
        )

    head = '<rect x="50" y="9" width="25" height="21" rx="5" transform="rotate(12 62 20)"'
    antenna = "M61 10L58 4"

    if outline > 0:
        for d in LIMBS:
            parts.append(stroke(d, limb + 2 * outline, ink))

        parts.append(stroke(TORSO, limb + 4 + 2 * outline, ink))
        parts.append(stroke(antenna, 3 + 2 * outline, ink))
        parts.append(f'{head} fill="{ink}" stroke="{ink}" stroke-width="{2 * outline:.2f}" stroke-linejoin="round"/>')

    for d in LIMBS:
        parts.append(stroke(d, limb, body))

    parts.append(stroke(TORSO, limb + 4, body))
    parts.append(stroke(antenna, 3, body))
    parts.append(f'{head} fill="{body}"/>')

    if face:
        # A dark visor on the side it runs towards.
        parts.append(f'<rect x="63" y="15" width="10" height="6" rx="2" transform="rotate(12 62 20)" fill="{ink}"/>')

    return f'<g transform="translate({x} {y}) scale({k:.4f})">' + "".join(parts) + "</g>"


def speed_lines(x, y, size, color, width=4.0):
    """Three streaks behind the runner, in the same 100x100 box."""
    k = size / 100.0
    lines = "".join(
        f'<path d="M{x1} {yy}L{x2} {yy}" stroke="{color}" stroke-width="{width}" stroke-linecap="round"/>'
        for x1, x2, yy in ((2, 22, 30), (0, 16, 46), (6, 20, 90))
    )

    return f'<g transform="translate({x} {y}) scale({k:.4f})">{lines}</g>'


# ---------------------------------------------------------------- status icons


def status_icons(skin):
    def put(state, body, defs=""):
        write(f"skins/{skin}/status-{state}.svg", svg(16, 16, defs, body))

    # Available: the courier itself.
    put("online", runner(0, 0, 16, outline=4.5, limb=11, face=False))

    # Away (an agent at work): the note left on the door, with its message.
    put(
        "busy",
        f'<path d="M2.5 1.5L13.5 1.5L13.5 10.5L9.5 14.5L2.5 14.5Z" fill="{YELLOW}" stroke="{INK}" stroke-width="1" stroke-linejoin="round"/>'
        f'<path d="M13.5 10.5L9.5 10.5L9.5 14.5Z" fill="{YELLOW_DARK}" stroke="{INK}" stroke-width="1" stroke-linejoin="round"/>'
        f'<path d="M4.5 4.5L11.5 4.5M4.5 7.5L11.5 7.5M4.5 10.5L7.5 10.5" stroke="{INK}" stroke-width="1" fill="none"/>',
    )

    # Idle: a wall clock.
    put(
        "away",
        f'<circle cx="8" cy="8" r="6.5" fill="{WHITE}" stroke="{SHADOW}" stroke-width="2"/>'
        f'<path d="M8 4.2L8 8.2L10.8 9.8" fill="none" stroke="#404040" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
    )

    # Needs you: the warning sign.
    put(
        "blocked",
        f'<path d="M8 1.5L15 14.5L1 14.5Z" fill="{YELLOW}" stroke="{BLACK}" stroke-width="1.2" stroke-linejoin="round"/>'
        f'<path d="M8 6L8 10" stroke="{BLACK}" stroke-width="1.8" stroke-linecap="round"/>'
        f'<circle cx="8" cy="12.4" r="1" fill="{BLACK}"/>',
    )

    # New IM: a speech balloon.
    put(
        "done",
        f'<path d="M2 2.5L14 2.5Q14.5 2.5 14.5 3L14.5 10Q14.5 10.5 14 10.5L8 10.5L4.5 14.2L4.5 10.5L2 10.5Q1.5 10.5 1.5 10L1.5 3Q1.5 2.5 2 2.5Z" '
        f'fill="{BLUE}" stroke="{NAVY}" stroke-width="1" stroke-linejoin="round"/>'
        f'<path d="M4 5.5L12 5.5M4 7.8L9.5 7.8" stroke="{WHITE}" stroke-width="1.2"/>',
    )

    # Offline: a closed door.
    put(
        "offline",
        f'<rect x="3.5" y="1.5" width="9" height="13" fill="#a8a8a8" stroke="#585858" stroke-width="1"/>'
        f'<rect x="5.5" y="3.5" width="5" height="4" fill="none" stroke="{SHADOW}" stroke-width="1"/>'
        f'<rect x="5.5" y="9.5" width="5" height="3" fill="none" stroke="{SHADOW}" stroke-width="1"/>'
        f'<circle cx="10.8" cy="8.5" r="0.9" fill="#404040"/>'
        f'<path d="M1.5 14.5L14.5 14.5" stroke="#585858" stroke-width="1"/>',
    )


# ---------------------------------------------------------------- pictures


def avatar(skin):
    defs = lin("sky", [(0, "#2f74e6"), (1, "#0a2a9a")])
    body = (
        '<rect width="96" height="96" fill="url(#sky)"/>'
        f'<rect x="0" y="78" width="96" height="18" fill="{NAVY}"/>'
        f'<path d="M0 78L96 78" stroke="#6ea2ff" stroke-width="1.5"/>'
        + speed_lines(6, 4, 84, "#9cc0ff", 3.5)
        + runner(8, 2, 84)
    )

    write(f"skins/{skin}/avatar-default.svg", svg(96, 96, defs, body))


def logo(skin):
    write(f"skins/{skin}/logo.svg", svg(20, 20, "", runner(0, 0, 20, outline=4, limb=10)))


def banner(skin):
    defs = lin("field", [(0, "#2f74e6"), (1, "#0a2a9a")], x2=1, y2=0)
    body = (
        '<rect width="260" height="60" fill="url(#field)"/>'
        f'<rect x="0" y="49" width="260" height="11" fill="{NAVY}"/>'
        f'<path d="M8 54.5L252 54.5" stroke="{YELLOW}" stroke-width="2" stroke-dasharray="12 8"/>'
        + speed_lines(6, 2, 50, "#9cc0ff", 4)
        + runner(12, 1, 50)
    )

    write(f"skins/{skin}/banner.svg", svg(260, 60, defs, body))


def expanders(skin):
    write(f"skins/{skin}/group-open.svg", svg(12, 12, "", f'<path d="M2 4L10 4L6 9Z" fill="{BLACK}"/>'))
    write(f"skins/{skin}/group-closed.svg", svg(12, 12, "", f'<path d="M4 2L9 6L4 10Z" fill="{BLACK}"/>'))


# ---------------------------------------------------------------- toolbar

# Caption-button glyphs: black on the button's gray, whole pixels.


def toolbar(skin):
    def put(name, body):
        write(f"skins/{skin}/tb-{name}.svg", svg(24, 24, "", f'<g shape-rendering="crispEdges">{body}</g>'))

    frame = f'<rect x="3" y="4" width="18" height="16" fill="{WHITE}" stroke="{BLACK}" stroke-width="2"/>'

    # Invite: a window split in two, the new half on the right.
    put("invite", frame + f'<rect x="12" y="5" width="8" height="14" fill="{NAVY}"/>')

    # Split down: the new half below.
    put("split-down", frame + f'<rect x="4" y="12" width="16" height="7" fill="{NAVY}"/>')

    # Zoom: the maximize box, with its thick top edge.
    put(
        "zoom",
        f'<rect x="4" y="4" width="16" height="16" fill="none" stroke="{BLACK}" stroke-width="2"/>'
        f'<rect x="3" y="3" width="18" height="5" fill="{BLACK}"/>',
    )

    # Nudge: a bell.
    write(
        f"skins/{skin}/tb-nudge.svg",
        svg(
            24,
            24,
            "",
            f'<path d="M12 3.5C8.2 3.5 6.5 6.5 6.5 10L6.5 14.5L4 18L20 18L17.5 14.5L17.5 10C17.5 6.5 15.8 3.5 12 3.5Z" '
            f'fill="{YELLOW}" stroke="{BLACK}" stroke-width="1.6" stroke-linejoin="round"/>'
            f'<circle cx="12" cy="20.3" r="1.9" fill="{BLACK}"/>'
            f'<path d="M12 1.6L12 3.5" stroke="{BLACK}" stroke-width="1.6" stroke-linecap="round"/>',
        ),
    )

    # Close: the caption X.
    put(
        "close",
        f'<path d="M6 6L18 18M18 6L6 18" stroke="{BLACK}" stroke-width="3" shape-rendering="geometricPrecision"/>',
    )


def build(skin_id):
    status_icons(skin_id)
    avatar(skin_id)
    logo(skin_id)
    banner(skin_id)
    expanders(skin_id)
    toolbar(skin_id)
