# cube-probe-search

Deterministic search for short 3×3×3 cube solutions. The program processes ten facelet strings and writes a turn sequence for each one.

Open-source competition entry for the make.fun Rubik's Cube solver challenge. It uses Shuang Chen's GPL-licensed min2phase implementation. This project adds deterministic searches from one- and two-turn prefixes, inverse sticker permutations, cancellation across the search boundary and a fixed probe budget. See NOTICE and LICENSE for attribution.

Run with Node 22.18 or newer. The default input folders are `/input/i001` through `/input/i010`, each holding `cube.txt` in URFDLB facelet order. The output for each instance is `/output/<id>/solution.txt`. For a local batch, run `node main.ts ./input ./output`. No runtime packages are required.
