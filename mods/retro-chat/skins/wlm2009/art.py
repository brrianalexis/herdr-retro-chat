"""Live Messenger 2009's pictures: a soft abstract scene, round-cornered
glass picture frames with a status-colored glow, framed status gems and a
thin glassy toolbar. Original drawings.
"""

from lib import lin, rad, svg, write

# ---------------------------------------------------------------- palette

# light, mid, dark, edge
STATE = {
    "online": ("#d2f7b4", "#66cc30", "#2f9412", "#2a7d12"),
    "busy": ("#ffc6bc", "#ea4630", "#b01a08", "#8f1606"),
    "away": ("#ffe6ae", "#f7a823", "#c97400", "#a35e00"),
    "blocked": ("#ffd4a8", "#ff8420", "#c95200", "#a04200"),
    "offline": ("#f3f5f7", "#bcc4cb", "#8a939b", "#78818a"),
}

AQUA = ("#e4f8fc", "#7fd0e2", "#2a9fc4", "#1f7f9f")
INK = "#1f6f8c"
GLASS = [(0, "#ffffff"), (1, "#d9f1f7")]


def rr(x0, y0, x1, y1, r):
    """A rounded rectangle as a path, so two of them make a ring (evenodd)."""
    return (
        f"M{x0 + r} {y0}H{x1 - r}Q{x1} {y0} {x1} {y0 + r}V{y1 - r}Q{x1} {y1} {x1 - r} {y1}"
        f"H{x0 + r}Q{x0} {y1} {x0} {y1 - r}V{y0 + r}Q{x0} {y0} {x0 + r} {y0}Z"
    )


# ---------------------------------------------------------------- scene

# Bokeh lights: x and y as fractions of the picture, radius as a fraction of
# its height, opacity.
BOKEH = [
    (0.08, 0.30, 0.34, 0.50),
    (0.21, 0.72, 0.20, 0.40),
    (0.33, 0.18, 0.16, 0.55),
    (0.47, 0.52, 0.30, 0.35),
    (0.58, 0.14, 0.12, 0.60),
    (0.69, 0.40, 0.22, 0.45),
    (0.80, 0.20, 0.30, 0.40),
    (0.91, 0.58, 0.18, 0.50),
    (0.97, 0.12, 0.14, 0.55),
]


def scene(w, h, pid, fade=True):
    """A soft abstract scene: aqua sky running to spring green, slow ribbons
    of light and out-of-focus lights. With fade it dissolves into white at
    the bottom, where the contact list starts."""
    sky = [(0, "#6fc8de"), (0.55, "#b9e8ee"), (1, "#ffffff" if fade else "#dff5ef")]
    defs = (
        lin(f"{pid}sky", sky)
        + "\n"
        + lin(f"{pid}leaf", [(0, "#b6ea9c", 0), (0.55, "#b6ea9c", 0.35), (1, "#9fe07c", 0.6)], 0, 0, 1, 0)
        + "\n"
        + lin(f"{pid}veil", [(0, "#ffffff", 0), (1, "#ffffff", 1 if fade else 0.35)])
        + "\n"
        + lin(f"{pid}rib", [(0, "#ffffff", 0), (0.4, "#ffffff", 0.55), (1, "#ffffff", 0.1)], 0, 0, 1, 0)
        + "\n"
        + rad(f"{pid}bok", [(0, "#ffffff", 0.9), (0.6, "#ffffff", 0.35), (1, "#ffffff", 0)])
    )

    def y(f):
        return round(h * f, 1)

    def x(f):
        return round(w * f, 1)

    ribbons = (
        f'<path d="M0 {y(0.62)}C{x(0.2)} {y(0.2)} {x(0.38)} {y(0.9)} {x(0.6)} {y(0.5)}'
        f'S{x(0.9)} {y(0.15)} {w} {y(0.42)}V{y(0.7)}C{x(0.85)} {y(0.5)} {x(0.72)} {y(0.95)} {x(0.55)} {y(0.8)}'
        f'S{x(0.18)} {y(0.6)} 0 {y(0.9)}Z" fill="url(#{pid}rib)"/>'
        f'<path d="M0 {y(0.3)}C{x(0.25)} {y(0.55)} {x(0.45)} {y(0.05)} {x(0.7)} {y(0.3)}'
        f'S{x(0.92)} {y(0.6)} {w} {y(0.2)}V{y(0.32)}C{x(0.9)} {y(0.7)} {x(0.75)} {y(0.45)} {x(0.68)} {y(0.4)}'
        f'S{x(0.22)} {y(0.7)} 0 {y(0.42)}Z" fill="url(#{pid}rib)" opacity="0.6"/>'
    )
    lights = "".join(
        f'<circle cx="{x(fx)}" cy="{y(fy)}" r="{round(h * fr, 1)}" fill="url(#{pid}bok)" opacity="{op}"/>'
        for fx, fy, fr, op in BOKEH
    )
    body = (
        f'<rect width="{w}" height="{h}" fill="url(#{pid}sky)"/>'
        f'<rect width="{w}" height="{h}" fill="url(#{pid}leaf)"/>'
        + ribbons
        + lights
        + f'<rect y="{y(0.45)}" width="{w}" height="{round(h - y(0.45), 1)}" fill="url(#{pid}veil)"/>'
    )

    return defs, body


def clipped(pid, w, h, r, body):
    """The body cut to a rounded rectangle."""
    defs = f'<clipPath id="{pid}clip"><rect width="{w}" height="{h}" rx="{r}"/></clipPath>'

    return defs, f'<g clip-path="url(#{pid}clip)">{body}</g>'


# ---------------------------------------------------------------- person

# A plain bust: a round head over rounded shoulders. Unit figure spans
# x -6..6, y 0..14.
BUST = "M-6 14V12.6C-6 9.4-3.4 7.6 0 7.6C3.4 7.6 6 9.4 6 12.6V14Z"


def person(cx, ty, s, fill, stroke=None, sw=1.0):
    st = f' stroke="{stroke}" stroke-width="{sw / s:.3f}" stroke-linejoin="round"' if stroke else ""

    return (
        f'<g transform="translate({cx} {ty}) scale({s})">'
        f'<path d="{BUST}" fill="{fill}"{st}/>'
        f'<circle cx="0" cy="3.4" r="3.4" fill="{fill}"{st}/>'
        "</g>"
    )


# ---------------------------------------------------------------- status

GLYPH = {
    "online": "",
    "offline": "",
    "busy": '<rect x="5.6" y="7" width="4.8" height="2" rx="0.6" fill="{dark}"/>',
    "away": (
        '<path d="M8 5.9V8.1H9.8" fill="none" stroke="{dark}" stroke-width="1.3" '
        'stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    "blocked": (
        '<rect x="7.2" y="5.3" width="1.6" height="3.4" rx="0.5" fill="{dark}"/>'
        '<rect x="7.2" y="9.4" width="1.6" height="1.5" rx="0.5" fill="{dark}"/>'
    ),
}


def gem(state):
    """A tiny picture frame in the state's color: a glowing ring around a
    pane of glass, with the state's sign on the glass."""
    light, mid, dark, edge = STATE[state]
    defs = (
        lin("ring", [(0, light), (0.5, mid), (1, dark)])
        + "\n"
        + lin("pane", [(0, "#ffffff"), (1, light)])
        + "\n"
        + lin("gloss", [(0, "#ffffff", 0.9), (1, "#ffffff", 0.1)])
    )
    body = (
        f'<rect x="0.6" y="0.6" width="14.8" height="14.8" rx="5" fill="none" stroke="{mid}" '
        'stroke-width="1.2" opacity="0.3"/>'
        f'<rect x="1.8" y="1.8" width="12.4" height="12.4" rx="4" fill="url(#ring)" stroke="{edge}" stroke-width="0.8"/>'
        '<path d="M5.4 2.6H10.6Q13.4 2.6 13.4 5.4V7.2H2.6V5.4Q2.6 2.6 5.4 2.6Z" fill="url(#gloss)"/>'
        f'<rect x="4.4" y="4.4" width="7.2" height="7.2" rx="2" fill="url(#pane)" stroke="{edge}" '
        'stroke-width="0.6" stroke-opacity="0.7"/>'
        + GLYPH[state].format(dark=dark)
    )

    return svg(16, 16, defs, body)


def status():
    for state in STATE:
        write(f"skins/wlm2009/status-{state}.svg", gem(state))

    # done, a new message: a speech bubble with an orange light on its corner.
    defs = (
        lin("bub", [(0, "#ffffff"), (1, "#cfeef6")])
        + "\n"
        + rad("dot", [(0, "#fff0c8"), (0.5, "#ff9a2e"), (1, "#d76200")], cx=0.4, cy=0.35, r=0.7)
    )
    body = (
        '<path d="M4 2.5H11Q13.5 2.5 13.5 5V8.5Q13.5 11 11 11H7.6L4.4 13.8V11H4Q1.5 11 1.5 8.5V5Q1.5 2.5 4 2.5Z" '
        f'fill="url(#bub)" stroke="{INK}" stroke-linejoin="round"/>'
        f'<path d="M4.5 5.6H9M4.5 8H10.5" fill="none" stroke="{AQUA[2]}" stroke-width="1" stroke-linecap="round"/>'
        '<circle cx="12.4" cy="3.6" r="3.2" fill="#ff9a2e" opacity="0.3"/>'
        '<circle cx="12.4" cy="3.6" r="2.3" fill="url(#dot)" stroke="#b85200" stroke-width="0.6"/>'
    )
    write("skins/wlm2009/status-done.svg", svg(16, 16, defs, body))


# ---------------------------------------------------------------- avatar

AVATAR_R = 12


def avatar():
    sdefs, sbody = scene(96, 96, "s", fade=False)
    # Deeper than the header's scene, so the pale figure stands out.
    deep = f'<rect width="96" height="96" fill="{AQUA[2]}" opacity="0.45"/>'
    cdefs, cbody = clipped("a", 96, 96, AVATAR_R, sbody + deep)
    defs = (
        sdefs
        + "\n"
        + cdefs
        + "\n"
        + lin("me", [(0, "#ffffff"), (1, "#d3f1f7")])
        + "\n"
        + lin("sh", [(0, "#ffffff", 0.55), (1, "#ffffff", 0)])
    )
    body = (
        cbody
        + person(48, 22, 5.2, "url(#me)", AQUA[3], 1.6)
        + f'<path d="{rr(1, 1, 95, 44, AVATAR_R - 1)}" fill="url(#sh)" opacity="0.5"/>'
        + f'<rect x="0.5" y="0.5" width="95" height="95" rx="{AVATAR_R - 0.5}" fill="none" stroke="{AQUA[3]}" opacity="0.45"/>'
    )
    write("skins/wlm2009/avatar-default.svg", svg(96, 96, defs, body))


# ---------------------------------------------------------------- frames

# The picture shows through a 88x88 hole in the 112x112 frame: 12 units of
# ring, the outer 7 a glow in the state's color, the inner 5 a rim of glass.
HOLE = 12
HOLE_R = 11
RIM = 7
GLOW = [0.05, 0.09, 0.15, 0.24, 0.36, 0.52, 0.7]


def frames():
    for state, (light, mid, dark, edge) in STATE.items():
        defs = (
            lin("rim", [(0, "#ffffff"), (0.5, light), (1, "#ffffff")], 0, 0, 1, 1)
            + "\n"
            + lin("gl", [(0, "#ffffff", 0.9), (0.5, "#ffffff", 0.2), (0.5, "#ffffff", 0), (1, "#ffffff", 0)])
        )
        glow = "".join(
            f'<rect x="{d + 0.5}" y="{d + 0.5}" width="{111 - 2 * d}" height="{111 - 2 * d}" '
            f'rx="{HOLE_R + HOLE - d - 0.5}" fill="none" stroke="{mid}" stroke-width="1.4" opacity="{op}"/>'
            for d, op in enumerate(GLOW)
        )
        rim = rr(RIM, RIM, 112 - RIM, 112 - RIM, HOLE_R + HOLE - RIM) + rr(HOLE, HOLE, 112 - HOLE, 112 - HOLE, HOLE_R)
        body = (
            glow
            + f'<path d="{rim}" fill="url(#rim)" fill-rule="evenodd"/>'
            + f'<path d="{rim}" fill="url(#gl)" fill-rule="evenodd"/>'
            + f'<rect x="{RIM + 0.5}" y="{RIM + 0.5}" width="{111 - 2 * RIM}" height="{111 - 2 * RIM}" '
            f'rx="{HOLE_R + HOLE - RIM - 0.5}" fill="none" stroke="{dark}" stroke-opacity="0.85"/>'
            + f'<rect x="{HOLE - 0.5}" y="{HOLE - 0.5}" width="{113 - 2 * HOLE}" height="{113 - 2 * HOLE}" '
            f'rx="{HOLE_R + 0.5}" fill="none" stroke="{edge}" stroke-opacity="0.55"/>'
        )
        write(f"skins/wlm2009/avatar-frame-{state}.svg", svg(112, 112, defs, body))


# ---------------------------------------------------------------- logo


def badge_defs():
    return (
        lin("bg", [(0, AQUA[1]), (1, AQUA[2])])
        + "\n"
        + lin("bgl", [(0, "#ffffff", 0.75), (1, "#ffffff", 0.05)])
        + "\n"
        + rad("on", [(0, STATE["online"][0]), (0.55, STATE["online"][1]), (1, STATE["online"][2])], cx=0.4, cy=0.35, r=0.7)
    )


def badge(x, y, s):
    """The skin's mark: a person in a small aqua picture frame, a green
    light on its corner. Unit size 20x20."""
    return (
        f'<g transform="translate({x} {y}) scale({s})">'
        f'<rect x="1.5" y="1.5" width="15" height="15" rx="4.5" fill="url(#bg)" stroke="{AQUA[3]}" stroke-width="{1 / s:.3f}"/>'
        '<path d="M6 2.5H12Q15.5 2.5 15.5 6V8.5H2.5V6Q2.5 2.5 6 2.5Z" fill="url(#bgl)"/>'
        + person(9, 4.4, 0.78, "#ffffff")
        + '<circle cx="15.2" cy="15.2" r="4.1" fill="#ffffff"/>'
        f'<circle cx="15.2" cy="15.2" r="3.2" fill="url(#on)" stroke="{STATE["online"][3]}" stroke-width="{0.8 / s:.3f}"/>'
        "</g>"
    )


def logo():
    write("skins/wlm2009/logo.svg", svg(20, 20, badge_defs(), badge(0, 0, 1)))


# ---------------------------------------------------------------- banner and header scene


def banner():
    sdefs, sbody = scene(260, 60, "s", fade=False)
    cdefs, cbody = clipped("b", 260, 60, 8, sbody)
    body = (
        cbody
        + '<rect x="0.5" y="0.5" width="259" height="59" rx="7.5" fill="none" stroke="#ffffff" stroke-opacity="0.8"/>'
        + badge(12, 9, 2.1)
    )
    write("skins/wlm2009/banner.svg", svg(260, 60, sdefs + "\n" + cdefs + "\n" + badge_defs(), body))


SCENE_W, SCENE_H = 440, 92


def header_scene():
    defs, body = scene(SCENE_W, SCENE_H, "s")
    write("skins/wlm2009/scene.svg", svg(SCENE_W, SCENE_H, defs, body))


# ---------------------------------------------------------------- group expanders


def groups():
    stroke = f'fill="none" stroke="{INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'
    write("skins/wlm2009/group-open.svg", svg(12, 12, "", f'<path d="M2.6 4.4L6 7.8L9.4 4.4" {stroke}/>'))
    write("skins/wlm2009/group-closed.svg", svg(12, 12, "", f'<path d="M4.4 2.6L7.8 6L4.4 9.4" {stroke}/>'))


# ---------------------------------------------------------------- toolbar


def glass_pane(x, y, w, h, r=2.5):
    return (
        f'<rect x="{x + 0.5}" y="{y + 0.5}" width="{w - 1}" height="{h - 1}" rx="{r}" fill="url(#gp)" stroke="{INK}"/>'
        f'<rect x="{x + 1.5}" y="{y + 1.5}" width="{w - 3}" height="{max(h / 2 - 1.5, 1)}" rx="{r - 1}" fill="#ffffff" opacity="0.7"/>'
    )


def toolbar():
    gp = lin("gp", GLASS)
    on = STATE["online"]

    # invite: a person and a green plus
    defs = (
        lin("pe", [(0, AQUA[1]), (1, AQUA[2])])
        + "\n"
        + rad("pl", [(0, on[0]), (0.55, on[1]), (1, on[2])], cx=0.4, cy=0.3, r=0.8)
    )
    body = (
        person(10, 3, 1.25, "url(#pe)", AQUA[3], 1.0)
        + '<circle cx="17.5" cy="17" r="5.4" fill="#ffffff"/>'
        f'<circle cx="17.5" cy="17" r="4.5" fill="url(#pl)" stroke="{on[3]}" stroke-width="0.8"/>'
        '<path d="M17.5 14.4V19.6M14.9 17H20.1" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>'
    )
    write("skins/wlm2009/tb-invite.svg", svg(24, 24, defs, body))

    # split down: two stacked panes of glass
    write("skins/wlm2009/tb-split-down.svg", svg(24, 24, gp, glass_pane(3, 2, 18, 9.5) + glass_pane(3, 12.5, 18, 9.5)))

    # zoom: a pane with arrows to two corners
    arrows = (
        f'<path d="M13.6 10.4L17.6 6.4M14.4 6.2H17.8V9.6M10.4 13.6L6.4 17.6M9.6 17.8H6.2V14.4" fill="none" '
        f'stroke="{on[2]}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
    )
    write("skins/wlm2009/tb-zoom.svg", svg(24, 24, gp, glass_pane(2, 2, 20, 20, 3.5) + arrows))

    # nudge: a tilted pane rattling between zigzags
    zz = f'fill="none" stroke="{STATE["blocked"][1]}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"'
    body = (
        '<g transform="rotate(-8 12 12)">'
        f'<rect x="6.5" y="5" width="13" height="15" rx="2.5" fill="{AQUA[1]}" opacity="0.4"/>'
        + glass_pane(5, 4, 14, 16)
        + "</g>"
        + f'<path d="M3.4 5.5L1.8 7.7L3.4 9.9L1.8 12.1" {zz}/>'
        + f'<path d="M20.6 11.9L22.2 14.1L20.6 16.3L22.2 18.5" {zz}/>'
    )
    write("skins/wlm2009/tb-nudge.svg", svg(24, 24, gp, body))

    # close: a soft red glass button
    light, mid, dark, edge = STATE["busy"]
    defs = (
        lin("rd", [(0, light), (0.5, mid), (1, dark)])
        + "\n"
        + lin("gl", [(0, "#ffffff", 0.85), (1, "#ffffff", 0.05)])
    )
    body = (
        f'<circle cx="12" cy="12" r="9.5" fill="url(#rd)" stroke="{edge}"/>'
        '<path d="M5.2 10.4A7 7 0 0 1 18.8 10.4Q12 12.6 5.2 10.4Z" fill="url(#gl)"/>'
        '<path d="M8.6 8.6L15.4 15.4M15.4 8.6L8.6 15.4" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round"/>'
    )
    write("skins/wlm2009/tb-close.svg", svg(24, 24, defs, body))


# ---------------------------------------------------------------- preview


def preview():
    """The 320x200 schematic for Settings > Look."""
    sdefs, sbody = scene(104, 40, "s")
    on, busy, blocked = STATE["online"][1], STATE["busy"][1], STATE["blocked"][1]
    defs = (
        sdefs
        + "\n"
        + lin("title", [(0, "#e6f6fa"), (1, "#b4e2ee")])
        + "\n"
        + lin("head", [(0, "#ffffff"), (1, "#c6e9f2")])
    )

    def gem_at(x, y, color):
        return (
            f'<rect x="{x}" y="{y}" width="6" height="6" rx="2" fill="{color}"/>'
            f'<rect x="{x + 1.8}" y="{y + 1.8}" width="2.4" height="2.4" rx="0.6" fill="#ffffff"/>'
        )

    def line(x, y, w, color, h=4):
        return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1" fill="{color}"/>'

    body = (
        # window
        '<rect width="320" height="200" fill="#eaf7fa"/>'
        '<rect width="320" height="14" fill="url(#title)"/>'
        '<circle cx="7" cy="7" r="2.5" fill="#ff5f57"/><circle cx="14" cy="7" r="2.5" fill="#febc2e"/>'
        '<circle cx="21" cy="7" r="2.5" fill="#28c840"/>'
        + line(30, 4, 36, "#17414f", 6)
        + '<rect y="14" width="320" height="9" fill="#f4fbfd"/>'
        + line(4, 17, 12, "#7b8c96", 3)
        + line(20, 17, 18, "#7b8c96", 3)
        + line(42, 17, 16, "#7b8c96", 3)
        # contact list: the scene, the glowing picture frame
        + '<rect y="23" width="104" height="177" fill="#ffffff"/>'
        + f'<g transform="translate(0 23)">{sbody}</g>'
        + f'<rect x="4" y="27" width="30" height="30" rx="8" fill="{busy}" opacity="0.3"/>'
        + f'<rect x="6" y="29" width="26" height="26" rx="6" fill="#ffffff" stroke="{busy}"/>'
        + f'<rect x="8.5" y="31.5" width="21" height="21" rx="4" fill="{AQUA[1]}"/>'
        + person(19, 35, 1.2, "#ffffff")
        + line(39, 32, 38, "#12303b", 5)
        + line(39, 41, 50, "#7b8c96", 3)
        + line(39, 48, 14, "#1a7fa8", 3)
        + '<rect x="5" y="66" width="94" height="9" rx="4.5" fill="#ffffff" stroke="#b5dbe7" stroke-width="0.8"/>'
        + line(8, 82, 30, "#1d5266", 5)
        + gem_at(10, 92, busy)
        + line(20, 93, 28, "#1c2b33")
        + line(51, 93, 38, "#a9b8bf")
        + '<rect x="6" y="101" width="94" height="10" rx="2" fill="#ffe2c2"/>'
        + gem_at(10, 103, blocked)
        + line(20, 104, 22, "#1c2b33")
        + line(45, 104, 40, "#a9b8bf")
        + gem_at(10, 114, on)
        + line(20, 115, 30, "#1c2b33")
        + line(53, 115, 30, "#a9b8bf")
        + line(8, 128, 22, "#1d5266", 5)
        + gem_at(10, 138, on)
        + line(20, 139, 26, "#1c2b33")
        + line(49, 139, 34, "#a9b8bf")
        + '<rect y="176" width="104" height="24" fill="#f4fbfd"/>'
        + f'<rect x="6" y="179" width="92" height="18" rx="4" fill="{AQUA[1]}" opacity="0.6"/>'
        + line(58, 185, 32, "#14506a", 6)
        + '<rect x="104" y="23" width="1" height="177" fill="#b5dbe7"/>'
        # tabs
        + '<rect x="110" y="27" width="70" height="11" rx="3" fill="#ffffff" stroke="#b5dbe7" stroke-width="0.8"/>'
        + gem_at(114, 29.5, on)
        + line(123, 30.5, 44, "#1c2b33")
        + '<rect x="183" y="27" width="56" height="11" rx="3" fill="#f4fbfd" stroke="#b5dbe7" stroke-width="0.8"/>'
        + line(191, 30.5, 38, "#7b8c96")
        # conversation
        + '<rect x="109" y="40" width="206" height="147" rx="4" fill="#ffffff" stroke="#4fb3d1"/>'
        + '<path d="M109.5 54V44Q109.5 40.5 113 40.5H311Q314.5 40.5 314.5 44V54Z" fill="url(#head)"/>'
        + line(114, 45, 10, "#3f6170")
        + line(128, 45, 34, "#1c2b33")
        + line(165, 45, 40, "#a9b8bf")
        + f'<circle cx="270" cy="47" r="3" fill="{AQUA[2]}"/>'
        + '<rect x="277" y="44" width="7" height="6" rx="1.5" fill="#ffffff" stroke="#1f6f8c" stroke-width="0.8"/>'
        + '<rect x="288" y="44" width="7" height="6" rx="1.5" fill="#ffffff" stroke="#1f6f8c" stroke-width="0.8"/>'
        + f'<circle cx="305" cy="47" r="3.2" fill="{busy}"/>'
        + line(115, 62, 120, "#a9b8bf", 3)
        + line(115, 69, 160, "#a9b8bf", 3)
        + line(115, 76, 90, "#a9b8bf", 3)
        + line(115, 88, 40, "#1a7fa8", 3)
        + line(115, 95, 140, "#1c2b33", 3)
        + line(115, 102, 110, "#1c2b33", 3)
        + line(115, 109, 150, "#1c2b33", 3)
        + '<rect x="115" y="170" width="194" height="1" fill="#d5ebf1"/>'
        + '<rect x="115" y="176" width="4" height="5" fill="#1c2b33"/>'
        # status bar
        + '<rect x="105" y="191" width="215" height="9" fill="#f4fbfd"/>'
        + line(110, 194, 90, "#3f6170", 3)
        + line(294, 194, 20, "#3f6170", 3)
    )
    write("skins/wlm2009/preview.svg", svg(320, 200, defs, body))


def build(skin_id):
    if skin_id != "wlm2009":
        raise ValueError(f"this art.py draws wlm2009, not {skin_id!r}")

    for draw in (status, avatar, frames, logo, banner, header_scene, groups, toolbar, preview):
        draw()
