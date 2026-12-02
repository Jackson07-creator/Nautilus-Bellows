# Manual Testing Guide

Use this checklist after changing the game. The project runs directly in a modern browser; no build step is required.

## Launch and navigation

- [ ] Open `index.html` and confirm the main menu appears without console errors.
- [ ] Open the mission manual and return to the menu.
- [ ] Open mission selection and verify both missions can be selected.
- [ ] Open each mission briefing and confirm its objective, steps, and controls are shown.

## Mission 1

- [ ] Start the first mission and confirm the timer, score, combo, pressure, and hearth cards appear.
- [ ] Select nodes with the number keys and with the mouse.
- [ ] Use SPACE to increase pressure.
- [ ] Try E before enough pressure is available and confirm the game displays feedback.
- [ ] Supply a hearth with enough pressure and confirm its temperature increases.
- [ ] Confirm the mission ends in success when the timer reaches zero with both hearths alive.
- [ ] Confirm the mission ends in failure if a hearth reaches zero temperature.

## Mission 2

- [ ] Start the advanced mission and confirm four hearths are displayed.
- [ ] Confirm a depth-gradient warning appears during play.
- [ ] Confirm the blocked node cannot be selected or supplied during the hazard.
- [ ] Confirm the warning clears and the node becomes available again.

## Pause and restart

- [ ] Pause using the on-screen button, P, and Escape.
- [ ] Resume and confirm the timer continues from its previous value.
- [ ] Open the instructions from the pause screen and return to the pause screen.
- [ ] Restart a mission and confirm score, combo, timer, pressure, and hazards reset.
- [ ] Exit to the menu and start a fresh mission.

## Responsive and accessibility checks

- [ ] Check the layout at desktop, tablet, and narrow mobile widths.
- [ ] Navigate menu and game buttons with the keyboard and confirm focus is visible.
- [ ] Check that reduced-motion preferences suppress decorative motion.
- [ ] Confirm the game canvas has an accessible label and floating messages are announced.

## Browser storage

- [ ] Finish a mission and confirm the personal-best score appears in the report.
- [ ] Finish a later mission with a lower score and confirm the personal best is retained.
- [ ] If browser storage is unavailable, confirm the mission report still appears.

Record the browser, screen size, steps, and observed result when reporting a bug.
