"""Yahoo! Messenger homage art: a winking smiley in a speech bubble, smiley
statuses with badges, purple frames and round toolbar buttons. Original
drawings, nothing traced from the original application.
"""

import math

from lib import lin, rad, svg, write

# ---------------------------------------------------------------- palettes

FACE = {
    # light, mid, dark, outline, features
    "yellow": ("#fffbc4", "#ffd426", "#f2a200", "#a86a00", "#4a2a00"),
    "pale": ("#fffde4", "#ffe98a", "#e8c25a", "#a8894a", "#6b5330"),
    "grey": ("#fafafa", "#d6d3dc", "#a39fae", "#7d7888", "#5d586a"),
}

PURPLE = {"light": "#b79be6", "mid": "#7a48c8", "dark": "#4a1f8a", "edge": "#35126b"}

BADGE = {
    "red": ("#ffa494", "#e8301c", "#a80c00", "#7a0800"),
    "orange": ("#ffd09a", "#ff8a1a", "#d25400", "#8f3800"),
    "purple": ("#d9c8f5", "#8a5ad6", "#4a1f8a", "#35126b"),
    "green": ("#c8f59a", "#4fbf22", "#237a08", "#1b6206"),
}

RING = {
    "online": ("#fff3a0", "#ffd426", "#e89c00", "#a86a00"),
    "busy": ("#ffb4a8", "#e83a24", "#a81000", "#861000"),
    "away": ("#ece3fa", "#b79be6", "#7a5ab8", "#5b3f96"),
    "blocked": ("#ffd0a0", "#ff8c22", "#cc5600", "#9e4200"),
    "offline": ("#f4f3f6", "#c8c4d0", "#928da0", "#7d7888"),
}


# ---------------------------------------------------------------- face


def face_defs(pal):
    light, mid, dark, _, _ = FACE[pal]

    return rad(f"f-{pal}", [(0, light), (0.55, mid), (1, dark)], cx=0.38, cy=0.3, r=0.8)


def bubble_path(cx, cy, r, tail):
    """A circle with a speech tail at its lower left, as one outline."""
    a0, a1 = math.radians(152), math.radians(112)
    x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
    x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
    tx, ty = cx - r * tail, cy + r * (tail + 0.12)

    return f"M{x1:.2f} {y1:.2f}L{tx:.2f} {ty:.2f}L{x0:.2f} {y0:.2f}A{r} {r} 0 1 1 {x1:.2f} {y1:.2f}Z"


def face(cx, cy, r, pal="yellow", mood="smile", ow=1.0, outline=None, tail=0):
    """The skin's smiley. Moods: smile, wink, sleepy, flat, buzz."""
    edge = outline or FACE[pal][3]
    ink = FACE[pal][4]
    ex, ey = 0.36 * r, 0.2 * r
    sw = max(0.9, 0.17 * r)

    if tail:
        shape = f'<path d="{bubble_path(cx, cy, r, tail)}" fill="url(#f-{pal})" stroke="{edge}" stroke-width="{ow}" stroke-linejoin="round"/>'
    else:
        shape = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#f-{pal})" stroke="{edge}" stroke-width="{ow}"/>'

    gloss = (
        f'<ellipse cx="{cx - 0.3 * r:.2f}" cy="{cy - 0.52 * r:.2f}" rx="{0.42 * r:.2f}" ry="{0.24 * r:.2f}" '
        'fill="#ffffff" opacity="0.6"/>'
    )

    def eye(x):
        return f'<ellipse cx="{x:.2f}" cy="{cy - ey:.2f}" rx="{0.12 * r:.2f}" ry="{0.2 * r:.2f}" fill="{ink}"/>'

    def lid(x, up):
        bend = -0.2 * r if up else 0.2 * r

        return (
            f'<path d="M{x - 0.2 * r:.2f} {cy - ey:.2f}Q{x:.2f} {cy - ey + bend:.2f} {x + 0.2 * r:.2f} {cy - ey:.2f}" '
            f'fill="none" stroke="{ink}" stroke-width="{sw * 0.8:.2f}" stroke-linecap="round"/>'
        )

    def mouth(depth):
        return (
            f'<path d="M{cx - 0.5 * r:.2f} {cy + 0.2 * r:.2f}Q{cx:.2f} {cy + depth * r:.2f} {cx + 0.5 * r:.2f} {cy + 0.2 * r:.2f}" '
            f'fill="none" stroke="{ink}" stroke-width="{sw:.2f}" stroke-linecap="round"/>'
        )

    if mood == "wink":
        features = eye(cx - ex) + lid(cx + ex, True) + mouth(0.85)
    elif mood == "sleepy":
        features = lid(cx - ex, False) + lid(cx + ex, False) + mouth(0.5)
    elif mood == "flat":
        features = eye(cx - ex) + eye(cx + ex) + (
            f'<path d="M{cx - 0.4 * r:.2f} {cy + 0.42 * r:.2f}H{cx + 0.4 * r:.2f}" fill="none" stroke="{ink}" '
            f'stroke-width="{sw:.2f}" stroke-linecap="round"/>'
        )
    elif mood == "buzz":
        features = eye(cx - ex) + eye(cx + ex) + (
            f'<ellipse cx="{cx}" cy="{cy + 0.42 * r:.2f}" rx="{0.22 * r:.2f}" ry="{0.26 * r:.2f}" fill="{ink}"/>'
        )
    else:
        features = eye(cx - ex) + eye(cx + ex) + mouth(0.8)

    return shape + gloss + features


def badge(kind, color, cx=12, cy=12, r=3.5):
    light, mid, dark, edge = BADGE[color]
    defs = rad(f"bd-{color}", [(0, light), (0.5, mid), (1, dark)], cx=0.38, cy=0.3, r=0.8)
    out = (
        f'<circle cx="{cx}" cy="{cy}" r="{r + 0.9}" fill="#ffffff"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#bd-{color})" stroke="{edge}" stroke-width="0.8"/>'
    )
    u = r / 3.5

    if kind == "minus":
        out += f'<rect x="{cx - 2.1 * u}" y="{cy - 0.9 * u}" width="{4.2 * u}" height="{1.8 * u}" rx="0.5" fill="#ffffff"/>'
    elif kind == "clock":
        out += (
            f'<circle cx="{cx}" cy="{cy}" r="{2.5 * u}" fill="#ffffff"/>'
            f'<path d="M{cx} {cy - 1.7 * u}V{cy}H{cx + 1.5 * u}" fill="none" stroke="{edge}" stroke-width="{1.1 * u}" '
            'stroke-linecap="round" stroke-linejoin="round"/>'
        )
    elif kind == "bang":
        out += (
            f'<rect x="{cx - 0.9 * u}" y="{cy - 2.6 * u}" width="{1.8 * u}" height="{3.2 * u}" rx="0.5" fill="#ffffff"/>'
            f'<rect x="{cx - 0.9 * u}" y="{cy + 1.1 * u}" width="{1.8 * u}" height="{1.6 * u}" rx="0.5" fill="#ffffff"/>'
        )
    elif kind == "plus":
        out += (
            f'<rect x="{cx - 2.4 * u}" y="{cy - 0.8 * u}" width="{4.8 * u}" height="{1.6 * u}" rx="0.4" fill="#ffffff"/>'
            f'<rect x="{cx - 0.8 * u}" y="{cy - 2.4 * u}" width="{1.6 * u}" height="{4.8 * u}" rx="0.4" fill="#ffffff"/>'
        )

    return defs, out


# ---------------------------------------------------------------- status


def status(sid):
    write(f"skins/{sid}/status-online.svg", svg(16, 16, face_defs("yellow"), face(8, 8, 6.6, "yellow", "smile")))
    write(f"skins/{sid}/status-offline.svg", svg(16, 16, face_defs("grey"), face(8, 8, 6.6, "grey", "flat")))

    for name, pal, mood, kind, color in [
        ("busy", "yellow", "flat", "minus", "red"),
        ("away", "pale", "sleepy", "clock", "purple"),
        ("blocked", "yellow", "buzz", "bang", "orange"),
    ]:
        bdefs, bsvg = badge(kind, color)
        write(
            f"skins/{sid}/status-{name}.svg",
            svg(16, 16, face_defs(pal) + "\n" + bdefs, face(6.9, 6.9, 5.9, pal, mood) + bsvg),
        )

    # done: a letter with a yellow seal.
    defs = lin("env", [(0, "#ffffff"), (1, "#e4d6f7")]) + "\n" + face_defs("yellow")
    body = (
        f'<rect x="1.5" y="3.5" width="13" height="9.5" rx="1.6" fill="url(#env)" stroke="{PURPLE["dark"]}"/>'
        f'<path d="M2.2 12.4L6.4 8.4M13.8 12.4L9.6 8.4" fill="none" stroke="{PURPLE["light"]}" stroke-width="0.8"/>'
        f'<path d="M2 4.3L8 9.2L14 4.3" fill="none" stroke="{PURPLE["dark"]}" stroke-linejoin="round"/>'
        '<circle cx="12.6" cy="4.2" r="3" fill="#ffffff"/>'
        '<circle cx="12.6" cy="4.2" r="2.3" fill="url(#f-yellow)" stroke="#a86a00" stroke-width="0.7"/>'
    )
    write(f"skins/{sid}/status-done.svg", svg(16, 16, defs, body))


# ---------------------------------------------------------------- avatar, frames


def avatar(sid):
    defs = (
        lin("bg", [(0, "#a987e6"), (0.6, "#6a3bb5"), (1, "#3d1777")])
        + "\n"
        + rad("glow", [(0, "#ffffff", 0.55), (1, "#ffffff", 0)])
        + "\n"
        + face_defs("yellow")
    )
    body = (
        '<rect x="0" y="0" width="96" height="96" rx="6" fill="url(#bg)"/>'
        '<circle cx="50" cy="44" r="44" fill="url(#glow)"/>'
        '<circle cx="14" cy="18" r="5" fill="#ffffff" opacity="0.18"/>'
        '<circle cx="84" cy="80" r="8" fill="#ffffff" opacity="0.12"/>'
        '<circle cx="80" cy="14" r="3" fill="#ffe680" opacity="0.7"/>'
        + face(50, 45, 30, "yellow", "wink", ow=2.2, outline=PURPLE["edge"], tail=0.95)
        + '<rect x="0.5" y="0.5" width="95" height="95" rx="5.5" fill="none" stroke="#35126b" opacity="0.6"/>'
    )
    write(f"skins/{sid}/avatar-default.svg", svg(96, 96, defs, body))


def rounded(a, b, c, d, r):
    return (
        f"M{a + r} {b}H{c - r}Q{c} {b} {c} {b + r}V{d - r}Q{c} {d} {c - r} {d}"
        f"H{a + r}Q{a} {d} {a} {d - r}V{b + r}Q{a} {b} {a + r} {b}Z"
    )


def frames(sid):
    ring = rounded(0, 0, 112, 112, 16) + rounded(8, 8, 104, 104, 9)

    for state, (light, mid, dark, edge) in RING.items():
        defs = (
            lin("fr", [(0, light), (0.5, mid), (1, dark)])
            + "\n"
            + lin("gl", [(0, "#ffffff", 0.8), (0.45, "#ffffff", 0.1), (1, "#ffffff", 0)])
        )
        body = (
            f'<path d="{ring}" fill="url(#fr)" fill-rule="evenodd"/>'
            f'<path d="{ring}" fill="url(#gl)" fill-rule="evenodd"/>'
            f'<rect x="0.5" y="0.5" width="111" height="111" rx="15.5" fill="none" stroke="{edge}"/>'
            f'<rect x="7.5" y="7.5" width="97" height="97" rx="9.5" fill="none" stroke="{edge}" stroke-opacity="0.85"/>'
            '<rect x="2" y="2" width="108" height="108" rx="14" fill="none" stroke="#ffffff" stroke-opacity="0.55"/>'
        )
        write(f"skins/{sid}/avatar-frame-{state}.svg", svg(112, 112, defs, body))


# ---------------------------------------------------------------- banner, logo


def banner(sid):
    defs = (
        lin("bg", [(0, "#9668d8"), (0.55, "#6a3bb5"), (1, "#3d1777")])
        + "\n"
        + lin("top", [(0, "#ffffff", 0.35), (1, "#ffffff", 0)])
        + "\n"
        + lin("wave", [(0, "#ffcc00", 0), (0.35, "#ffcc00", 0.75), (1, "#ffcc00", 0)], 0, 0, 1, 0)
        + "\n"
        + face_defs("yellow")
    )
    body = (
        '<rect x="0.5" y="0.5" width="259" height="59" rx="8" fill="url(#bg)" stroke="#35126b"/>'
        '<rect x="1.5" y="1.5" width="257" height="24" rx="7" fill="url(#top)"/>'
        '<path d="M2 50Q70 26 150 40T258 28" fill="none" stroke="url(#wave)" stroke-width="4" stroke-linecap="round"/>'
        '<path d="M2 56Q90 38 170 48T258 40" fill="none" stroke="url(#wave)" stroke-width="1.6" stroke-linecap="round"/>'
        '<circle cx="78" cy="14" r="3.5" fill="#ffffff" opacity="0.2"/>'
        '<circle cx="92" cy="24" r="2" fill="#ffffff" opacity="0.2"/>'
        + face(40, 27, 19, "yellow", "wink", ow=1.6, outline=PURPLE["edge"], tail=0.95)
    )
    write(f"skins/{sid}/banner.svg", svg(260, 60, defs, body))


def logo(sid):
    body = face(10.6, 9, 8, "yellow", "wink", ow=1.0, outline=PURPLE["edge"], tail=0.95)
    write(f"skins/{sid}/logo.svg", svg(20, 20, face_defs("yellow"), body))


# ---------------------------------------------------------------- groups


def groups(sid):
    c = PURPLE["mid"]
    write(
        f"skins/{sid}/group-open.svg",
        svg(12, 12, "", f'<path d="M2.5 4H9.5L6 8.6Z" fill="{c}" stroke="{c}" stroke-width="1.4" stroke-linejoin="round"/>'),
    )
    write(
        f"skins/{sid}/group-closed.svg",
        svg(12, 12, "", f'<path d="M4 2.5V9.5L8.6 6Z" fill="{c}" stroke="{c}" stroke-width="1.4" stroke-linejoin="round"/>'),
    )


# ---------------------------------------------------------------- toolbar


def window(x, y, w, h, t):
    return (
        f'<rect x="{x + 0.5}" y="{y + 0.5}" width="{w - 1}" height="{h - 1}" rx="2.5" fill="url(#wp)" stroke="{PURPLE["dark"]}"/>'
        f'<path d="M{x + 1} {y + t + 1}V{y + 3}Q{x + 1} {y + 1} {x + 3} {y + 1}H{x + w - 3}Q{x + w - 1} {y + 1} {x + w - 1} {y + 3}V{y + t + 1}Z" fill="url(#wt)"/>'
    )


def toolbar(sid):
    wdefs = lin("wt", [(0, PURPLE["light"]), (1, PURPLE["mid"])]) + "\n" + lin("wp", [(0, "#ffffff"), (1, "#ece3fa")])

    # invite: a smiley and a green plus
    pd, pb = badge("plus", "green", 17.5, 17.5, 4.6)
    write(
        f"skins/{sid}/tb-invite.svg",
        svg(24, 24, face_defs("yellow") + "\n" + pd, face(10, 10, 8, "yellow", "smile") + pb),
    )

    # split down: two stacked windows
    write(f"skins/{sid}/tb-split-down.svg", svg(24, 24, wdefs, window(2, 2, 20, 10, 3) + window(2, 13, 20, 10, 3)))

    # zoom: a window growing towards two corners
    arrows = (
        '<path d="M8 15.5L16 9.5" fill="none" stroke="#e89c00" stroke-width="2" stroke-linecap="round"/>'
        '<path d="M12.6 9H16.6V13" fill="none" stroke="#e89c00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
        '<path d="M11.4 16H7.4V12" fill="none" stroke="#e89c00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    )
    write(f"skins/{sid}/tb-zoom.svg", svg(24, 24, wdefs, window(2, 3, 20, 18, 3) + arrows))

    # buzz: a startled smiley between zigzags
    zz = "#e8590c"
    marks = "".join(
        f'<path d="{d}" fill="none" stroke="{zz}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
        for d in ("M3.2 6L1.4 8.5L3.2 11L1.4 13.5", "M20.8 6L22.6 8.5L20.8 11L22.6 13.5", "M3.4 17L1.8 19", "M20.6 17L22.2 19")
    )
    write(
        f"skins/{sid}/tb-nudge.svg",
        svg(24, 24, face_defs("yellow"), face(12, 12, 7.2, "yellow", "buzz") + marks),
    )

    # close: a round red button
    light, mid, dark, edge = BADGE["red"]
    defs = lin("rd", [(0, light), (0.5, mid), (1, dark)]) + "\n" + lin("gl", [(0, "#ffffff", 0.75), (1, "#ffffff", 0)])
    body = (
        f'<circle cx="12" cy="12" r="9.5" fill="url(#rd)" stroke="{edge}"/>'
        '<ellipse cx="12" cy="7.6" rx="6.4" ry="3.8" fill="url(#gl)"/>'
        '<path d="M8.4 8.4L15.6 15.6M15.6 8.4L8.4 15.6" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>'
    )
    write(f"skins/{sid}/tb-close.svg", svg(24, 24, defs, body))


def build(skin_id):
    for draw in (status, avatar, frames, banner, logo, groups, toolbar):
        draw(skin_id)
