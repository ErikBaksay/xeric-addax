<img src="icon/icon-512.png" alt="Xeric Addax" width="180">

# Xeric Addax

A top-down desert driving and base-defence game by [ErikBaksay](https://github.com/ErikBaksay).

By day, drive a lifted off-road grand tourer over the dunes, collect scrap, raid monster nests, upgrade the car and fortify the oasis. By night, shoot and run over whatever comes for the water.

## Play

Open `index.html` in a current desktop or phone browser with WebGL2. There is nothing to install. The first load takes a moment, because the game renders all of its own graphics before you start.

| Key | Action |
| --- | --- |
| WASD | Drive |
| Mouse | Aim and shoot |
| Right click | Rocket |
| Shift | Nitro |
| Space | Handbrake |
| B | Build (time stops) |
| Z | Undo while building |
| G | Garage |
| R | Repair |
| N | Skip to night |
| P / M | Pause / mute |

On a phone, use the on-screen stick and buttons.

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
