"""The iChat skin's pictures: round status gems, a speech-bubble buddy
picture, Aqua-like capsule buttons and gray toolbar glyphs. Original drawings.
"""

from lib import lin, rad, svg, write

# ---------------------------------------------------------------- palettes

GEM = {
    # highlight, body, shade, rim
    "green": ("#d9ffb0", "#55c41c", "#1f7d05", "#1a6404"),
    "yellow": ("#fff7b8", "#f7c80f", "#b98500", "#8f6600"),
    "red": ("#ffc0b4", "#ea3323", "#9c0d02", "#7a0a02"),
    "orange": ("#ffdcb0", "#ff8412", "#b84a00", "#8c3800"),
    "blue": ("#d6ebff", "#3d8bef", "#1049b0", "#0d3a8c"),
    "gray": ("#ffffff", "#c9ccd1", "#8d9198", "#787c83"),
}

GLYPH = "#4b4f57"

BUBBLE = "M{x0} {y0}h{w}a{r} {r} 0 0 1 {r} {r}v{h}a{r} {r} 0 0 1 -{r} {r}h-{tw}l-{tl} {td}v-{td}h-{rest}a{r} {r} 0 0 1 -{r} -{r}v-{h}a{r} {r} 0 0 1 {r} -{r}Z"


def bubble(x, y, w, h, r, inset=0, tl=None, td=None):
    """A speech bubble's outline: a rounded box with a tail under its left
    end, `inset` away from where the corner ends. (x, y) is the box's top
    left; the tail hangs `td` below it."""
    inner_w = w - 2 * r
    inner_h = h - 2 * r
    tl = r if tl is None else tl
    td = r if td is None else td
    tw = round(inner_w - tl - inset, 2)

    return BUBBLE.format(x0=x + r, y0=y, w=inner_w, r=r, h=inner_h, tw=tw, tl=tl, td=td, rest=inset)


# ---------------------------------------------------------------- gems


def gem_defs(color):
    light, body, shade, _ = GEM[color]

    return (
        rad(f"g-{color}", [(0, light), (0.45, body), (1, shade)], cx=0.5, cy=0.8, r=1.0)
        + "\n"
        + lin(f"s-{color}", [(0, "#ffffff", 0.95), (1, "#ffffff", 0.05)])
    )


def gem(cx, cy, r, color):
    """A round glass gem: lit from below, with a soft shine on top."""
    rim = GEM[color][3]

    return (
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#g-{color})" stroke="{rim}" stroke-width="{max(0.7, r * 0.14):.2f}"/>'
        f'<ellipse cx="{cx}" cy="{cy - r * 0.42:.2f}" rx="{r * 0.58:.2f}" ry="{r * 0.36:.2f}" fill="url(#s-{color})"/>'
    )


def bang(cx, cy, s):
    return (
        f'<rect x="{cx - 0.9 * s:.2f}" y="{cy - 3.4 * s:.2f}" width="{1.8 * s:.2f}" height="{4 * s:.2f}" rx="{0.8 * s:.2f}" fill="#ffffff"/>'
        f'<circle cx="{cx}" cy="{cy + 2.5 * s:.2f}" r="{1.05 * s:.2f}" fill="#ffffff"/>'
    )


def status(sid):
    for name, color in [("online", "green"), ("away", "yellow"), ("busy", "red")]:
        write(f"skins/{sid}/status-{name}.svg", svg(16, 16, gem_defs(color), gem(8, 8, 5.4, color)))

    write(
        f"skins/{sid}/status-blocked.svg",
        svg(16, 16, gem_defs("orange"), gem(8, 8, 6.6, "orange") + bang(8, 8, 1.0)),
    )

    # A new message is a small blue speech bubble.
    light, body, shade, rim = GEM["blue"]
    path = bubble(1.5, 2, 13, 9.5, 3.2, inset=0.5, tl=3, td=3)
    write(
        f"skins/{sid}/status-done.svg",
        svg(
            16,
            16,
            lin("b", [(0, light), (0.5, body), (1, shade)]) + "\n" + lin("bs", [(0, "#ffffff", 0.9), (1, "#ffffff", 0)]),
            f'<path d="{path}" fill="url(#b)" stroke="{rim}" stroke-width="0.8" stroke-linejoin="round"/>'
            '<rect x="3.2" y="3" width="9.6" height="3.4" rx="1.7" fill="url(#bs)"/>',
        ),
    )

    # Offline is an empty socket: a pale ring where the gem would sit.
    write(
        f"skins/{sid}/status-offline.svg",
        svg(
            16,
            16,
            lin("o", [(0, "#b9bdc4"), (1, "#eef0f3")]),
            '<circle cx="8" cy="8" r="5" fill="url(#o)" stroke="#9a9fa8" stroke-width="0.9"/>'
            '<circle cx="8" cy="8.4" r="2.6" fill="#ffffff" opacity="0.75"/>',
        ),
    )


# ---------------------------------------------------------------- pictures


def avatar(sid):
    """Your picture: a white speech bubble with a head and shoulders in it,
    on a sky-blue rounded tile."""
    defs = (
        lin("sky", [(0, "#a9d4ff"), (1, "#3f86dc")])
        + "\n"
        + lin("gloss", [(0, "#ffffff", 0.55), (1, "#ffffff", 0)])
        + "\n"
        + lin("paper", [(0, "#ffffff"), (1, "#dfeaf7")])
        + "\n"
        + lin("ink", [(0, "#5e9be6"), (1, "#2a63bd")])
    )
    path = bubble(18, 16, 60, 46, 14, inset=0.5, tl=12, td=14)
    body = (
        '<rect x="0" y="0" width="96" height="96" rx="14" fill="url(#sky)"/>'
        '<path d="M0 14a14 14 0 0 1 14 -14h68a14 14 0 0 1 14 14v26q-48 14 -96 0Z" fill="url(#gloss)"/>'
        f'<path d="{path}" fill="#1d4f9c" opacity="0.28" transform="translate(0 3)"/>'
        f'<path d="{path}" fill="url(#paper)" stroke="#2a63bd" stroke-width="1.5" stroke-linejoin="round"/>'
        '<circle cx="48" cy="32" r="8.5" fill="url(#ink)"/>'
        '<path d="M31 58q0 -14 17 -14t17 14q0 3 -3 3h-28q-3 0 -3 -3Z" fill="url(#ink)"/>'
    )

    write(f"skins/{sid}/avatar-default.svg", svg(96, 96, defs, body))


def frames(sid):
    """The frame around your picture: a thin bezel, with your status gem set
    in its lower right corner."""
    for state, color in [
        ("online", "green"),
        ("away", "yellow"),
        ("busy", "red"),
        ("blocked", "orange"),
        ("offline", "gray"),
    ]:
        defs = gem_defs(color) + "\n" + lin("bz", [(0, "#ffffff"), (1, "#c4c7cc")])
        body = (
            '<path fill-rule="evenodd" fill="url(#bz)" stroke="#7d8189" stroke-width="1" '
            'd="M20 3.5h72a16.5 16.5 0 0 1 16.500 16.500v72a16.5 16.5 0 0 1 -16.500 16.500h-72a16.5 16.5 0 0 1 -16.500 -16.500v-72a16.5 16.5 0 0 1 16.500 -16.500Z'
            'M22 8.500a13.5 13.5 0 0 0 -13.500 13.500v68a13.5 13.5 0 0 0 13.500 13.500h68a13.5 13.5 0 0 0 13.500 -13.500v-68a13.5 13.5 0 0 0 -13.500 -13.500Z"/>'
            '<circle cx="92" cy="92" r="17" fill="#ffffff"/>'
            + gem(92, 92, 13.5, color)
            + (bang(92, 92, 2.1) if state == "blocked" else "")
        )

        write(f"skins/{sid}/avatar-frame-{state}.svg", svg(112, 112, defs, body))


def logo(sid):
    """Two speech bubbles: a gray one behind, a blue one in front."""
    light, body, shade, rim = GEM["blue"]
    back = bubble(8, 1.5, 11, 8, 3, inset=0.5, tl=2.5, td=2.5)
    front = bubble(1, 5.5, 14, 9.5, 3.4, inset=0.5, tl=3, td=3.2)
    defs = (
        lin("lb", [(0, light), (0.5, body), (1, shade)])
        + "\n"
        + lin("lg", [(0, "#ffffff"), (1, "#b4b8bf")])
        + "\n"
        + lin("ls", [(0, "#ffffff", 0.9), (1, "#ffffff", 0)])
    )
    out = (
        f'<path d="{back}" fill="url(#lg)" stroke="#787c83" stroke-width="0.8" stroke-linejoin="round" transform="translate(20 0) scale(-1 1) translate(-7 0)"/>'
        f'<path d="{front}" fill="url(#lb)" stroke="{rim}" stroke-width="0.8" stroke-linejoin="round"/>'
        '<rect x="2.8" y="6.6" width="10.4" height="3.4" rx="1.7" fill="url(#ls)"/>'
    )

    write(f"skins/{sid}/logo.svg", svg(20, 20, defs, out))


def groups(sid):
    """Disclosure triangles."""
    write(f"skins/{sid}/group-open.svg", svg(12, 12, "", '<path d="M2 3.5h8l-4 6Z" fill="#6f747d"/>'))
    write(f"skins/{sid}/group-closed.svg", svg(12, 12, "", '<path d="M3.5 2v8l6 -4Z" fill="#6f747d"/>'))


# ---------------------------------------------------------------- buttons


def capsule(sid, name, segments, seg_w=26, h=22):
    """An Aqua-like capsule button: glass gray, split into equal segments."""
    w = segments * seg_w
    r = h / 2
    defs = (
        lin("cb", [(0, "#ffffff"), (0.48, "#f1f1f1"), (0.5, "#e0e0e0"), (1, "#f4f4f4")])
        + "\n"
        + lin("cs", [(0, "#ffffff", 0.9), (1, "#ffffff", 0.2)])
    )
    body = (
        f'<rect x="0.5" y="0.5" width="{w - 1}" height="{h - 1}" rx="{r - 0.5}" fill="url(#cb)" stroke="#83878e" stroke-width="1"/>'
        f'<rect x="{r * 0.6:.1f}" y="1.8" width="{w - r * 1.2:.1f}" height="{h * 0.36:.1f}" rx="{h * 0.18:.1f}" fill="url(#cs)"/>'
    )

    for i in range(1, segments):
        x = i * seg_w
        body += f'<rect x="{x - 0.5}" y="1" width="1" height="{h - 2}" fill="#9da1a8"/>'

    write(f"skins/{sid}/{name}.svg", svg(w, h, defs, body))


def glyph(d, extra=""):
    """A toolbar glyph: dark gray with a white line under it, as if engraved."""
    stroke = 'fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'

    return (
        f'<g transform="translate(0 1)" stroke="#ffffff" opacity="0.8" {stroke}>{d}</g>'
        f'<g stroke="{GLYPH}" {stroke}>{d}</g>{extra}'
    )


def toolbar(sid):
    chat = bubble(4, 5, 13, 9, 3, inset=0.5, tl=3, td=3.2)

    write(
        f"skins/{sid}/tb-invite.svg",
        svg(24, 24, "", glyph(f'<path d="{chat}"/><path d="M19 3.500v6M16 6.500h6"/>')),
    )
    write(
        f"skins/{sid}/tb-split-down.svg",
        svg(24, 24, "", glyph('<rect x="4.5" y="5" width="15" height="14" rx="2.5"/><path d="M4.500 12h15"/>')),
    )
    write(
        f"skins/{sid}/tb-zoom.svg",
        svg(24, 24, "", glyph('<path d="M13.500 5h5.500v5.500M19 5l-5.500 5.500M10.500 19h-5.500v-5.500M5 19l5.500 -5.500"/>')),
    )
    write(
        f"skins/{sid}/tb-nudge.svg",
        svg(
            24,
            24,
            "",
            glyph(f'<path d="{bubble(6.5, 6, 11, 8, 2.8, inset=0.5, tl=2.6, td=3)}"/><path d="M3 7.500v5M21 7.500v5"/>'),
        ),
    )
    write(f"skins/{sid}/tb-close.svg", svg(24, 24, "", glyph('<path d="M7.500 7.500l9 9M16.500 7.500l-9 9"/>')))
    write(f"skins/{sid}/tb-chat.svg", svg(24, 24, "", glyph(f'<path d="{bubble(5, 5.5, 14, 9.5, 3.2, inset=0.5, tl=3, td=3.4)}"/>')))
    write(f"skins/{sid}/tb-add.svg", svg(24, 24, "", glyph('<path d="M12 6.500v11M6.500 12h11"/>')))

    capsule(sid, "pill-5", 5)
    capsule(sid, "pill-2", 2)


# ---------------------------------------------------------------- preview


def preview(sid):
    """The 320x200 schematic Settings > Look shows."""
    defs = "\n".join(
        [
            lin("pt", [(0, "#e9e9e9"), (1, "#b9b9b9")]),
            lin("ph", [(0, "#f4f4f4"), (1, "#d9d9d9")]),
            lin("psel", [(0, "#6ea3ea"), (1, "#2f69cf")]),
            lin("psky", [(0, "#a9d4ff"), (1, "#3f86dc")]),
            gem_defs("green"),
            gem_defs("yellow"),
            gem_defs("red"),
            gem_defs("orange"),
        ]
    )

    def row(y, color, name_w, msg_w, selected=False):
        ink, sub = ("#ffffff", "#dbe7fb") if selected else ("#2b2b2b", "#9a9a9a")
        back = f'<rect x="0" y="{y}" width="100" height="18" fill="url(#psel)"/>' if selected else ""

        return (
            back
            + gem(9, y + 9, 3, color)
            + f'<rect x="16" y="{y + 4}" width="{name_w}" height="4" fill="{ink}"/>'
            + f'<rect x="16" y="{y + 11}" width="{msg_w}" height="3" fill="{sub}"/>'
            + f'<rect x="82" y="{y + 3}" width="12" height="12" rx="2.5" fill="url(#psky)" stroke="#7d8189" stroke-width="0.6"/>'
        )

    body = (
        '<rect width="320" height="200" fill="#e4e4e4"/>'
        # unified title bar and toolbar
        '<rect width="320" height="24" fill="url(#pt)"/>'
        '<rect y="24" width="320" height="1" fill="#8a8a8a"/>'
        '<circle cx="8" cy="6.500" r="2.600" fill="#ff5f57"/><circle cx="16" cy="6.500" r="2.600" fill="#febc2e"/>'
        '<circle cx="24" cy="6.500" r="2.600" fill="#28c840"/>'
        '<rect x="138" y="4" width="44" height="5" rx="1" fill="#4a4a4a"/>'
        '<rect x="6" y="16" width="12" height="3" fill="#4a4a4a"/><rect x="24" y="16" width="20" height="3" fill="#4a4a4a"/>'
        '<rect x="50" y="16" width="16" height="3" fill="#4a4a4a"/><rect x="72" y="16" width="14" height="3" fill="#4a4a4a"/>'
        # buddy list
        '<rect y="25" width="100" height="175" fill="#ffffff"/>'
        '<rect y="25" width="100" height="26" fill="url(#ph)"/><rect y="51" width="100" height="1" fill="#a8a8a8"/>'
        + gem(9, 34, 3, "green")
        + '<rect x="16" y="31" width="36" height="5" fill="#1a1a1a"/><rect x="16" y="41" width="50" height="3" fill="#8a8a8a"/>'
        '<rect x="76" y="29" width="18" height="18" rx="3.500" fill="url(#psky)" stroke="#7d8189" stroke-width="0.8"/>'
        '<path d="M4 58h5l-2.500 4Z" fill="#6f747d"/><rect x="13" y="58" width="30" height="4" fill="#5d626b"/>'
        + row(66, "red", 30, 52)
        + row(84, "orange", 24, 44, selected=True)
        + row(102, "green", 34, 30)
        + row(120, "yellow", 26, 40)
        + '<rect y="184" width="100" height="16" fill="url(#ph)"/><rect y="184" width="100" height="1" fill="#a8a8a8"/>'
        '<rect x="5" y="187.500" width="26" height="10" rx="5" fill="#fafafa" stroke="#83878e" stroke-width="0.7"/>'
        '<rect x="100" y="25" width="1" height="175" fill="#8a8a8a"/>'
        # conversation
        '<rect x="101" y="25" width="219" height="13" fill="#cfcfcf"/>'
        '<rect x="105" y="27" width="52" height="11" fill="#ffffff" stroke="#9a9a9a" stroke-width="0.6"/>'
        '<rect x="110" y="31" width="30" height="3" fill="#2b2b2b"/>'
        '<rect x="159" y="28" width="46" height="10" fill="#dcdcdc" stroke="#a8a8a8" stroke-width="0.6"/>'
        '<rect x="105" y="42" width="211" height="140" fill="#ffffff" stroke="#9a9a9a" stroke-width="0.8"/>'
        '<rect x="105.500" y="42.500" width="210" height="17" fill="url(#ph)"/>'
        '<rect x="109" y="45" width="12" height="12" rx="2.500" fill="url(#psky)" stroke="#7d8189" stroke-width="0.6"/>'
        '<rect x="125" y="49" width="34" height="4" fill="#1a1a1a"/>'
        + gem(165, 51, 2.6, "red")
        + '<rect x="172" y="49.500" width="40" height="3" fill="#8a8a8a"/>'
        '<rect x="256" y="46" width="56" height="10" rx="5" fill="#fafafa" stroke="#83878e" stroke-width="0.7"/>'
        '<path d="M267.500 46.500v9M278.500 46.500v9M289.500 46.500v9M300.500 46.500v9" stroke="#9da1a8" stroke-width="0.7"/>'
        '<rect x="111" y="68" width="90" height="3" fill="#2b2b2b"/><rect x="111" y="76" width="140" height="3" fill="#2b2b2b"/>'
        '<rect x="111" y="84" width="60" height="3" fill="#1a7f1a"/><rect x="111" y="92" width="120" height="3" fill="#2b2b2b"/>'
        '<rect x="111" y="100" width="8" height="3" fill="#3875d7"/><rect x="122" y="99" width="3" height="5" fill="#2b2b2b"/>'
        '<rect x="101" y="187" width="219" height="13" fill="#dcdcdc"/><rect x="101" y="187" width="219" height="1" fill="#a8a8a8"/>'
        '<rect x="106" y="192" width="80" height="3" fill="#5d626b"/>'
    )

    write(f"skins/{sid}/preview.svg", svg(320, 200, defs, body))


def build(skin_id):
    status(skin_id)
    avatar(skin_id)
    frames(skin_id)
    logo(skin_id)
    groups(skin_id)
    toolbar(skin_id)
    preview(skin_id)
