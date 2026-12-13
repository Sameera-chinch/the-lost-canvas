# The Lost Canvas — Beyond the Sketchbook

Open **dist/Play.html** for the portfolio game or **private-build/Play.html** for the birthday edition in a current desktop browser with WebGL 2 enabled. Each file contains its own assets. Use Play.html when opening from disk. The accompanying index.html files expect HTTP.

The title screen uses the supplied painting. Select Wardrobe to change Mira and Pip's colors. Drag to rotate the preview. Begin adventure starts the opening shot. The book glows gold, a smaller floating crystal hides off the path, and a circular portal appears after each challenge. The arrow points to the current objective. The number shows distance in game meters.

## Play

| Action | Control |
| --- | --- |
| Walk, run, brake | WASD, hold Shift, X |
| Look, zoom | Drag or arrow keys, scroll |
| Jump, front flip | Space, F |
| Climb the ledges | Walk forward while holding R |
| Toggle crouch, dance | C, B |
| Open a book, collect a crystal, enter a portal, skip the opening | E or the gold prompt |
| Switch between Mira and Pip | Q |
| Tell the companion to wait or follow | V, G |
| Pause or dismiss a panel | Escape |
| Show touch controls | Open the question mark and select Show touch controls |

On touch screens, drag the left pad to move and the scene to look. Hold Run or Climb with a second finger. For the first puzzle, hold and follow each illuminated waypoint in sequence. After slipping off the path you can resume at the gold dot.

The six pages cover drawing, ordering books from clues, playing a three-lane melody, matching evidence, a limited-move puppy rescue and mirrored movement. Completing each challenge adds an orbiting charm. Entering the portal unlocks the next page. Chapters can be replayed from the title. Progress saves unlocked chapters, sound preference and wardrobe in browser storage. A page refresh restarts the current chapter. Storage availability and persistence for local files depend on browser settings and file location.

## Private edition

The personalized ending is enabled only in birthday mode. Set the recipient in private/name.txt. Without that file the greeting uses Friend. Personal photographs, anecdotes and jokes are empty. To add these later, create a private folder beside package.json and add private/memories.json with an array of six entries in chapter order. Each entry can be an empty object or contain a text field and an optional photo filename relative to private/. Use small PNG or JPEG photos. Example with blank slots follows.

```json
[{}, {}, {}, {}, {}, {}]
```

Run npm run private after changing memories. The private output embeds these materials and is readable by anyone with the file. No password or encryption is applied. Share only dist/Play.html for a portfolio version. Keep the source directory, test screenshots, private folder and private-build local. This project is in a OneDrive folder, so existing sync settings may apply.

## Development

Use Node 24 and npm ci to restore dependencies. On Windows, npm.cmd works from PowerShell.

- npm run play opens the local portfolio development server.
- npm run gift opens the local birthday development server.
- npm run build builds dist and creates the offline portfolio file.
- npm run private builds private-build and creates the offline birthday file.
- npm test runs a Playwright Chrome playthrough against the offline birthday build. Run node smoke.mjs for the offline portfolio controls. Both tests require installed Chrome and write test-*.jpg previews.

React Three Fiber drives the Three.js scene. actors.js defines hierarchical joint rigs and gait, blink, jump and dance motion. world.jsx handles velocity, gravity, collision, following, camera and interactions. forest.js and decor.js generate instanced scenery, shader sky, textures and particles. puzzles.jsx contains challenge rules. main.jsx controls menus, progression and synthesized audio.

## Scope and limits

This is a short stylized adventure. Six themed variations share a forest trail and climbing route. The story is told through text, short in-engine camera moves and the finale. The puzzle panels use SVG and HTML, including the detective and rescue games. The characters use articulated shapes, procedural motion and color customization. There is one dress style, ribbon and collar. The cover illustration remains fixed when changing colors.

Collision covers trunks, shelves, terrain limits and steps. Small decorations are passable. The companion uses steering and catch-up repositioning when separated, with no navigation mesh. Climbing assists the marked steps. Camera obstruction handling is approximate. Music uses synthesized notes. The scene renders at browser resolution with pixel ratio capped at 1.6. Hardware acceleration is recommended. No film-quality assets, pre-rendered 4K sequences or guaranteed frame rate are provided. Desktop Chrome was tested with automated input. Physical mobile devices and sustained 1080p or 4K performance have not been benchmarked.


## Online sketchbook

Tap the golden butterfly above the title five times. The online page asks a friendship question and sends the answer to /api/sketchbook using POST. Only the server reads SKETCHBOOK_LOCK, a JSON production secret containing the recipient name in name and a SHA-256 hex digest in digest. A familiar name is easy to guess. Use stronger protection before adding sensitive content. Never commit the password or expose this setting as a VITE variable. The online version currently has no personal memory assets. Keep future photos in access-controlled storage and serve them only after authentication.

Lock sketchbook or refresh to return to the public edition. Each edition saves its own progress. The offline files keep their separate entry points. Run npm run build and node lock-test.mjs to test the online interface against a local simulated request with dummy details. Use a Vercel deployment to run the server function.

