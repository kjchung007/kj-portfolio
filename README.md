# Kai Jian’s Little Town

A buildless, self-contained HTML/CSS/Canvas portfolio. The generated Sandakan panorama and penguin sprite sheet are included locally. No runtime CDN or API dependencies.

## Preview

Serve `dist/` with any static server, for example `python -m http.server 4173 --directory dist`.

## Controls

- Arrow keys or A/D: walk. Enter or Up: visit the nearby shop. Down: leave the shop.
- Click a shop: walk there and open its project panel.
- Click the ground: walk to that point. Drag horizontally on touch devices to explore.
- Explore / Town map: accessible list of every destination.
- Escape: close a panel.

Project content and positions live in `dist/app.js`. Assets are generated concept artwork; the background is a single plate. It has no independent building, wildlife or water animation. The character sheet uses individually measured frame rectangles for consistent placement. All project text is ordinary accessible HTML outside the canvas.

Built-in Canvas is used for this first playable prototype to keep the delivery dependency-free. A later Phaser implementation can reuse the art, project data and interaction design when the world needs layered scenery, tilemaps or additional game mechanics.

## Adding stores and extending the road

For a store within the existing panorama, add an entry to the `projects` array in `dist/app.js`: a unique id, project name, world x coordinate, door height and project copy. The town map and project panels use that array automatically.

The current world is 4344 by 724 units: a 2172-unit school chapter followed by the preserved 2172-unit Sandakan town. The roadSegments array now supports additional background continuations, with automatic world width, camera limits, walking limits and district ranges. See EXTENDING-THE-TOWN.md for instructions. Do not stretch the original image: it would distort the buildings and pixels.

Character frames use explicit measured rectangles, because the generated sheet has uneven spacing. Idle stays awake for 12 seconds after interaction, then uses the closed-eye nap sprite with subtle breathing. Walking uses measured left/right frames tied to distance travelled.
