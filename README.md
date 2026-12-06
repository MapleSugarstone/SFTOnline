# Super Fighter Tournament online

A TypeScript browser port of Super Fighter Tournament v1.1.5 BETA, a block-based fighting game, with rollback netcode for online play. The original's scripts are transpiled to TypeScript, and parity tests run the original project beside the port and compare every variable, list, sprite, thread and sound event on every frame.

## Play

You need `node` 22 or later. On Windows, `play.cmd` installs what is missing and opens the game. Otherwise run these two commands and open the address the second one prints.

```bash
npm install
```

```bash
npm run dev
```

Choose **Play offline**, then click through the game's menus. The game's controls menu can rebind every key.

- Player 1: A and D move, W jumps, S attacks and drops through platforms, E uses the combo attack and Q shields.
- Player 2: 4 and 6 move, 8 jumps, 5 attacks, 7 uses the combo attack and 9 shields.
- Space: back to the menu after a match.
- P or Escape: pause a fight. K while paused: back to the title.

In the lobby you can set your own keys under **Controls**. On one computer they play Player 1.

Controllers work in the standard layout. The left stick or the D-pad moves, and up jumps. A attacks, B uses the combo attack, X and Y jump, and the shoulder buttons and triggers shield. On one computer the first controller you use plays Player 1 and the next one plays Player 2. On touch screens a joystick and four buttons appear once a game starts.

The game's settings (stock count, particles, the moving map and the key bindings) stay in the browser between visits. After a versus match the page offers to save a replay. **Replays** on the start screen lists saved replays, plays them, and downloads them as `.sftr` files or as video.

## Online play

Online games are peer to peer. Every player runs the whole game from the title screen, and inputs travel directly between browsers over WebRTC data channels. A small room server in `server/` hands out room codes and passes the connection setup between players. It relays inputs only for a pair of players whose direct connection fails.

Before a player's first online game, the page says that playing online shares IP addresses with the other players in the room, because the connections are direct.

1. One player chooses **Host an online game** and shares the six-character room code.
2. The other enters the code and chooses **Join**.
3. The host picks the input delay and starts the game.

The host's mouse drives the menus. Each player's keys from **Controls** play their own fighter, so both players can use the same keys. One frame of input delay (33 ms) suits most connections. Two frames give fewer visible corrections on links slower than about 100 ms.

To try online play on one computer, run `play online`, or run these in two terminals and open two tabs:

```bash
npm --prefix server install
```

```bash
npm run worker:dev
```

```bash
npm run dev
```

The room server listens on port 8788, and the page forwards `/api` to it.

## Publishing

1. Log in with `npx wrangler login` in `server/`, then deploy the room server with `npm run worker:deploy`. It is named `sft-rooms` and accepts pages from `https://maplesugarstone.github.io`.
2. Check that `https://sft-rooms.maplesugarstone.workers.dev/api/health` answers.
3. In the repository's settings on GitHub, set Pages to deploy from GitHub Actions, then push. `.github/workflows/pages.yml` builds the site with the room server's address.

Deploy the room server again whenever `src/net/protocol.ts` or `server/` changes.

## Commands

| Command | What it does |
|---|---|
| `npm run extract` | Unpacks `game.sb3` into `sb3/` and writes `src/game/runtime.json`. |
| `npm run decompile` | Prints every script as pseudocode into `out/dec/`. |
| `npm run ref:dump` | Records costume data, vector images, touching masks and costume colors from the original. |
| `npm run transpile` | Writes `src/game/generated/` and `src/game/assets-data.json`. |
| `npm run assets` | Writes `public/assets/`. |
| `npm run typecheck` | Checks the types. |
| `npm run ref:server` | Keeps the original loaded so parity runs skip its load. It listens on port 8795. |
| `npm run test:parity` | Runs every scenario in `tests/scenarios` against the original. |
| `npx tsx tools/parity.ts <scenario>` | Compares the port with the original frame by frame and stops at the first difference. |
| `npx tsx tools/parity-steps.ts <scenario> <frame> [--all]` | Finds the first thread step within a frame that leaves the two sides different. `--all` lists every step. |
| `npm run test:rollback` | Restores random earlier snapshots and checks that the re-simulated frames match a straight run. |
| `npm run test:net` | Plays two simulated peers with latency, jitter and packet loss and checks they agree. Add `-- --replay` to record and play back each peer's replays. |
| `npx tsx tools/replay-test.ts <scenario>` | Records the matches in a scenario as replays and checks that each plays back the same. |
| `npx tsx tools/replay-check.ts <file>` | Plays a saved `.sftr` file back and checks its state hashes, to tell which player's game diverged in a desync. |
| `bash tools/record-suite.sh` | Records the parity scenarios again by driving the port through the menus. |
| `npx tsx tools/drive.ts "<tokens>" <name>` | Plays the port with a token script and saves the input as a scenario. The tokens are listed at the top of the file. |
| `npx tsx tools/perf.ts <scenario>` | Reports milliseconds per frame, overall and during fights. |
| `npx tsx tools/video-check.ts [folder] [seconds]` | Records a sample video in each format the replay recorder uses and prints what `ffprobe` reads before and after `src/client/video-fix.ts` rewrites it. Needs `ffmpeg` on the path. |

## How the port works

| Folder | Contents |
|---|---|
| `src/engine/` | The runtime: value casting, the thread scheduler, broadcasts, clones, layers, sound model, renderer geometry, touching tests, snapshots and portable math. |
| `src/game/generated/` | One TypeScript module per sprite, generated from the project. |
| `src/game/` | The game's own settings: screens, controls, pause, replays, saves and the page text. |
| `src/render/` | The WebGL renderer. |
| `src/client/` | The page: keyboard, controllers and touch, audio, overlays, the lobby and the online session. |
| `src/net/` | The room protocol, the rollback session, the peer links and the room client. |
| `server/` | The room server. |
| `tools/` | The transpiler, asset pipeline, parity and network tests, and project tools. |
| `reference/` | The page that runs the original project for comparison. |

The simulation is deterministic. Time advances 33 ms per frame, random numbers come from a seeded generator, and sine, cosine, arctangent, exponent and logarithm come from `src/engine/dmath.ts`, so every browser computes the same bits.

The fighters find floors and platforms with `touching color`. The port answers it from each costume's pixels as the original's renderer holds them, recorded into `src/game/colors.bin`, and blends every shown sprite and the backdrop under the tested pixels as the original's CPU path does. The original switches large tests to a GPU path whose results differ between machines, so the reference runner and the port both use the CPU path for every test.
