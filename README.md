# joe.ag

The mind of Joseph. You scroll in from the logo, past what he has shipped, down to an AI version of him you can ask.

```
public/index.html    the page, built from src/ (do not edit by hand)
public/ambience.mp3  the looping ambience
src/index.src.html   the page's source; python3 src/build.py rebuilds public/index.html
src/*.b64, *.json    the pixel data for the logo, the face, the wordmarks and the music
src/measure.py       measures the song for the show; writes src/eq.b64 (only needed if the song changes)
mind.md              what the agent knows and how it behaves. Edit this to change its answers.
ask.js               the agent's route and every limit on it
public/board/        the departures board, still served at joe.ag/board/ (not linked)
public/town/         the voxel town, still served at joe.ag/town/ (not linked)
```

## The show

Press Party mode, top left, and the surface becomes a stage for the three minutes of the song. It opens like a film: the logo switches off like an old television, a film leader counts 3, 2, 1, a card reads JLM BRANDS PRESENTS, the stars streak past, and the logo slams back together on the hit that starts the song. The intro's sounds are made in the browser, not loaded.

Then the show. Pixel dancers rise out of the floor under the logo, and each eight-bar phrase is its own scene: a night sky with an aurora, the first drop with stage lights, a dance floor, fireworks and a mirror ball, a breakdown with lighters and a sunrise, then a second drop where a crowd joins in, and a bow before the song loops. The logo takes part: it lifts over the stage, snaps into big pixels on the beat, hops letter by letter and bursts on the drops.

It only runs on the surface, and only from the button: nothing plays by itself. Pressing the button again stops it; the next press starts from the intro. Pressing the button is asking for the show, so visitors who ask for reduced motion get it too, without the screen flash, the camera shake and the lens warp.

All of it is in `src/index.src.html`, under the comments that start "The show" and "The intro":

- The song is 124 beats a minute and the first beat is at 0.02 s (`BEAT`, `BEAT0`). A phrase is 32 beats. If the song changes, set those two numbers and run `python3 src/measure.py` (needs ffmpeg and numpy) to remeasure the equaliser.
- `scene()` says what is switched on in each phrase. `frontMove()` and `crowdMove()` are the set list: which move the dancers do when.
- A move is one `case` in `pose()`. A dancer is built in `puppet()`: ten hinged parts made of square cells.
- `shellsFor()` says when fireworks go up. `logoFx()` is what the logo itself does.
- The intro is `drawIntro()` for the picture and `score()` for the sound, both on one timeline (`INTRO` is its length in seconds). The words on the cards are in `drawIntro()` and `drawTitle()`; `FONT` only has the letters they use, so a new word may need new letters.
- Everything is drawn in the page's three colours (red, gold, white) on a pixel grid, through `put()`.

Add `?fps` to the address to see the frame rate, and what party mode is doing on that device (motion setting, song, sparks, screen, graphics chip): enough to tell from one screenshot why a show is missing.

## The agent

The page posts each question to `/api/ask`. The server adds `mind.md`, calls the model, and streams the answer back. The key never reaches the browser.

Set these in Railway, under Variables. Never commit them: this repository is public.

| Variable | What it does |
| --- | --- |
| `ANTHROPIC_API_KEY` | Required. Without it the chat says it is not connected. |
| `ASK_ADMIN_KEY` | A long random string. Needed to read the question log, and to unlock unlimited questions for yourself at `/me/`. |
| `ASK_ENABLED` | Set to `0` to switch the chat off at once. |
| `ASK_IP_DAILY` | Questions a day per network address. Default 10. Raise it if shared networks (a campus, an office) get cut off. |
| `ASK_SITE_DAILY` | Questions a day for the whole site. Default 500. |
| `ASK_DAILY_BUDGET_USD` | Spend a day for the whole site. Default 2. |
| `ASK_BAN_DAYS` | How long the chat stays closed after a third strike. Default 0, which means for good. |
| `ASK_MODEL` | Default `claude-haiku-5-5`. |

Also set a spend limit on the key itself in the Claude Console, so there is a ceiling even if this code has a bug.

The rules, all enforced on the server:

- Ten questions a day for each device and each network address, then a goodbye.
- Abuse gets one warning, then a one-day block, then the chat is closed for that visitor.
- Only questions the model marks as worth reading are saved, with the answer, and without any address. Abuse and off-limits questions are never saved.
- Network addresses are stored only as salted hashes. Conversations live in memory and are gone on restart.

Read the log:

```
curl -H "x-admin-key: YOUR_ASK_ADMIN_KEY" https://joe.ag/api/ask/log
```

The log, the counters and the strikes live in `DATA_DIR`, so the Railway volume below keeps them across deploys.

---

## The town (now at /town/)

A small blocky town in Texas you walk around in first person. Every building is something Joseph built. Walk up to a door and press E to go in; the interiors have things to find. Other visitors appear as blocky people with their names over their heads, and you can see their fireworks. The Diner has a guestbook; what people write goes on its walls. The front of The Brief is today's front page, pulled from the Substack feed.

No build step, no framework, no npm packages. Three.js is vendored.

```
public/
  index.html       the page: start card, HUD, touch controls
  styles.css       the look
  blocks.js        block types; every texture is drawn into one atlas at load, nothing is fetched
  world.js         the voxel grid, terrain, water, roads, rail, trees, every building and interior, the secrets;
                   16x16 chunks with ambient occlusion; setBlock + flush for live edits
  sky.js           day and night on Texas time, sun, moon, stars, the lights coming on, rain, snow, storms, lightning
  audio.js         the ambient bed and narration (files), footsteps, splashes, thunder, the toll (synthesized)
  net.js           WebSocket client and the two fetches; silently does nothing without a server
  players.js       other visitors, Luke and Novy, the cows
  vehicles.js      the pickup on 287 and the train on the Santa Fe, both rideable
  fireworks.js     rockets, sparks, and the word they spell (WORD at the top)
  game.js          the player, physics, doors, prompts, building, toll, photo mode, map, input
  audio/           ambient.mp3, narration.mp3, thump.mp3, word.mp3, scene.mp3
  vendor/three.min.js   Three.js r160, unmodified
server.js          static files, the WebSocket relay, block edits and the guestbook on disk, /api/brief, /api/reset
package.json       start script and Node version
railway.json       the start command Railway uses
data/edits.json    appears once someone places a block
data/guestbook.json  appears once someone signs the book
_unused/           earlier versions, kept in case
```

## Run locally

```
node server.js
```

Open http://localhost:3000. Open it in two windows to see multiplayer.

## Deploy on Railway

1. Push this folder to a GitHub repo (or `railway init` from inside it).
2. New project from that repo. Railway detects `package.json`, and `railway.json` tells it to start the server with `node server.js`. Not `npm start`: npm does not pass Railway's stop signal on to the server, so the server could never shut down cleanly and each deploy was reported as a crash.
3. Add the custom domain `joe.ag` under Settings, Networking. Point DNS at the CNAME Railway gives you.
4. Optional but recommended: add a Volume mounted at `/data` and set the environment variable `DATA_DIR=/data`, so the blocks people place survive redeploys. Without it they reset on every deploy.
5. Set `RESET_KEY` to a long random string. Then `https://joe.ag/api/reset?key=THAT` clears everything people built and reloads everyone's page. You will need this.

The server reads `PORT` from the environment. WebSockets work on Railway without any extra configuration. When Railway stops it for a new deploy, it saves anything still waiting to be written and exits cleanly.

## What is in the town

- Downtown, north of 287: Savings & Loan (Earned Together), The Brief (today's front page on the facade, the press inside), the Diner (pleasetaste menu board, the guestbook lectern by the door, notes on the walls), the Arcade (BuddyAudit cabinets inside).
- You arrive on the overlook south of town with a worn path down to the Diner.
- South of 287: JLM Brands HQ (lobby with the five brands on the wall), the 1883 depot (haslet.net).
- The prairie: the water tower (haslet.net), a FOR LEASE billboard (d-a-l-l-a-s.com).
- Alliance: the radio tower with its red light (orbn), the $24 express-lane gantry (Who Owns Your Road; walk under it and you get charged), the crane (Chroma Consult).
- The ranch: Joe's place, Luke and Novy (they follow you), cows you can pet, hay, and a hatch in the corner of the house.
- The shed with 23 x's. A ring at the bottom of the lake. A sign at the north edge, and something past it in the corner.
- A train on the Santa Fe and a pickup on 287. Press E near either to ride; W and S drive the truck.

## Keys

W A S D walk, mouse look, Space jump or swim up, E visit/ride/pet/sign, F or right-click fireworks, B build mode (left click place, right click break, 1 to 8 pick a block), M map, P or the Photo button (saves a PNG; on phones it opens the share sheet), T skip an hour, R cycle the weather, Esc release the mouse. Phones get a stick and buttons. The name on the start card is remembered on that device.

## Editing the town

Everything is in `world.js`, in `buildTown()`. Coordinates are blocks; `C` is the town centre (96, 96), x runs east, z runs south.

- Add a building: call a builder (`house`, `flatBuilding`, `waterTower`, `radioTower`, `gantry`, `crane`, `billboard`, `shed`) with a position and `{ title, sub, href, kind }`. `kind` is `site`, `soon` or `lore` and colours the sign. Interiors are the `*Inside` functions.
- A place with `inside: true` only prompts when you are at its height, so basements and lake bottoms work.
- New block types go in `blocks.js`: a painter (16x16, canvas calls) and a `B(top, bottom, side)` entry. Build-mode blocks are `PALETTE` in `game.js`.
- `WORLD.spawn` is where people start.

From the browser console: `__set(yaw, pitch, x, z)` teleports, `__sky.skip(hours)` and `__sky.force('rain')` change the sky, `__game.photo()` takes the picture.

## Credits

Textures, buildings, animals and everything else here are original. It is a blocky world in the general style of voxel games; it uses none of their assets. The ambient bed and one-shots were generated in ElevenLabs; the narration is Joseph.
