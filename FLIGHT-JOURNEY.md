# Sandakan ↔ Kuching

Update: the cities now have separate walking and camera bounds. Cross-city map selections route through the local boarding gate in either direction. Kuching has a dedicated airport scene before the preserved waterfront; all subsequent stops shift by 2172 units. New airport assets are `sandakan-airport-v2.png` and `kuching-airport.png`, inspired by the supplied terminal photographs.

Both directions board automatically on approach, show the penguin in a fixed window seat, land and automatically disembark. Disembarking now takes 3 seconds, followed by a 0.7-second turnaround. The mascot walks clear before controls resume, preventing immediate reboarding. Returning mirrors the aircraft and stair path. A fixed airborne frame eliminates passenger/window shifts; portraits are clipped inside the original glass without enlarging it. Skip and reduced-motion behavior work in both directions.

The notes below describe the original outbound implementation; the region split and timing changes above supersede its continuous-world and first-trip behavior.

The road now contains four 2172-unit illustrations: school years, Sandakan airport, Kuching arrival, and the preserved project town. Adjacent scenes overlap by 160 units and composite through a gradual pixel-strip blend. This is an illustrated continuous world, not a literal geographic reconstruction.

Walk past Galpam to the parked plane or select **Fly to Kuching** in the map. The penguin walks to its boarding door, disappears into the plane, takes off and cruises over moving cloud layers for 3.6 seconds, then lands and disembarks in Kuching. Explore the waterfront before the university milestone. The first map trip beyond Sandakan also routes through this flight, then resumes the selected destination.

Normal timings: boarding 3.2 seconds, takeoff 1 second, cruise 3.6 seconds, landing 1.1 seconds, disembarking 1.8 seconds. Escape or **Skip flight** bypasses to arrival. Reduced-motion users get a brief transition.

The plane is 620 world units wide, with a camera that eases out to frame the stairs on narrow screens. Boarding follows the source sprite’s stair foot, diagonal ascent and doorway before hiding the penguin. The aircraft windows show generated passenger portraits; the penguin appears only after boarding and leaves its window as disembarking starts. School clothes are removed at the airport entrance, where the unclothed mascot pulls a small rolling suitcase. This travel outfit also appears just after arrival.

`dist/journey.js` defines coordinates and the sequence state machine. `dist/plane-frames.js` contains measured sprite rectangles. `dist/app.js` handles camera, drawing, layered clouds, boarding and disembarking.

Generated with the built-in image-generation tool:

- `assets/plane-sheet.png`: four airborne frames, four ground/landing frames (including open door), four cloud clusters.
- `assets/sandakan-airport.png`: school-road continuation to a fictional airport apron, matched sky, ground and waterline.
- `assets/flight-sky.png`: pixel cloudscape and distant island silhouettes.
- `assets/kuching-arrival.png`: imagined airport arrival transitioning into a Kuching-inspired waterfront and route toward university.

The original school and project-town artwork is retained. No university campus scene has been invented; the university is currently an interactive milestone panel after the Kuching waterfront.
