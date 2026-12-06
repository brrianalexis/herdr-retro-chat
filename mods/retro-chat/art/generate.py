#!/usr/bin/env python3
"""Generate the retro-chat mod art (original drawings, static SVG 1.1).

Usage: python3 art/generate.py [output-root]
The default output root is the mod folder itself.

Draws the shared glyphs, then runs every skins/<id>/art.py: each exposes
build(skin_id) and writes into skins/<id>/. Helpers live in art/lib.py and
family drawings (art/messenger.py, ...) next to it; skins import them by name.
"""

import importlib.util
import os
import sys

ART = os.path.dirname(os.path.abspath(__file__))
MODDIR = os.path.dirname(ART)

# ---------------------------------------------------------------- glyphs


def glyphs(lib):
    svg, write = lib.svg, lib.write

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


def skins():
    folder = os.path.join(MODDIR, "skins")

    for sid in sorted(os.listdir(folder)):
        path = os.path.join(folder, sid, "art.py")

        if os.path.isfile(path):
            yield sid, path


def main():
    # Skins' art.py import lib and the family modules by name, from art/.
    sys.path.insert(0, ART)

    import lib

    lib.ROOT = sys.argv[1] if len(sys.argv) > 1 else MODDIR
    glyphs(lib)

    for sid, path in skins():
        spec = importlib.util.spec_from_file_location(f"skin_art_{sid}", path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        module.build(sid)
        print(f"drew skins/{sid}")


if __name__ == "__main__":
    main()
