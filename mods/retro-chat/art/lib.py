"""Drawing primitives shared by every skin's art.py (static SVG 1.1).

generate.py sets ROOT, the folder paths given to write() are relative to.
"""

import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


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
