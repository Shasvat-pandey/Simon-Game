# Simon Game

A web-based Simon Game that challenges your memory with dynamic color and sound sequences — built to work smoothly on **mobile, tablet, and desktop**.

## Features

- **Cross-device controls** — Tap **Start / Restart** on mobile and tablet, or press any key on desktop. Play pads by tapping, clicking, or using desktop keyboard shortcuts (`Q`, `W`, `A`, `S`).
- **Full sequence playback** — Replays the entire pattern from the beginning each round and gradually speeds up as your level climbs, locking pad input while the sequence plays.
- **Persistent high score & HUD** — Shows the current **Level**, saved **Best** score (`localStorage`), and a **Sound On/Off** mute toggle.
- **Responsive layout** — `2×2` square pad grid with `100dvh` sizing, `safe-area-inset` padding for notches/system bars, fluid typography, and a compact landscape-phone view.
- **Touch-friendly UX & haptics** — Large tap targets, no double-tap zoom delay (`touch-action: manipulation`), disabled tap highlights/selection, hover effects limited to pointer devices, CSS flash animations that never shift the grid, and subtle vibration feedback on supported mobile browsers.
- **Mobile audio support** — Preloads sound effects and unlocks playback on the first user gesture for mobile browsers (including iOS Safari).
- **Accessible design** — Semantic `<main>` and `<button>` controls with `aria-label`s, colorblind-friendly geometric shape icons (`▲`, `●`, `◆`, `■`), `aria-live="polite"` status updates, visible `:focus-visible` outlines, and `prefers-reduced-motion` flash alternatives.
- **Input guards** — Ignores stray pad taps before the game starts, during sequence playback, and during the transition between levels, and lets focused buttons handle `Enter`/`Space` natively.

## How to Play

1. Tap **Start** (or press any key on desktop) to begin.
2. Watch and listen as the full sequence flashes and plays its sounds.
3. Repeat the sequence from the beginning by tapping/clicking the pads (or pressing `Q` Green, `W` Red, `A` Yellow, `S` Blue on desktop).
4. Each completed round updates your **Best** score if beaten and adds a new color slightly faster than before.
5. A wrong press ends the game — tap **Restart** (or press a key) to play again.

## Running Locally

No build step or package installation is required.

```bash
git clone https://github.com/Shasvat-pandey/Simon-Game.git
cd Simon-Game
```

Open `index.html` directly in any modern browser. *(Internet access is used to load jQuery `3.7.1` and the `Press Start 2P` Google Font.)*

## Project Structure

```text
Simon-Game/
├── index.html   # Page structure, HUD, Start/Restart button, and accessible color pads
├── styles.css   # Responsive grid layout, shape icons, key hints, touch & motion styles
├── game.js      # Game state, full-sequence playback, high score, mute, shortcuts & audio unlock
├── sounds/      # Audio clips (red, blue, green, yellow, wrong)
└── README.md
```

## Tech Stack

- HTML5 & inline SVG
- CSS3 (Grid, Flexbox, `clamp()`, `dvh`, `env(safe-area-inset-*)`, media queries)
- JavaScript & [jQuery 3.7.1](https://jquery.com/)
- [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) font
