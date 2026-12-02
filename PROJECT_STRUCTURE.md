# Project Structure

Nautilus Bellows is a small browser game built with plain HTML, CSS, and JavaScript. It does not require a package manager or compilation step.

## Files

| File | Purpose |
|---|---|
| `index.html` | Screen markup, mission panels, HUD, controls, and canvas element |
| `style.css` | Underwater theme, screen layouts, responsive rules, and motion preferences |
| `game.js` | Mission settings, game state, input handling, simulation, scoring, and canvas rendering |
| `README.md` | Project introduction, controls, and instructions for running the game |
| `TESTING.md` | Manual gameplay and regression test checklist |
| `CHANGELOG.md` | Record of notable project updates |

## Runtime flow

1. The HTML page loads the stylesheet and game script.
2. The script initializes the menu and registers button and keyboard handlers.
3. A mission selection loads the matching settings and creates its hearth state.
4. The animation loop updates the timer, hearth temperatures, hazards, particles, and HUD.
5. Canvas drawing renders the underwater machinery and current mission state.
6. A success or failure condition opens the mission report.

## Editing guidance

- Keep mission-specific tuning values together in the `settings` object in `game.js`.
- Keep screen structure in `index.html` and visual styling in `style.css`.
- Preserve the existing element IDs used by the game script when editing the HTML.
- Test both missions after changing shared game logic.
- Use the checklist in `TESTING.md` before considering a change complete.
