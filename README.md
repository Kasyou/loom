# Loom

**A weaving draft bench.**

Edit the threading, tie-up and treadling of an eight-shaft loom and watch the cloth change, thread by thread. Six classic drafts, four yarn colourways, a PNG export at 1920 × 1920.

[**Open Loom →**](https://kasyou.github.io/loom/) &nbsp;·&nbsp; [Report an issue](https://github.com/Kasyou/loom/issues)

![Loom, an indigo-and-flax twill swatch beside threading, tie-up and treadling grids](preview.png)

## The idea

A handweaving draft is three small decisions that add up to cloth:

- **Threading** — which of the eight shafts each of the 24 warp ends passes through.
- **Tie-up** — which shafts each of the eight treadles lifts.
- **Treadling** — which treadle is pressed for each of the 24 weft picks.

For any crossing, the cloth is warp if the pick's treadle lifts the end's shaft, and weft otherwise. That is the whole drawdown; everything else is how it is coloured and how it catches the light.

Loom puts the draft next to the cloth. Click a cell and the swatch is re-woven immediately.

## The patterns

| Pattern | Note | What it is |
| --- | --- | --- |
| **Plain** | 1/1 · 2 shafts | Two shafts, two treadles, over one and under one. Two yarns turn it into a tiny gingham check. |
| **Basket** | 2/2 mat · 2 shafts | Ends and picks in pairs: hopsack windows, two threads floating over two. |
| **Twill** | 2/2 twill · 4 shafts | The classic diagonal. Each treadle lifts two neighbouring shafts and the float steps one end across per pick. |
| **Houndstooth** | colour-and-weave twill | A 2/2 twill with four dark and four light ends and picks; the broken diagonals read as dog-tooth checks. |
| **Satin** | 5-end satin · 5 shafts | One end in five, stepped so the floats never touch, letting light run along the warp faces. |
| **Diamond** | pointed twill · 8 shafts | A pointed draw up to shaft eight and back down, repeated across warp and weft, draws nested diamonds. |

Presets are in the URL hash, so `#houndstooth` or `#diamond` opens straight onto a draft.

## The colourways

Each colourway is two yarns, **A** and **B**:

- **Indigo & flax** — deep blue warp, unbleached linen weft.
- **Madder & oat** — root-red and warm cream.
- **Pine & chalk** — deep green and a clean neutral.
- **Ink & ivory** — near-black and soft ivory.

Most drafts use A for every warp end and B for every weft pick. Houndstooth borrows both yarns in both directions — four dark then four light — which is where its checks come from. Switching colourway never changes the draft.

## How to use it

- **Patterns** loads a complete draft and its intended colourway. Editing any cell turns the draft into a custom mix.
- **Threading** (top): columns are warp ends 1–24, rows are shafts 1–8. Click a cell to put that end on that shaft; only one shaft per end.
- **Tie-up** (lower left): rows are treadles 1–8, columns are shafts 1–8. Click to toggle whether that treadle lifts that shaft.
- **Treadling** (lower right): rows are picks 1–24, columns are treadles 1–8. Click a cell to choose which treadle weaves that pick.
- **Arrow keys** move between cells inside a grid, and Enter or Space activates the focused cell.
- **Colourway** switches the two yarn colours.
- **Export cloth** renders the swatch at 1920 × 1920 and downloads it as `loom-cloth.png`.

## Under the hood

- State is three arrays — `threading[24]`, `treadling[24]` and a `tieup[8][8]` matrix — plus two 24-long yarn sequences for warp and weft. The drawdown is recomputed from them on every change.
- All 448 draft cells are real buttons with a roving tabindex — one tab stop per grid — plus arrow-key navigation and `aria-pressed` state.
- **Cloth rendering** (Canvas 2D, 960 × 960 on screen, 1920 × 1920 on export) builds the fabric in layers:
  1. a dark ground in a deep shade of the two yarns;
  2. a continuous weft underlayer, seen between the threads;
  3. warp floats — each contiguous warp-up run is one rounded yarn with a cylindrical cross-gradient, drop shadow, sliced diagonal ply marks and a highlight ridge;
  4. weft floats drawn over the warp ends in the same style, so every float appears to tuck beneath its neighbour;
  5. a raking light gradient and darkened edges for depth.
- Each individual end and pick varies slightly in lightness from a deterministic hash, the way real yarn does, and the twist marks are clipped to each float.
- In the houndstooth draft, the warp and weft sequences are `[A,A,A,A,B,B,B,B]` repeated, which with the 2/2 twill tie-up produces the classic eight-thread dog-tooth repeat.
- No dependencies, no fonts to download, no image assets, no network calls.

## Run it locally

```bash
python -m http.server 4179
```

Open <http://localhost:4179>. Opening `index.html` directly also works.

## Project layout

```
loom/
├── index.html      # header, cloth stage, patterns, draft board, colourways
├── styles.css      # linen paper, indigo ink, woven-draft grids
├── app.js          # presets, draft state, cloth renderer, PNG export
├── favicon.svg
├── preview.png
└── LICENSE
```

## License

MIT — see [LICENSE](LICENSE). Weave something.
