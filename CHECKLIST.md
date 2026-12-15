# The Lost Canvas • delivery and verification

Checked items describe what ships in this checkout. Open items identify differences from the original brief or checks that require private material, real hardware or a live deployment.

## Story and privacy

- [x] First-visit drawing and gold reveal, immediate skip, title, five pages, letter trail, lock, candles and keepsake. Returning readers can resume the trail at their saved location.
- [x] Five worlds, 25 challenges, Easy, Medium, Hard, paint rewards, replay, retry and help on failure-based games. Two distinct wins restore each page. Completing a whole set earns a sticker.
- [x] Original detective game, puzzles, wardrobe, music corner, album, birthday edition and offline build retained. The checkout had no older arcade. The 25 challenges were created for this version.
- [x] Save to lost-canvas-arcade-v1. Back up legacy data, keep unknown fields, migrate numeric colour and unlock values, preserve other game saves and warn when storage is blocked.
- [ ] Exact compatibility with an absent historical arcade schema and 25–40 minute pacing require real saves and reader playtesting.
- [x] Server-side password comparison, non-revealing progressive clues, wrong-answer feedback, client cooldown, request timeout, no-store response and per-instance request throttle. The shortcut still requires the password. Riddles are for play after authentication.
- [ ] Configure the real server variable, friend letters, nickname, birthday date and optional media as described in README.md. No private messages, licensed favourite song, personal portrait or private Easter eggs were supplied. Use the hosting firewall for distributed rate limits.

## Art, motion and sound

- [x] Three original illustrations, responsive title crops, parallax, optional tilt control, live wardrobe colour overlays, gold and ink lettering, paper grain, handwritten accents, stickers, cloth-coloured swatches and a desktop paint trail.
- [x] Projected page curl, illustrated map, animated ink and paint, letter reveal, envelope and seal, keyboard or drag input, Calm mode, reduced-motion alternative and optional saved music and effect levels.
- [x] Web Audio motifs for each world, original ending tune, page rustle, pencil, bark and bloom sounds. Quiet during letters and the wish.
- [x] Articulated 3D characters, custom banded colour and rim shaders, silhouette shading, hatch marks, noisy world-space radial restoration, soft fog, shafts of light, instanced foliage and motes, adaptive detail, welcoming lanterns and companion guidance.
- [ ] The cover uses a responsive painting with live colour overlays. It does not render the full 3D character rig or live depth of field. Contours use shader shading. Some gestures use pointer effects in place of fully simulated interactions.
- [ ] The page-turn sequence uses projected strips and a canvas renderer. The seal and envelope use CSS perspective. There is no physically simulated paper or continuous camera flight from the walking scene.

## Interaction and ending

- [x] Damped shoulder camera, establishing view, automatic pullback, projected play prompt, floating joystick, swipe look, contextual game choice, keyboard movement and first-play controls including J. The original campaign retains its climbable terrain. R performs a leap in the new walks.
- [x] Numbered page games, configuration-driven goals and rewards, clear difficulty choice, visual cues for music, paint splashes, achievement collection and an illustrated fallback.
- [x] Eight sequential landmark puzzles and seals, an animated 3D Pip guide, paw-print path, rereading shelf, optional questions, photos, voice with transcript and handwritten asides. The trail follows marked stops within the painting.
- [x] Illustrated pages gather into a floating book, the cover closes and reveals the recipient’s name, and a lantern scene opens with the final dedication. Five flashes, hold-to-wish, celebration, replay, return, reread and a dated 2400 × 2160 PNG using wardrobe colours.
- [ ] Letter text and media need final layout review with the recipient’s actual content. The reader in the illustration is symbolic. An optional portrait is a separate inset.

## Engineering

- [x] English language, zoom, focus-visible controls, native modal focus handling and Escape, keyboard path, named colour controls, metadata, a 1200 × 630 card using the finale, SVG favicon, Apple icon and robots file.
- [x] Preloaded responsive WebP cover (126 and 236 KiB), deferred 3D, challenge, world and finale modules, prefetch of upcoming challenge logic, lower device pixel ratio and fewer particles when slow. Procedural geometry requires no glTF downloads.
- [x] TypeScript for new screens, story data, graphics, audio, animation and game modules. Existing JavaScript remains compatible. Browser and handler tests are documented in README.md.
- [x] 2D access without WebGL, context-loss fallback, paused rendering on hidden tabs, restart of interrupted sequences and a recovery message for unavailable chunks.
- [ ] Code splitting is by feature and world. There is no individual chunk per puzzle or exact network loading percentage. Some supporting text remains in the relevant component. Vite warns about the deferred Three.js and original legacy bundles.
- [ ] Physical Android and iOS, WhatsApp browser, gyroscope permission, social preview cache and sustained 60 FPS are unverified. The local entry audit does not cover gameplay frame rate. No deployment, publication or award submission was performed.

## Test evidence

- `npm run check` validates types, migration, duplicate wins, access denial, valid credentials and throttling.
- `npm run test:book` covers the lock at 1280 × 720, 390 × 844 and 844 × 390. It completes the story with a sample response at 375 × 812 and 1440 × 900, including eight questions, a reload, rereading, candles, wish, poster download and absence of sample content in the save.
- `npm run test:recovery` uses a keyboard at 375 px with storage and WebGL unavailable. It verifies the wardrobe, exploration menu and reading a letter behind a question.
- Separate visual runs checked the opening, cover, map, game pages, 3D walk, garden, and animated book at phone and desktop sizes. The full legacy campaigns were not replayed.
- `npm run test:challenges` completed all 25 games on Easy, Medium and Hard at 375 px. Each run checked the target and reward on the menu, the award after winning and the five collected stickers. All 75 combinations passed.
- A Lighthouse 13.8 mobile run on the local production title returned **97 performance, 100 accessibility, 100 best practices and 100 SEO**. First contentful paint was 0.8 s and largest contentful paint was 2.3 s. These are lab timings for the entry page. The first-visit prologue can be skipped immediately.
