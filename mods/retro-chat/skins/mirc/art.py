"""mIRC's pictures: pixel drawings in the plain gray 3D style of the 90s.

No status buddies here: states are colored swatches with a nick prefix on
them, the logo is a tiny text window and the pane buttons are gray caption
buttons. Everything is rectangles on a pixel grid.
"""

from lib import svg, write

FACE = "#c0c0c0"
LIGHT = "#ffffff"
SHADE = "#808080"
DARK = "#000000"
NAVY = "#000080"

# The sixteen text colors, in the order of the terminal theme's palette.
PALETTE = [
    "#000000", "#84100c", "#0a8f1a", "#c26a00", "#0c0c86", "#961298", "#0b8c90", "#b4b4b4",
    "#7a7a7a", "#ee1c14", "#16b824", "#c9a400", "#1818ee", "#e61ad8", "#12aec4", "#ffffff",
]

GLYPHS = {
    "@": [
        ".#####.",
        "#.....#",
        "#..##.#",
        "#.#.#.#",
        "#..###.",
        "#......",
        ".#####.",
    ],
    "+": [
        ".......",
        "...#...",
        "...#...",
        ".#####.",
        "...#...",
        "...#...",
        ".......",
    ],
    "*": [
        ".......",
        ".#.#.#.",
        "..###..",
        ".#####.",
        "..###..",
        ".#.#.#.",
        ".......",
    ],
    "z": [
        ".......",
        ".#####.",
        "....#..",
        "...#...",
        "..#....",
        ".#####.",
        ".......",
    ],
    "x": [
        ".......",
        ".#...#.",
        "..#.#..",
        "...#...",
        "..#.#..",
        ".#...#.",
        ".......",
    ],
    "#": [
        "..#..#.",
        "..#..#.",
        "#######",
        "..#..#.",
        "#######",
        "..#..#.",
        "..#..#.",
    ],
}


def rect(x, y, w, h, fill):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>'


def pixels(rows, x, y, unit, fill):
    """A bitmap given as rows of "#" and ".", one rect per run of pixels."""
    out = []

    for j, row in enumerate(rows):
        i = 0

        while i < len(row):
            if row[i] != "#":
                i += 1
                continue

            start = i

            while i < len(row) and row[i] == "#":
                i += 1

            out.append(rect(x + start * unit, y + j * unit, (i - start) * unit, unit, fill))

    return "".join(out)


def bevel(x, y, w, h, top_left, bottom_right, t=1):
    """The lit and shaded edges of a 3D box, t pixels thick."""
    return (
        rect(x, y, w, t, top_left)
        + rect(x, y, t, h, top_left)
        + rect(x, y + h - t, w, t, bottom_right)
        + rect(x + w - t, y, t, h, bottom_right)
    )


# ---------------------------------------------------------------- status


def swatch(color, glyph=None, ink="#ffffff"):
    body = rect(1, 1, 14, 14, DARK) + rect(2, 2, 12, 12, color)
    body += rect(2, 2, 12, 1, LIGHT).replace("/>", ' opacity="0.45"/>')
    body += rect(2, 2, 1, 12, LIGHT).replace("/>", ' opacity="0.45"/>')
    body += rect(2, 13, 12, 1, DARK).replace("/>", ' opacity="0.3"/>')
    body += rect(13, 2, 1, 12, DARK).replace("/>", ' opacity="0.3"/>')

    if glyph:
        body += pixels(GLYPHS[glyph], 4.5, 4.5, 1, ink)

    return svg(16, 16, "", body)


def statuses(folder):
    write(f"{folder}/status-online.svg", swatch(PALETTE[2]))
    write(f"{folder}/status-busy.svg", swatch(PALETTE[4], "+"))
    write(f"{folder}/status-blocked.svg", swatch(PALETTE[9], "@"))
    write(f"{folder}/status-done.svg", swatch(PALETTE[11], "*", DARK))
    write(f"{folder}/status-away.svg", swatch(PALETTE[8], "z"))
    write(f"{folder}/status-offline.svg", swatch(LIGHT, "x", SHADE))


# ---------------------------------------------------------------- logo and picture


def logo(folder):
    """A tiny text window: a navy title and three colored lines."""
    body = rect(1, 2, 18, 16, DARK) + rect(2, 3, 16, 14, LIGHT)
    body += rect(2, 3, 16, 4, NAVY) + rect(14, 4, 3, 2, FACE)
    body += rect(4, 9, 9, 2, PALETTE[9]) + rect(4, 12, 12, 2, PALETTE[2]) + rect(4, 15, 6, 1, PALETTE[4])

    write(f"{folder}/logo.svg", svg(20, 20, "", body))


def avatar(folder):
    """A gray tile with a channel sign on paper and the color picker under it."""
    body = rect(0, 0, 96, 96, FACE) + bevel(0, 0, 96, 96, LIGHT, DARK, 2) + bevel(2, 2, 92, 92, FACE, SHADE, 2)
    body += rect(10, 10, 76, 54, LIGHT) + bevel(10, 10, 76, 54, SHADE, LIGHT, 2)
    body += pixels(GLYPHS["#"], 27, 16, 6, NAVY)

    for i, color in enumerate(PALETTE):
        x = 12.5 + (i % 8) * 9
        y = 68 + (i // 8) * 9

        body += rect(x, y, 8, 8, DARK) + rect(x + 1, y + 1, 6, 6, color)

    write(f"{folder}/avatar-default.svg", svg(96, 96, "", body))


# ---------------------------------------------------------------- groups


def expander(folded):
    body = rect(1, 1, 9, 9, SHADE) + rect(2, 2, 7, 7, LIGHT) + rect(3, 5, 5, 1, DARK)

    if folded:
        body += rect(5, 3, 1, 5, DARK)

    return svg(12, 12, "", body)


def groups(folder):
    write(f"{folder}/group-open.svg", expander(False))
    write(f"{folder}/group-closed.svg", expander(True))


# ---------------------------------------------------------------- pane buttons

TOOLS = {
    # Two windows side by side: one more joins the conversation.
    "invite": [
        "..........",
        "####.####.",
        "####.####.",
        "#..#.#..#.",
        "#..#.#..#.",
        "#..#.#..#.",
        "#..#.#..#.",
        "####.####.",
        "..........",
    ],
    "split-down": [
        "#########.",
        "#########.",
        "#.......#.",
        "#########.",
        "..........",
        "#########.",
        "#########.",
        "#.......#.",
        "#########.",
    ],
    "zoom": [
        "#########.",
        "#########.",
        "#.......#.",
        "#.......#.",
        "#.......#.",
        "#.......#.",
        "#.......#.",
        "#.......#.",
        "#########.",
    ],
    # A ping: the nudge of IRC.
    "nudge": [
        "....##....",
        "....##....",
        "....##....",
        "....##....",
        "....##....",
        "....##....",
        "..........",
        "....##....",
        "....##....",
    ],
    "close": [
        "..........",
        ".##....##.",
        "..##..##..",
        "...####...",
        "....##....",
        "...####...",
        "..##..##..",
        ".##....##.",
        "..........",
    ],
}


def tool(rows):
    """A gray caption button on an 18 pixel grid, so it's crisp drawn at 18."""
    body = rect(0, 0, 18, 18, FACE)
    body += bevel(0, 0, 18, 18, LIGHT, DARK) + bevel(1, 1, 16, 16, FACE, SHADE)
    body += pixels(rows, 4, 4, 1, DARK)

    return svg(24, 24, "", f'<g transform="scale({24 / 18:.6f})">{body}</g>')


def tools(folder):
    for name, rows in TOOLS.items():
        write(f"{folder}/tb-{name}.svg", tool(rows))


# ---------------------------------------------------------------- preview


def lines(x, y, widths, fill, gap=7):
    return "".join(rect(x, y + i * gap, w, 3, fill) for i, w in enumerate(widths))


def preview(folder):
    """The window as a schematic, 320x200: for Settings > Look."""
    b = rect(0, 0, 320, 200, FACE)

    # Title bar and menu bar.
    b += rect(0, 0, 320, 12, NAVY)
    b += "".join(f'<circle cx="{7 + i * 7}" cy="6" r="2.5" fill="{c}"/>' for i, c in enumerate(("#ff5f57", "#febc2e", "#28c840")))
    b += rect(30, 4, 60, 4, LIGHT)
    b += "".join(rect(4 + i * 22, 16, 15, 3, DARK) for i in range(5))
    b += rect(0, 22, 320, 1, SHADE)

    # Switchbar: one button pressed in.
    b += rect(4, 26, 62, 11, "#dcdcdc") + bevel(4, 26, 62, 11, SHADE, LIGHT) + rect(9, 30, 40, 3, DARK)
    b += rect(69, 26, 62, 11, FACE) + bevel(69, 26, 62, 11, LIGHT, SHADE) + rect(74, 30, 34, 3, PALETTE[9])
    b += rect(134, 26, 62, 11, FACE) + bevel(134, 26, 62, 11, LIGHT, SHADE) + rect(139, 30, 44, 3, DARK)

    # The workspace and two windows.
    b += rect(0, 40, 238, 150, SHADE)
    b += rect(3, 43, 232, 86, FACE) + rect(5, 45, 228, 9, NAVY) + rect(8, 48, 70, 3, LIGHT)
    b += "".join(rect(203 + i * 8, 46, 7, 7, FACE) for i in range(4))
    b += rect(5, 54, 228, 73, LIGHT)
    b += lines(9, 59, (120, 150, 60), DARK)
    b += lines(9, 80, (90,), PALETTE[2]) + lines(9, 87, (170, 130), DARK)
    b += lines(9, 101, (110,), PALETTE[4]) + lines(9, 108, (150,), PALETTE[9]) + lines(9, 115, (40,), DARK)

    b += rect(3, 132, 232, 56, FACE) + rect(5, 134, 228, 9, SHADE) + rect(8, 137, 54, 3, FACE)
    b += "".join(rect(203 + i * 8, 135, 7, 7, FACE) for i in range(4))
    b += rect(5, 143, 228, 43, LIGHT)
    b += lines(9, 148, (140, 100), DARK) + lines(9, 162, (80,), PALETTE[5]) + lines(9, 169, (160,), DARK)

    # The nick list, on the right.
    b += rect(241, 40, 79, 150, LIGHT)
    b += rect(241, 40, 79, 10, FACE) + bevel(241, 40, 79, 10, LIGHT, SHADE) + rect(245, 44, 30, 3, DARK)
    b += rect(245, 55, 5, 5, LIGHT) + bevel(245, 55, 5, 5, SHADE, SHADE) + rect(253, 56, 40, 3, DARK)
    b += rect(252, 64, 66, 7, "#ffd0cc") + rect(254, 66, 4, 3, PALETTE[9]) + rect(260, 66, 34, 3, PALETTE[9])
    b += rect(254, 74, 4, 3, DARK) + rect(260, 74, 28, 3, DARK)
    b += rect(260, 82, 40, 3, DARK)
    b += rect(252, 88, 66, 7, NAVY) + rect(260, 90, 30, 3, LIGHT)
    b += rect(245, 101, 5, 5, LIGHT) + bevel(245, 101, 5, 5, SHADE, SHADE) + rect(253, 102, 30, 3, DARK)
    b += rect(254, 112, 4, 3, DARK) + rect(260, 112, 36, 3, DARK)
    b += rect(260, 120, 24, 3, SHADE)

    # Status bar.
    b += rect(0, 190, 320, 1, SHADE) + rect(0, 191, 320, 1, LIGHT)
    b += rect(5, 194, 90, 3, DARK) + rect(290, 194, 24, 3, DARK)

    write(f"{folder}/preview.svg", svg(320, 200, "", b))


def build(skin_id):
    folder = f"skins/{skin_id}"

    statuses(folder)
    logo(folder)
    avatar(folder)
    groups(folder)
    tools(folder)
    preview(folder)
