# Zone Rush

A lightweight 2D top-down tactical battle royale built with plain HTML5 Canvas and JavaScript ES modules—no build step or external assets required.

## Controls

- **Move:** `WASD`
- **Aim:** Mouse cursor
- **Shoot:** Left Click
- **Reload:** `R`

## Project Structure

- `index.html` — Game canvas, HUD elements, and start/end overlay
- `style.css` — Layout, HUD bars, minimap frame, and overlay styling
- `js/main.js` — Main game loop, input handling, rendering, HUD, and minimap updates
- `js/player.js` — Player and bot fighter state, movement, wall collision, shooting, and damage
- `js/bots.js` — Bot spawning, line-of-sight checks, and AI (zone escape, combat, wandering)
- `js/bullets.js` — Bullet movement, wall checks, and hit detection
- `js/zone.js` — Shrinking safe zone phases and out-of-zone damage
- `js/data/weapons.js` — Weapon stats and zone phase timings
- `js/data/map.js` — Map dimensions, cover walls, spawn points, and color palette

## How to Host on GitHub Pages

1. Create a new repository on **GitHub** (public is easiest for free GitHub Pages).
2. Upload or push all project files (`index.html`, `style.css`, `README.md`, and the `js/` folder) to the repository root (`main` branch).
3. On GitHub, open your repository and go to **Settings** > **Pages**.
4. Under **Build and deployment** > **Source**, select **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait a minute or two, refresh the **Pages** settings section, and open your live `https://<your-username>.github.io/<your-repo-name>/` URL.

## Quick Testing Checklist

- [ ] Page opens with no scrollbars and a dark `#161b22` background, showing the **ZONE RUSH** start screen.
- [ ] Clicking **PLAY** hides the overlay and starts the match cleanly.
- [ ] `WASD` moves the blue player smoothly and stops against cover walls and map borders.
- [ ] Aiming with the mouse rotates aim and left-clicking fires bullets that hit walls and red bots.
- [ ] Pressing `R` (or emptying the magazine) reloads ammo and shows `Reloading...` on the HUD.
- [ ] Shield absorbs incoming damage before HP drops, and elimination or winning the last-standing showdown brings up the end screen with **PLAY AGAIN**.
- [ ] The zone timer counts down, the safe ring shrinks, damage ticks outside the zone, and the top-right minimap updates.