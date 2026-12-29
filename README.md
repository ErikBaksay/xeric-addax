<img src="icon/icon-512.png" alt="Xeric Addax" width="180">

# Xeric Addax

A top-down desert driving and base-defence game by [ErikBaksay](https://github.com/ErikBaksay).

By day, drive one of five lifted off-road cars over the dunes, collect scrap, raid monster nests, upgrade the car and fortify the oasis. By night, shoot and run over whatever comes for the water.

Every third night brings the Swallower, a giant worm that eats walls. Dawn waits until it is dead. To try it straight away, open `index.html?day=3` and press N.

## Play

Open `index.html` in a current desktop or phone browser with WebGL2. There is nothing to install. The first load takes a moment, because the game renders all of its own graphics before you start.

| Key | Action |
| --- | --- |
| WASD | Drive |
| Mouse | Aim and shoot |
| Right click | Rocket |
| Shift | Nitro |
| Space | Handbrake, spins in the air |
| B | Build (time stops) |
| Z | Undo while building |
| G | Garage |
| R | Repair |
| H | Horn |
| N | Skip to night |
| P / M | Pause / mute |

On a phone, use the on-screen stick and buttons.

## Jumps

Hit a crest fast and the car flies. Long flights and full spins pay scrap, a soft landing on a downslope refills nitro, and coming down on creatures or nests hurts them badly. Old bones line the twenty best jumps, and each pays extra once a day. On a phone, pull the stick back in the air to spin.

## Cars

All five are original designs. Pick one on the title screen or swap in the garage for free. Upgrades carry over.

The garage changes every car's looks for free, and none of it affects how the car drives. Body has the bonnet, load, wheels, dirt, roof, bumper, trophies and flag. Paint has colours, patterns, finishes and a name or number of your own. Effects has headlights, tyre tracks, dust, nitro flame and horn. Each car keeps its own look.

| Car | Type | Best at |
| --- | --- | --- |
| Erg | Fastback | Fastest over open sand |
| Majlis | Luxury SUV | Takes 25% less damage |
| Wadi | Square 4x4 | Grips and climbs best |
| Dhow | Pickup | Hauls 30% more scrap |
| Sabkha | Steel wedge | Rams 60% harder |

## Saves

Up to six runs are kept in your browser, and Continue picks up the last one you played. A run is saved every dawn and dusk and whenever you stop during the day. If the oasis falls, that run is over.

Trophies, records, relics, each car's history, its looks and the sound setting last through every run. Some trophies unlock a special look, such as a paint, a bumper or a horn. Swallowers leave relics, which buy small permanent boosts. A backup code carries everything to another browser.

## How it is made

Plain JavaScript and WebGL2, with no engine, libraries, textures, 3D models, fonts or sound files. Everything in the game comes from code:

- **Models** are shapes described by maths, turned into meshes while the game loads.
- **Sprites** are rendered from those models by the game's own offline renderer, with soft sun shadows, sky light and reflections, then drawn as pre-rendered sprites that still react to light.
- **Sand** is shaded once into a scrolling cache, so tyre tracks and scorch marks stay.
- **Sound** is synthesised live.

The only image files are the icons.

## Build

`index.html` is the finished game. After changing anything in `src/`, run:

```sh
./build.sh
```

It joins the source files into `index.html`. Node.js is optional and only used for a syntax check.

## Copyright

© 2026 Erik Baksay. All rights reserved.
