# Contributing

Thanks for taking an interest in Nautilus Bellows.

## Before making a change

1. Clone or download the repository.
2. Open the project folder in your editor.
3. Open `index.html` in a modern browser.
4. Read `PROJECT_STRUCTURE.md` to find the relevant part of the project.

## Making changes

- Keep changes focused and use clear commit messages.
- Preserve the existing mission controls unless the documentation is updated too.
- Keep the game playable without installing additional packages.
- Avoid changing shared game logic without checking both missions.
- Update `README.md`, `TESTING.md`, or `CHANGELOG.md` when a change affects how the game is played or tested.

## Before committing

- Run through the relevant items in `TESTING.md`.
- Check the browser console for errors.
- Test the layout at desktop and mobile widths when changing the interface.
- Confirm that pause, resume, restart, and return-to-menu flows still work.

## Commit messages

Prefer short, descriptive messages, for example:

- `fix: correct pressure meter update`
- `ui: improve mission briefing layout`
- `docs: clarify keyboard controls`
