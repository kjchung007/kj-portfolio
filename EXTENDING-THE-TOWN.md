# Extend the town without replacing it

The original `dist/assets/sandakan.png` stays unchanged. The `roadSegments` array at the top of `dist/app.js` defines the road as consecutive artwork sections. Total world width, walking bounds, camera bounds and the progress marker are calculated from those sections.

## Add a new neighbourhood

1. Create a continuation background at the same 724-unit height and pixel scale. Its left edge should match the existing right edge, with a clear walking surface at y=574. A bridge or short pier makes a natural transition. Keep characters out of the background.
2. Save it under `dist/assets/`, for example `kuching.png`.
3. Append a segment entry, leaving the Sandakan entry intact:

```js
{ id: 'kuching', src: 'assets/kuching.png', width: 1400,
  districts: [{ start: 0, name: 'Kuching riverside' }] }
```

4. Add projects to the `projects` array. The first new section begins at x=2172; a shop 300 units into it has x=2472. Set `door` to the y-coordinate of its floating entrance marker. Include a unique id, name, descriptions and technology tags using an existing entry as the example.
5. Check the visual join, walk to both ends, visit each store, and verify the map on desktop and phone before publishing.

The engine currently uses a flat road. Ramps, multiple walking levels or entering full interiors require additional movement logic. The project preview artwork still uses the original Sandakan image; give new projects their own screenshot/artwork when adding them.

For a new project on the existing road, only add its project entry and storefront artwork. Do not change existing project coordinates.
