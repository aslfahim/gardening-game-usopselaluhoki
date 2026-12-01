# Wildwood Allotment

[![make.fun](https://make.fun/badge.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A community gardening game built for the [make.fun "Make the best gardening game" bounty](https://make.fun/c/best-gardening-game-20261201-2200).

## The game

You tend a shared allotment at Wildwood: 32 beds, six crops on different
schedules, and a living garden that keeps growing while you sleep.

- **Plant** six crops — Carrot, Lettuce, Tomato, Sunflower, Pumpkin and
  Wildberry — each with its own price, payoff and ripening time.
- **Water** with the watering can (refill at the pond). Soil moisture carries
  between days, so tonight's watering is tomorrow's growth.
- **Fight weeds and aphids** with the trowel before they choke a bed.
- **Keep bees**: sunflowers grow the hive, and bees hurry a random crop
  every night.
- **Watch the weather fronts**: rain waters every bed free, storms can wilt
  a crop, and each season rewards different crops.
- **Sell** your harvest at the market stall, track the season calendar, and
  end each day with a full totals summary.

Keyboard + mouse, offline, no network requests. All art is drawn on canvas
and all sounds are synthesized with WebAudio — no external files.

## Play

Serve `game/` with any static server and open `game/index.html`, or:

```sh
python3 -m http.server 8080 --directory game
```

Keys: `1–6` pick a seed, `C` watering can, `T` trowel, `H` harvest hand,
`F` refill at the pond, `N` end day, `M` sell harvest, `P` pause, `U` mute.

## Hand-in

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` via `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
