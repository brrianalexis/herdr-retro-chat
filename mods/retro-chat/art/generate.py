#!/usr/bin/env python3
"""Generate the retro-chat mod art (original drawings, static SVG 1.1).

Usage: python3 art/generate.py [output-root]
The default output root is the mod folder itself.
"""

import os
import sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------------------------------------------------------------- palettes

BUDDY = {
    # light, mid, dark, outline
    "green": ("#d4ff9e", "#6fcf3a", "#2f8a14", "#22650c"),
    "blue": ("#c9e6ff", "#4b9cf0", "#1b55b0", "#153f86"),
    "grey": ("#f2f2f2", "#bcbcbc", "#858585", "#6b6b6b"),
    # softer Vista variants
    "vgreen": ("#e4ffc2", "#7fd94a", "#3b9a1e", "#3a8a1c"),
    "vblue": ("#dff0ff", "#66aef2", "#2a6cc4", "#2f67b0"),
}

SKIN = {
    "msn7": {
        "green": "green",
        "blue": "blue",
        "grey": "grey",
        "outline_w": 1.0,
        "gloss": 0.55,
    },
    "wlm85": {
        "green": "vgreen",
        "blue": "vblue",
        "grey": "grey",
        "outline_w": 0.8,
        "gloss": 0.75,
    },
}


def svg(w, h, defs, body):
    d = f"<defs>\n{defs}\n</defs>\n" if defs.strip() else ""

    return (
        f'<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" version="1.1" '
        f'width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n{d}{body}\n</svg>\n'
    )


def write(rel, content):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)

    with open(path, "w") as f:
        f.write(content)


def lin(gid, stops, x1=0, y1=0, x2=0, y2=1):
    s = "".join(
        f'<stop offset="{o}" stop-color="{c}"'
        + (f' stop-opacity="{a}"' if a != 1 else "")
        + "/>"
        for o, c, a in [(st + (1,))[:3] for st in stops]
    )

    return f'<linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>'


def rad(gid, stops, cx=0.5, cy=0.5, r=0.5, fx=None, fy=None):
    fx = cx if fx is None else fx
    fy = cy if fy is None else fy
    s = "".join(
        f'<stop offset="{o}" stop-color="{c}"'
        + (f' stop-opacity="{a}"' if a != 1 else "")
        + "/>"
        for o, c, a in [(st + (1,))[:3] for st in stops]
    )

    return (
        f'<radialGradient id="{gid}" cx="{cx}" cy="{cy}" r="{r}" fx="{fx}" fy="{fy}">'
        f"{s}</radialGradient>"
    )


# ---------------------------------------------------------------- buddy

BODY_PATH = (
    "M-5.6 14.4C-5.6 10.2-3.2 8.4 0 8.4C3.2 8.4 5.6 10.2 5.6 14.4"
    "Q5.6 15.4 4.6 15.4L-4.6 15.4Q-5.6 15.4-5.6 14.4Z"
)
HEAD = (0, 4.6, 3.3)


def buddy_defs(pal):
    light, mid, dark, _ = BUDDY[pal]

    return (
        rad(f"bh-{pal}", [(0, light), (0.55, mid), (1, dark)], cx=0.38, cy=0.32, r=0.75)
        + "\n"
        + rad(f"bb-{pal}", [(0, light), (0.5, mid), (1, dark)], cx=0.38, cy=0.12, r=1.0)
    )


def buddy(cx, ty, s, pal, ow=1.0, gloss=0.55, opacity=1.0):
    """Original rounded buddy. Unit figure spans x -5.6..5.6, y 1.3..15.4."""
    outline = BUDDY[pal][3]
    sw = ow / s
    hx, hy, hr = HEAD
    op = f' opacity="{opacity}"' if opacity != 1 else ""

    return (
        f'<g transform="translate({cx} {ty}) scale({s})"{op}>'
        f'<path d="{BODY_PATH}" fill="url(#bb-{pal})" stroke="{outline}" stroke-width="{sw:.3f}"/>'
        f'<ellipse cx="-2" cy="10.6" rx="2.4" ry="1.15" fill="#ffffff" opacity="{gloss * 0.7:.2f}"/>'
        f'<circle cx="{hx}" cy="{hy}" r="{hr}" fill="url(#bh-{pal})" stroke="{outline}" stroke-width="{sw:.3f}"/>'
        f'<ellipse cx="-1.1" cy="3.2" rx="1.5" ry="0.95" fill="#ffffff" opacity="{gloss:.2f}"/>'
        f"</g>"
    )


# ---------------------------------------------------------------- msn7 status

BADGE = {
    "red": ("#ff9a8a", "#e8301c", "#a80c00", "#7a0800"),
    "amber": ("#fff2a0", "#ffc21a", "#d98400", "#9a5a00"),
    "orange": ("#ffd09a", "#ff8a1a", "#d25400", "#8f3800"),
}


def badge(kind, color):
    light, mid, dark, edge = BADGE[color]
    defs = rad(f"bd-{color}", [(0, light), (0.5, mid), (1, dark)], cx=0.38, cy=0.3, r=0.8)
    cx, cy, r = 12, 12, 3.6
    out = (
        f'<circle cx="{cx}" cy="{cy}" r="{r + 0.9}" fill="#ffffff"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#bd-{color})" stroke="{edge}" stroke-width="0.9"/>'
    )

    if kind == "minus":
        out += '<rect x="10" y="11" width="4" height="2" rx="0.4" fill="#ffffff"/>'
    elif kind == "clock":
        out += (
            '<circle cx="12" cy="12" r="2.7" fill="#ffffff"/>'
            f'<path d="M12 10V12H13.6" fill="none" stroke="{edge}" stroke-width="1.2" '
            'stroke-linecap="round" stroke-linejoin="round"/>'
        )
    elif kind == "bang":
        out += (
            '<rect x="11" y="9" width="2" height="3.4" rx="0.5" fill="#ffffff"/>'
            '<rect x="11" y="13.2" width="2" height="1.8" rx="0.5" fill="#ffffff"/>'
        )

    return defs, out


def msn7_status():
    sk = SKIN["msn7"]
    g = sk["green"]

    write(
        "skins/msn7/status-online.svg",
        svg(16, 16, buddy_defs(g), buddy(8, 0.1, 1.0, g, sk["outline_w"], sk["gloss"])),
    )
    write(
        "skins/msn7/status-offline.svg",
        svg(16, 16, buddy_defs("grey"), buddy(8, 0.1, 1.0, "grey", sk["outline_w"], 0.6)),
    )

    for name, kind, color in [
        ("busy", "minus", "red"),
        ("away", "clock", "amber"),
        ("blocked", "bang", "orange"),
    ]:
        bdefs, bsvg = badge(kind, color)
        body = buddy(6.4, 0.6, 0.95, g, sk["outline_w"], sk["gloss"]) + bsvg
        write(f"skins/msn7/status-{name}.svg", svg(16, 16, buddy_defs(g) + "\n" + bdefs, body))


# ---------------------------------------------------------------- wlm85 status

PILL = {
    "green": ("#c8f59a", "#5ccf2c", "#2e9a10", "#257a0c"),
    "red": ("#ffb0a4", "#f04a32", "#b81804", "#8f1200"),
    "orange": ("#ffd8a8", "#ff9a2e", "#dc6a00", "#a54e00"),
    "grey": ("#f6f6f6", "#d4d4d4", "#a8a8a8", "#8a8a8a"),
}


def pill(color, hollow=False):
    light, mid, dark, edge = PILL[color]
    defs = (
        lin(f"p-{color}", [(0, light), (0.5, mid), (1, dark)])
        + "\n"
        + lin("p-gloss", [(0, "#ffffff", 0.95), (1, "#ffffff", 0.15)])
    )
    body = f'<rect x="2.5" y="2.5" width="11" height="11" rx="2.5" fill="url(#p-{color})" stroke="{edge}"/>'

    if hollow:
        body += '<rect x="5.5" y="5.5" width="5" height="5" rx="1" fill="#ffffff" stroke="#9a9a9a"/>'

    body += '<rect x="3.5" y="3.5" width="9" height="4.5" rx="1.6" fill="url(#p-gloss)"/>'

    return defs, body, edge


def wlm85_status():
    d, b, _ = pill("green")
    write("skins/wlm85/status-online.svg", svg(16, 16, d, b))

    d, b, _ = pill("grey", hollow=True)
    write("skins/wlm85/status-offline.svg", svg(16, 16, d, b))

    d, b, _ = pill("red")
    b += '<rect x="5" y="7" width="6" height="2" rx="0.5" fill="#ffffff"/>'
    write("skins/wlm85/status-busy.svg", svg(16, 16, d, b))

    d, b, edge = pill("orange")
    b += (
        '<circle cx="8" cy="8" r="4" fill="#ffffff" stroke="#b85a00" stroke-width="0.6"/>'
        '<path d="M8 5.4V8H10.2" fill="none" stroke="#8a3c00" stroke-width="1.4" '
        'stroke-linecap="round" stroke-linejoin="round"/>'
    )
    write("skins/wlm85/status-away.svg", svg(16, 16, d, b))

    d, b, _ = pill("orange")
    b += (
        '<rect x="7" y="4" width="2" height="5" rx="0.5" fill="#ffffff"/>'
        '<rect x="7" y="10" width="2" height="2" rx="0.5" fill="#ffffff"/>'
    )
    write("skins/wlm85/status-blocked.svg", svg(16, 16, d, b))


# ---------------------------------------------------------------- envelope


def envelope(skin):
    if skin == "msn7":
        edge, flap, accent = "#2b4f8f", "#5a7fbf", "#3a6ea5"
        top, bottom = "#fffbe6", "#f2d77a"
    else:
        edge, flap, accent = "#c07a1a", "#d9a04a", "#ff8a1a"
        top, bottom = "#fffef4", "#f7e6a8"

    defs = lin("env", [(0, top), (1, bottom)]) + "\n" + lin(
        "dot", [(0, "#ffffff"), (1, accent)]
    )
    body = (
        f'<rect x="1.5" y="3.5" width="13" height="9" rx="1" fill="url(#env)" stroke="{edge}"/>'
        f'<path d="M2 12L6.5 7.8M14 12L9.5 7.8" fill="none" stroke="{flap}" stroke-width="0.8"/>'
        f'<path d="M2 4L8 8.8L14 4" fill="#fff8d8" stroke="{edge}" stroke-linejoin="round"/>'
        '<rect x="2.5" y="4.5" width="11" height="1" fill="#ffffff" opacity="0.5"/>'
    )

    if skin == "msn7":
        body += f'<rect x="1.5" y="10.5" width="13" height="2" fill="{accent}" opacity="0.35"/>'
    else:
        body += (
            f'<circle cx="13" cy="4" r="2.6" fill="#ffffff"/>'
            f'<circle cx="13" cy="4" r="2" fill="url(#dot)" stroke="#c25a00" stroke-width="0.7"/>'
        )

    write(f"skins/{skin}/status-done.svg", svg(16, 16, defs, body))


# ---------------------------------------------------------------- avatar


def avatar(skin):
    sk = SKIN[skin]
    g, bl = sk["green"], sk["blue"]

    if skin == "msn7":
        sky = [(0, "#2f6fc9"), (0.55, "#8cc0f0"), (1, "#e6f2fc")]
        edge = "#3a6ea5"
    else:
        sky = [(0, "#8ec4f0"), (0.6, "#d4eafb"), (1, "#ffffff")]
        edge = "#8fbbe3"

    defs = (
        lin("sky", sky)
        + "\n"
        + lin("hill", [(0, "#ffffff", 0.7), (1, "#ffffff", 0.0)])
        + "\n"
        + rad("sun", [(0, "#ffffff", 0.9), (1, "#ffffff", 0)], cx=0.5, cy=0.5, r=0.5)
        + "\n"
        + buddy_defs(g)
        + "\n"
        + buddy_defs(bl)
    )
    body = (
        f'<rect x="0" y="0" width="96" height="96" rx="4" fill="url(#sky)"/>'
        '<circle cx="74" cy="22" r="26" fill="url(#sun)"/>'
        '<ellipse cx="22" cy="24" rx="14" ry="5" fill="#ffffff" opacity="0.55"/>'
        '<ellipse cx="32" cy="21" rx="9" ry="5" fill="#ffffff" opacity="0.55"/>'
        '<path d="M0 78Q30 62 60 72T96 66V92Q96 96 92 96H4Q0 96 0 92Z" fill="url(#hill)"/>'
        + buddy(62, 14, 4.2, bl, 1.4, sk["gloss"])
        + buddy(40, 24, 4.75, g, 1.4, sk["gloss"])
        + f'<rect x="0.5" y="0.5" width="95" height="95" rx="3.5" fill="none" stroke="{edge}" opacity="0.6"/>'
    )
    write(f"skins/{skin}/avatar-default.svg", svg(96, 96, defs, body))


# ---------------------------------------------------------------- frames

RING = {
    "online": "#4cbf1c",
    "busy": "#e0301c",
    "away": "#f59a10",
    "offline": "#9a9a9a",
    "blocked": "#f07a10",
}

FRAME_W = {
    "online": ("#b8f08a", "#4cbf1c", "#26800a", "#1f6a08"),
    "busy": ("#ffb4a8", "#e83a24", "#a81000", "#861000"),
    "away": ("#ffe0a0", "#ffa62a", "#d46a00", "#a55200"),
    "offline": ("#f4f4f4", "#c4c4c4", "#8e8e8e", "#7a7a7a"),
    "blocked": ("#ffd0a0", "#ff8c22", "#cc5600", "#9e4200"),
}


def ring_path(x0, y0, x1, y1, r0, hx0, hy0, hx1, hy1, r1):
    def rr(a, b, c, d, r):
        return (
            f"M{a + r} {b}H{c - r}Q{c} {b} {c} {b + r}V{d - r}Q{c} {d} {c - r} {d}"
            f"H{a + r}Q{a} {d} {a} {d - r}V{b + r}Q{a} {b} {a + r} {b}Z"
        )

    return rr(x0, y0, x1, y1, r0) + rr(hx0, hy0, hx1, hy1, r1)


def frames(skin):
    hole = ring_path(0, 0, 112, 112, 0, 8, 8, 104, 104, 4)

    for state in RING:
        if skin == "wlm85":
            light, mid, dark, edge = FRAME_W[state]
            outer = ring_path(0, 0, 112, 112, 12, 8, 8, 104, 104, 4)
            defs = (
                lin("fr", [(0, light), (0.45, mid), (1, dark)])
                + "\n"
                + lin("gl", [(0, "#ffffff", 0.85), (0.5, "#ffffff", 0.25), (0.5, "#ffffff", 0), (1, "#ffffff", 0)])
            )
            body = (
                f'<path d="{outer}" fill="url(#fr)" fill-rule="evenodd"/>'
                f'<path d="{outer}" fill="url(#gl)" fill-rule="evenodd"/>'
                f'<rect x="0.5" y="0.5" width="111" height="111" rx="11.5" fill="none" stroke="{edge}"/>'
                '<rect x="1.5" y="1.5" width="109" height="109" rx="10.5" fill="none" stroke="#ffffff" stroke-opacity="0.6"/>'
                f'<rect x="7.5" y="7.5" width="97" height="97" rx="4.5" fill="none" stroke="{edge}" stroke-opacity="0.8"/>'
                '<rect x="6.5" y="6.5" width="99" height="99" rx="5.5" fill="none" stroke="#ffffff" stroke-opacity="0.45"/>'
            )
        else:
            outer = ring_path(0, 0, 112, 112, 6, 8, 8, 104, 104, 4)
            defs = lin("fr", [(0, "#ffffff"), (0.5, "#e4eef9"), (1, "#bcd3ee")], 0, 0, 1, 1)
            body = (
                f'<path d="{outer}" fill="url(#fr)" fill-rule="evenodd"/>'
                '<rect x="0.5" y="0.5" width="111" height="111" rx="5.5" fill="none" stroke="#7f9db9"/>'
                '<path d="M2.5 106V8Q2.5 2.5 8 2.5H106" fill="none" stroke="#ffffff"/>'
                '<path d="M109.5 6V104Q109.5 109.5 104 109.5H6" fill="none" stroke="#9bb5d6"/>'
                f'<rect x="7" y="7" width="98" height="98" rx="5" fill="none" stroke="{RING[state]}" stroke-width="2"/>'
                '<rect x="5.5" y="5.5" width="101" height="101" rx="6.5" fill="none" stroke="#8aa6c8" stroke-opacity="0.7"/>'
            )

        write(f"skins/{skin}/avatar-frame-{state}.svg", svg(112, 112, defs, body))


# ---------------------------------------------------------------- banner


def banner(skin):
    sk = SKIN[skin]
    g, bl = sk["green"], sk["blue"]

    if skin == "msn7":
        sky = [(0, "#ffffff"), (0.5, "#e6f0fb"), (1, "#b9d2f0")]
        edge = "#7f9db9"
        swoosh = "#3a6ea5"
    else:
        sky = [(0, "#2a6fbf"), (0.55, "#0f4c96"), (1, "#0a2f63")]
        edge = "#0a2f63"
        swoosh = "#8fd0ff"

    defs = (
        lin("bg", sky)
        + "\n"
        + lin("sw", [(0, swoosh, 0.0), (0.3, swoosh, 0.55), (1, swoosh, 0.0)], 0, 0, 1, 0)
        + "\n"
        + lin("top", [(0, "#ffffff", 0.45), (1, "#ffffff", 0)])
        + "\n"
        + buddy_defs(g)
        + "\n"
        + buddy_defs(bl)
    )
    body = (
        '<rect x="0" y="0" width="260" height="60" fill="url(#bg)"/>'
        '<rect x="0" y="0" width="260" height="26" fill="url(#top)"/>'
        '<path d="M0 50Q70 20 150 34T260 22" fill="none" stroke="url(#sw)" stroke-width="5" stroke-linecap="round"/>'
        '<path d="M0 56Q80 32 160 42T260 34" fill="none" stroke="url(#sw)" stroke-width="2" stroke-linecap="round"/>'
        + buddy(52, 3, 3.3, bl, 1.2, sk["gloss"])
        + buddy(34, 6, 3.5, g, 1.2, sk["gloss"])
        + f'<rect x="0.5" y="0.5" width="259" height="59" fill="none" stroke="{edge}"/>'
    )
    write(f"skins/{skin}/banner.svg", svg(260, 60, defs, body))


# ---------------------------------------------------------------- logo


def logo(skin):
    sk = SKIN[skin]
    g, bl = sk["green"], sk["blue"]
    defs = buddy_defs(g) + "\n" + buddy_defs(bl)
    body = buddy(13, 0.6, 1.0, bl, sk["outline_w"], sk["gloss"]) + buddy(
        7.6, 1.75, 1.15, g, sk["outline_w"], sk["gloss"]
    )
    write(f"skins/{skin}/logo.svg", svg(20, 20, defs, body))


# ---------------------------------------------------------------- group expanders


def groups(skin):
    if skin == "msn7":
        defs = lin("bx", [(0, "#ffffff"), (1, "#d8e2ee")])
        box = '<rect x="1.5" y="1.5" width="9" height="9" rx="1" fill="url(#bx)" stroke="#7f9db9"/>'
        minus = '<rect x="3" y="5" width="6" height="2" fill="#2b4f8f"/>'
        plus = minus + '<rect x="5" y="3" width="2" height="6" fill="#2b4f8f"/>'
        write("skins/msn7/group-open.svg", svg(12, 12, defs, box + minus))
        write("skins/msn7/group-closed.svg", svg(12, 12, defs, box + plus))
    else:
        write(
            "skins/wlm85/group-open.svg",
            svg(12, 12, "", '<path d="M2 4H10L6 8.5Z" fill="#4a4a4a"/>'),
        )
        write(
            "skins/wlm85/group-closed.svg",
            svg(12, 12, "", '<path d="M4 2V10L8.5 6Z" fill="#4a4a4a"/>'),
        )


# ---------------------------------------------------------------- toolbar


def tb_common(skin):
    if skin == "msn7":
        return {
            "title": [(0, "#6d9ce8"), (1, "#1f4fb4")],
            "frame": "#1b3f8a",
            "pane": [(0, "#ffffff"), (1, "#dfe9f6")],
            "plus": ("#b8f58a", "#3fae1a", "#1f6a08"),
            "red": ("#ff9a8a", "#e0301c", "#9a0c00", "#7a0800"),
            "folder": ("#fff0b0", "#f5c850", "#b8860b", "#8a6408"),
            "arrow": "#2b8a12",
            "ow": 1.0,
            "rx": 3,
        }

    return {
        "title": [(0, "#cfe6fb"), (1, "#7fb3e6")],
        "frame": "#4f86c0",
        "pane": [(0, "#ffffff"), (1, "#eef6fd")],
        "plus": ("#d6ffb0", "#62cf30", "#2e8a12"),
        "red": ("#ffb8ac", "#ee4a34", "#b81a04", "#9a1800"),
        "folder": ("#fff8d8", "#f8dc80", "#d4a32a", "#b08218"),
        "arrow": "#3a9a1c",
        "ow": 0.8,
        "rx": 4,
    }


def plus_badge(cx, cy, r, c):
    light, mid, dark = c
    defs = rad("pl", [(0, light), (0.55, mid), (1, dark)], cx=0.38, cy=0.3, r=0.8)
    body = (
        f'<circle cx="{cx}" cy="{cy}" r="{r + 1}" fill="#ffffff"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#pl)" stroke="{dark}"/>'
        f'<rect x="{cx - 3}" y="{cy - 1}" width="6" height="2" fill="#ffffff"/>'
        f'<rect x="{cx - 1}" y="{cy - 3}" width="2" height="6" fill="#ffffff"/>'
    )

    return defs, body


def window(x, y, w, h, t, c, gid_t="wt", gid_p="wp"):
    return (
        f'<rect x="{x + 0.5}" y="{y + 0.5}" width="{w - 1}" height="{h - 1}" rx="1.5" '
        f'fill="url(#{gid_p})" stroke="{c["frame"]}"/>'
        f'<rect x="{x + 1}" y="{y + 1}" width="{w - 2}" height="{t}" fill="url(#{gid_t})"/>'
        f'<rect x="{x + 1}" y="{y + 1}" width="{w - 2}" height="1" fill="#ffffff" opacity="0.5"/>'
    )


def toolbar(skin):
    sk = SKIN[skin]
    c = tb_common(skin)
    g, bl = sk["green"], sk["blue"]
    wdefs = lin("wt", c["title"]) + "\n" + lin("wp", c["pane"])

    # invite: buddy + green plus
    pd, pb = plus_badge(17.5, 17.5, 4.5, c["plus"])
    write(
        f"skins/{skin}/tb-invite.svg",
        svg(24, 24, buddy_defs(g) + "\n" + pd, buddy(9.5, 1.5, 1.3, g, c["ow"], sk["gloss"]) + pb),
    )

    # split down: two stacked panes
    body = window(2, 2, 20, 10, 3, c) + window(2, 13, 20, 10, 3, c)
    write(f"skins/{skin}/tb-split-down.svg", svg(24, 24, wdefs, body))

    # zoom: window with expand arrows
    a = c["arrow"]
    body = window(2, 3, 20, 18, 3, c) + (
        f'<path d="M6 9H9.5L8.3 10.2L10.6 12.5L9.5 13.6L7.2 11.3L6 12.5Z" fill="{a}"/>'
        f'<path d="M18 9H14.5L15.7 10.2L13.4 12.5L14.5 13.6L16.8 11.3L18 12.5Z" fill="{a}"/>'
        f'<path d="M6 19H9.5L8.3 17.8L10.6 15.5L9.5 14.4L7.2 16.7L6 15.5Z" fill="{a}"/>'
        f'<path d="M18 19H14.5L15.7 17.8L13.4 15.5L14.5 14.4L16.8 16.7L18 15.5Z" fill="{a}"/>'
    )
    write(f"skins/{skin}/tb-zoom.svg", svg(24, 24, wdefs, body))

    # nudge: shaking buddy with zigzags
    zz = "#e07a10" if skin == "msn7" else "#f08a20"
    body = (
        buddy(10.5, 2, 1.25, bl, c["ow"], sk["gloss"], opacity=0.35)
        + buddy(12, 2, 1.25, bl, c["ow"], sk["gloss"])
        + f'<path d="M3 6L1.5 8L3 10L1.5 12" fill="none" stroke="{zz}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
        + f'<path d="M21 6L22.5 8L21 10L22.5 12" fill="none" stroke="{zz}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
        + f'<path d="M3 15.5L1.5 17.5" fill="none" stroke="{zz}" stroke-width="1.4" stroke-linecap="round"/>'
        + f'<path d="M21 15.5L22.5 17.5" fill="none" stroke="{zz}" stroke-width="1.4" stroke-linecap="round"/>'
    )
    write(f"skins/{skin}/tb-nudge.svg", svg(24, 24, buddy_defs(bl), body))

    # close: red rounded x
    light, mid, dark, edge = c["red"]
    defs = (
        lin("rd", [(0, light), (0.5, mid), (1, dark)])
        + "\n"
        + lin("gl", [(0, "#ffffff", 0.8), (1, "#ffffff", 0.1)])
    )
    rx = c["rx"]
    body = (
        f'<rect x="2.5" y="2.5" width="19" height="19" rx="{rx}" fill="url(#rd)" stroke="{edge}"/>'
        f'<rect x="3.5" y="3.5" width="17" height="8" rx="{rx - 1}" fill="url(#gl)"/>'
        '<path d="M8 8L16 16M16 8L8 16" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>'
    )
    write(f"skins/{skin}/tb-close.svg", svg(24, 24, defs, body))

    # new space: folder + plus
    fl, fm, fd, fe = c["folder"]
    pd, pb = plus_badge(17.5, 17.5, 4.5, c["plus"])
    defs = lin("fb", [(0, fl), (0.6, fm), (1, fd)]) + "\n" + lin("ft", [(0, fm), (1, fd)]) + "\n" + pd
    body = (
        f'<path d="M2.5 6.5V4.5Q2.5 3.5 3.5 3.5H8.5L10.5 5.5H18.5Q19.5 5.5 19.5 6.5V8.5H2.5Z" fill="url(#ft)" stroke="{fe}" stroke-linejoin="round"/>'
        f'<rect x="1.5" y="7.5" width="19" height="12" rx="1" fill="url(#fb)" stroke="{fe}"/>'
        '<rect x="2.5" y="8.5" width="17" height="1" fill="#ffffff" opacity="0.7"/>'
        + pb
    )
    write(f"skins/{skin}/tb-new-space.svg", svg(24, 24, defs, body))

    # skin: paint palette + brush
    wood = ("#fff3d6", "#f0cf8e", "#c89a4a", "#8f6420") if skin == "msn7" else ("#fffaf0", "#f6e2b8", "#d9b070", "#a8803a")
    defs = rad("pal", [(0, wood[0]), (0.6, wood[1]), (1, wood[2])], cx=0.4, cy=0.35, r=0.75)
    body = (
        f'<path d="M12 2.5C17.5 2.5 21.5 6 21.5 11C21.5 14.5 19 15.5 17 15C15 14.5 13.8 15.6 14.6 17.4'
        f'C15.4 19.3 14.2 21.5 11.5 21.5C6 21.5 2.5 17.5 2.5 12C2.5 6.5 6.5 2.5 12 2.5Z" '
        f'fill="url(#pal)" stroke="{wood[3]}"/>'
        f'<circle cx="8" cy="8.5" r="2" fill="#e8301c" stroke="#9a0c00" stroke-width="0.6"/>'
        f'<circle cx="13" cy="6.5" r="2" fill="#ffc21a" stroke="#b07a00" stroke-width="0.6"/>'
        f'<circle cx="17.5" cy="9.5" r="2" fill="#3fae1a" stroke="#1f6a08" stroke-width="0.6"/>'
        f'<circle cx="7" cy="14" r="2" fill="#2f6fd9" stroke="#153f86" stroke-width="0.6"/>'
        f'<circle cx="11" cy="17.5" r="1.6" fill="#ffffff" stroke="{wood[3]}" stroke-width="0.8"/>'
        '<path d="M22 13L15.2 19.8" stroke="#8f5a1e" stroke-width="2" stroke-linecap="round"/>'
        '<path d="M15.6 19.4L14.2 20.8Q13.2 21.8 12.4 21.6Q13.4 20.8 13.4 19.6Z" fill="#3a3a3a"/>'
    )
    write(f"skins/{skin}/tb-skin.svg", svg(24, 24, defs, body))


# ---------------------------------------------------------------- toast


def toast(skin):
    if skin == "msn7":
        defs = (
            lin("tb", [(0, "#f6f9fe"), (1, "#c6daf3")])
            + "\n"
            + lin("tt", [(0, "#c9dcf6"), (1, "#97b9e6")])
        )
        body = (
            '<rect x="0" y="0" width="240" height="96" fill="url(#tb)"/>'
            '<rect x="1" y="1" width="238" height="19" fill="url(#tt)"/>'
            '<rect x="1" y="1" width="238" height="1" fill="#ffffff" opacity="0.7"/>'
            '<rect x="1" y="20" width="238" height="1" fill="#7f9db9"/>'
            '<rect x="0.5" y="0.5" width="239" height="95" fill="none" stroke="#0a246a"/>'
        )
    else:
        defs = (
            lin("tb", [(0, "#ffffff"), (0.6, "#f2f8fe"), (1, "#dcecfa")])
            + "\n"
            + lin("tg", [(0, "#ffffff", 0.9), (1, "#ffffff", 0)])
        )
        body = (
            '<rect x="0.5" y="0.5" width="239" height="95" rx="3" fill="url(#tb)" stroke="#8fbbe3"/>'
            '<rect x="1.5" y="1.5" width="237" height="93" rx="2" fill="none" stroke="#ffffff" stroke-opacity="0.8"/>'
        )

    write(f"skins/{skin}/toast-bg.svg", svg(240, 96, defs, body))


# ---------------------------------------------------------------- glyphs


def glyphs():
    write(
        "glyph-chevron-down.svg",
        svg(8, 8, "", '<path d="M0.5 2.5L1.5 1.5L4 4L6.5 1.5L7.5 2.5L4 6Z" fill="#000"/>'),
    )
    write(
        "glyph-search.svg",
        svg(
            14,
            14,
            "",
            '<path d="M5.5 0.75A4.75 4.75 0 1 1 5.5 10.25A4.75 4.75 0 1 1 5.5 0.75Z'
            'M5.5 2.25A3.25 3.25 0 1 0 5.5 8.75A3.25 3.25 0 1 0 5.5 2.25Z" fill="#000" fill-rule="evenodd"/>'
            '<path d="M8.3 9.7L9.7 8.3L13.4 12Q13.7 12.7 13.2 13.2Q12.7 13.7 12 13.4Z" fill="#000"/>',
        ),
    )


msn7_status()
wlm85_status()

for s in ("msn7", "wlm85"):
    envelope(s)
    avatar(s)
    frames(s)
    banner(s)
    logo(s)
    groups(s)
    toolbar(s)
    toast(s)

glyphs()
print("ok")
