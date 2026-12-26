---
name: Brickmates
description: A pixel-art island for two players, in English and Russian.
colors:
  primary: "#ffce43"
  sweet: "#ff8e7d"
  ocean: "#a1edff"
  water: "#24b6d8"
  player-one: "#ad303d"
  player-two: "#225ea4"
  paper: "#fff6d7"
  white: "#fffcf1"
  ink: "#30233c"
  score: "#f3deb0"
typography:
  headline:
    fontFamily: "Pixel, Onest, sans-serif"
    fontSize: "clamp(27px, 4.2vh, 42px)"
    fontWeight: 700
    lineHeight: 1.05
  action:
    fontFamily: "Pixel, Onest, sans-serif"
    fontSize: "clamp(21px, 3.3vh, 32px)"
    fontWeight: 700
    lineHeight: 1.05
  label:
    fontFamily: "Pixel, Onest, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.12
  body:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "clamp(15px, 1.98vh, 18px)"
    fontWeight: 550
    lineHeight: 1.48
  name:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.2
  count:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 750
    lineHeight: 1.15
rounded:
  count: "6px"
  field: "7px"
  hud: "12px"
spacing:
  grid: "4px"
  tools: "8px"
  actions: "12px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    padding: "12px 32px 19px"
  button-default:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "10px 19px 15px"
  button-ocean:
    backgroundColor: "{colors.ocean}"
    textColor: "{colors.ink}"
  button-sweet:
    backgroundColor: "{colors.sweet}"
    textColor: "{colors.ink}"
  name-field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.name}"
    rounded: "{rounded.field}"
    padding: "10px 24px 10px 9px"
  panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    width: "min(620px, calc(100vw - 24px))"
  objective:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hud}"
    padding: "8px 14px 8px 10px"
  counter:
    backgroundColor: "{colors.score}"
    textColor: "{colors.ink}"
    typography: "{typography.count}"
    rounded: "{rounded.count}"
    padding: "5px 7px"
---

# Brickmates design system

## Overview

**Creative North Star** — "An illustrated holiday postcard"

Two builders stand under a heart by the sea. In the top-down view, both should still be easy to spot among the trees and toy bricks.

Draw scenery and characters on canvas. Keep controls, names and translated instructions in HTML so players can use a keyboard or touch the same screen.

**Key characteristics**

- Distinct hair and clothing silhouettes across all 16 heroes.
- Stepped edges on buttons and crisp pixels on the island.
- A shared objective with a separate marker for each player.

## Colors

Gold marks the next action. Coral marks the hug button, and pale blue marks online play. Cream panels and dark plum lettering keep text legible over the turquoise sea.

**The Player Number Rule.** Pair red with 1 and blue with 2 on the roster and island markers. Either player can choose any hero.

## Typography

Use Pixelify Sans (`Pixel`) for headings and short commands. The [wordmark](src/art.js) has its own hand-drawn letters. Onest carries names, counts and paragraphs. Keep dialog copy within 46ch and let headings wrap in both languages.

## Layout

Keep the island clear between the objective at the top and the player selectors and actions at the bottom. Respect the safe-area offsets in [style.css](style.css).

| Viewport | What changes |
| --- | --- |
| Aspect ratio ≤ 4/5 | The title uses the portrait shoreline. |
| Width ≤ 715px | The objective moves below the tools. Portraits and numbers replace player names and key hints. |
| Width ≤ 540px | The two builders stay side by side. The two play options stack. |
| Height ≤ 540px and width ≥ 540px | The objective returns to the top row and the bottom controls shrink. |

## Elevation & Depth

Light hits the top and left edges. A darker lower face gives a button its thickness. Pressing it reduces that face from 5px to 3px on a standard button, or from 7px to 3px on the main action.

## Shapes

Reuse the two 4px steps in `--cut` for panels and buttons. A 5px ink frame encloses each paper panel. Use rounded corners on name fields, counters and the objective. [Icons](src/icons.js) use a 16 × 16 grid.

## Components

- Use [btn and square](src/ui.js) for actions. A fine pointer lifts the button 2px on hover. Keyboard focus turns its face ice blue with a deep blue edge. Disabled buttons lose saturation and opacity.
- Keep names editable in [the pair picker](src/main.js). Show the hero’s name as a placeholder and leave space for the pencil. Keep the 14-character limit.
- In [the HUD](src/hud.js), lift the selected portrait 4px and point to it with a small arrow. Update `aria-pressed` with the selection. Tapping the objective reveals a hint.
- In the duet, repeat each key’s number and color in the score. On the roof, mark each placed piece with a check.

## Do's and Don'ts

- **Do** anchor new [character poses](src/actors.js) at the soles so the feet stay put during a wave.
- **Do** check the same action in English and Russian at 390px and 1440px.
- **Don't** smooth the game sprites. The postcard preview scales separately.
- **Don't** rely on animation to show a turn change. Keep the player number visible when motion is reduced.
