# Warung Kopi Hantu — The Ghost's Coffee Stall

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/renprayoga/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/renprayoga/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete point-and-click adventure game, played offline in a desktop
browser from static files. Built for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The story

Your night bus broke down in the middle of nowhere. One roadside coffee
stall is still open — and its keeper, Nek Sari, has been waiting forty
years for someone who remembers how her coffee should taste. Light the
lamp, grind the beans, brew the kopi tubruk, and serve it before dawn.

## How to play

- **Click** a place or object: Raka walks there, then uses it.
- **Click** an inventory item to select it, then click where it belongs
  (matches → hanging lamp, beans → grinder, cup → kettle, coffee → Nek Sari).
- **Tab** cycles hotspots, **Enter** uses the focused one, **1–6** select
  inventory items, **M** mutes, **Esc** closes dialogue.
- The ghost remembers what you did — her lines change as the night goes on.

## The puzzle

1. Take the matchbox from the counter and light the hanging lamp.
2. Take the robusta beans and palm sugar from the shelf the light reveals.
3. Grind the beans in the iron grinder.
4. Take a cup, then brew at the kettle: grounds + sugar + hot water.
5. Serve the kopi tubruk to Nek Sari, take the old bus ticket, and catch
   the last bus at dawn.

Extras: an old radio that plays a kroncong tune, Mochi the sleeping cat,
fireflies, kettle steam, and a dawn ending with your time and move count.

## Run it

```sh
node serve.ts        # serves game/ at http://127.0.0.1:8080
```

No build step, no network requests, no libraries — every picture and
sound is drawn or synthesised by the game's own code (`game/src/`).

## Layout

- `game/index.html` — the page; `game/src/` — one module per job
  (`config`, `world`, `render`, `input`, `dialogue`, `audio`, `shots`, `main`)
- `screenshots/` — four real renders of the game's own code
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
