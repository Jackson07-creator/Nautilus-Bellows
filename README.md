# Nautilus Bellows – G1378

Nautilus Bellows is a 2D underwater resource-management game set in an industrial facility deep beneath the ocean. Operate pressure-powered bellows, supply compressed air to connected hearths, and keep their temperatures alive until each mission is complete.

## Game overview

The game features two missions:

- **The First Ignition** – a beginner training chamber with two connected hearths.
- **Crushing Depth** – a harder chamber with four hearths and temporary pressure-gradient hazards that can block a selected node.

Each hearth has its own pressure bladder and temperature. Compress air, spend stored pressure to supply heat, and monitor every hearth before its temperature reaches zero. Successful supplies increase your combo and score, and award bonus time.

## Controls

| Key / input | Action |
|---|---|
| `SPACE` | Compress the selected bellows |
| `E` | Supply the selected hearth |
| `1`–`4` | Select a bellows node |
| `A` / `D` | Move to the previous / next node |
| `P` or `ESC` | Pause or resume |
| Mouse | Select a node on the game canvas |
| On-screen buttons | Compress, supply, and pause |

## How to play

1. Choose **Initialize Mission** from the main menu.
2. Select a mission and read its briefing.
3. Select a bellows node.
4. Press **SPACE** repeatedly to build enough pressure.
5. Press **E** to transfer pressure to the connected hearth and raise its temperature.
6. Repeat across the available nodes and keep every hearth alive until the mission timer ends.

In the advanced mission, watch for the depth-gradient warning and switch away from a temporarily blocked node.

## Built with

- HTML5
- CSS3
- JavaScript
- HTML Canvas API

## Run locally

1. Clone or download this repository.
2. Open the project folder.
3. Open `index.html` in a modern web browser.

No package installation or build step is required.

---

**Project:** Nautilus Bellows  
**Project code:** G1378

## Project documentation

- [Testing guide](TESTING.md) – manual gameplay and regression checks.
- [Project structure](PROJECT_STRUCTURE.md) – overview of the source files and runtime flow.
- [Contributing guide](CONTRIBUTING.md) – suggested workflow for making and checking changes.
- [Changelog](CHANGELOG.md) – notable project updates.

Mission reports also show the best score saved by the current browser. If browser storage is unavailable, the mission report still appears, but the best score cannot be retained.
