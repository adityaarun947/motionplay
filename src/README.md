# src — source parts for `tv.html`

`tv.html` is generated. Do not edit it directly; edit the part you need here and rebuild.

## Build

From the repo root, either:

```bash
bash src/build.sh
```

or on Windows without bash:

```powershell
powershell -ExecutionPolicy Bypass -File src\build.ps1
```

Both write `../tv.html`.

## Parts (in build order)

| File | Contains |
|---|---|
| `00_core.html` | HTML head/body, lobby, canvas, and the core engine (input, scenes, pause, helpers) |
| `20_music.js` | Procedural music synth |
| `30_menu.js` | Menu art + the 5-page menu, and the `easeOut` helper |
| `40_fruit.js` / `41_fruitart.js` / `42_fruitfx.js` | Fruit Slash rules / art / effects |
| `50_runner.js` | Lane Runner rules, Locker and Shop |
| `51_rart.js` / `52_rdraw.js` / `53_rsnd.js` | Lane Runner art / drawing / sound |
| `60_penguin_art.js` / `61_penguin.js` | Penguin Slide art + rules |
| `65_balloon.js` / `65b_balloonart.js` | Balloon Burst rules / art |
| `66_pose.js` | Shared pose recognition |
| `67_simon.js` | Simon Says |
| `68_boxing.js` / `68b_boxart.js` | Boxing Dojo rules / art |
| `69_zart.js` / `69b_zenv.js` / `70_zombie.js` | Zombie Siege art / world+sound / rules |
| `80_fit.js` / `80b_fitart.js` | Fit Zone (hub, workout, results) / art |
| `85_shape.js` / `85b_shapeart.js` | Shape Fit rules / art |
| `86_versus.js` | 2-player split screen (and `over2`) |
| `87_stomp.js` / `87b_stompart.js` | Beat Stomp rules / art |
| `88_rope.js` / `88b_ropeart.js` | Tightrope rules / art |
| `89_pizza.js` | Pizza Toss |
| `90_mole.js` / `90b_moleart.js` | Whack-a-Mole rules / art |
| `91_basket.js` | Basketball |
| `91b_helpers.js` | Shared drawing helpers |
| `92_fruitbasket.js` | Fruit Basket |
| `93_ninja.js` | Ninja Dodge |
| `94_gravity.js` | Gravity Flip |
| `98_over.js` | 1-player game-over screen |
| `99_main.html` | Main loop, startup, closing tags |

## After building

- `tv.html` changed only → upload `tv.html`.
- `tracker.html` changed too → upload **both** `tv.html` and `tracker.html`.
- Hard-refresh both devices (`Ctrl+Shift+R`).

## Note

This `src/` was reconstructed from the 17-game `tv.html`; it is **not** the older `motionplay_v16.zip` source. Do not rebuild from that zip — it only has 11 games.
