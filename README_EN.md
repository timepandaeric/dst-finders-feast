# Finder’s Feast Puzzle Solver for Don’t Starve Together (DST)

[简体中文](README.md) · English

**[Install the userscript](https://raw.githubusercontent.com/timepandaeric/dst-finders-feast/main/finders-feast.user.js)** · [Website](https://timepandaeric.github.io/dst-finders-feast/en/) · [Daily puzzle guide](https://timepandaeric.github.io/dst-finders-feast/en/#guide) · [FAQ](https://timepandaeric.github.io/dst-finders-feast/en/#faq)

This unofficial Tampermonkey userscript reads the latest scroll in English or Chinese during Klei’s [Finder’s Feast event](https://findersfeast.klei.com/). Solve the current puzzle, catch up on missed days, or check your progress. To play manually, search the guide by day or map object.

## Installation and automatic updates

1. Install and enable [Tampermonkey](https://www.tampermonkey.net/).
2. **[Install or update the helper](https://raw.githubusercontent.com/timepandaeric/dst-finders-feast/main/finders-feast.user.js)** and confirm in Tampermonkey.
3. Open or reload the [event page](https://findersfeast.klei.com/), sign in to Klei and choose **Scan** in the bottom right.

**Upgrading from a local copy** — For local versions up to v1.1.0, use the link above once. If you see two helpers, disable the older one. Keep automatic updates enabled in Tampermonkey. It periodically checks GitHub for a higher version and updates according to your settings. You can also check for updates manually from its menu.

### Checking for updates

Starting with v1.3.0, the helper checks the version in the GitHub userscript header when you open or reload the event. Successful checks are cached for one hour. Select **Check updates** in the footer to bypass the local cache. GitHub may cache a new release for a few minutes.

When a newer version appears, select **Update now**, confirm in Tampermonkey and reload the event. A failed background check leaves gameplay uninterrupted. You can retry manually. Tampermonkey’s own scheduled updates still work independently.

## Controls

![Finder’s Feast helper showing day 21 Deerclops instructions, progress and controls in English](docs/en.png)

| Control | Action |
| --- | --- |
| Scan | Open the table scroll and turn to the newest riddle without clicking puzzle targets. |
| Solve | Work on the current puzzle only. |
| Continue | Follow new scrolls in order. Stop on dialogs, unknown clues or missing feedback. |
| Stop / Esc | Cancel further actions. Previous clicks remain in effect. |
| Title | Drag to reposition, double-click to reset to the lower right, or hide the panel. |

Keep the tab in the foreground and avoid clicking the map while the helper runs. Check and dismiss a gift before choosing Continue again.

**Progress and rewards** use separate signals. The progress bar follows scroll order and new gifts observed during this session. A solved-looking map is an estimate. An old gift, a vanished object or a click count cannot prove delivery. Check your [Klei transaction history](https://accounts.klei.com/account/transactions).

## Coverage

| Days | Puzzles |
| --- | --- |
| 1–5 | Crates, berry bushes, Tallbird eggs, rabbits, gingerbread houses |
| 6–10 | Gold veins, logs, snowball buckets, pig houses, beehives |
| 11–15 | Merms, hounds, campfires, mushrooms, Bearger |
| 16 | Rescue the calves. Repeatedly tap the two fur piles by the herd on the right and the one at the lower left. |
| 17 | [Treeguards](https://dontstarve.wiki.gg/wiki/Finder%27s_Feast_Puzzles#Day_17). Tap one each at the top right, middle left and bottom right. |
| 18 | Marsh bubbles. Tap 8 bubble clusters in the upper marsh and 1 in the separate pond at the lower right to bring the Merms to the surface. |
| 19 | [Attract crows](https://keylol.com/t1058632-1-1). Tap the seeds on the right, lower right and lower left until crows land beside each pile. |
| 20 | Sandcastles. Pick up the red bucket at the top left and tap the five sand piles along the beach from left to right. |
| 21 | Find Deerclops. Tap the eye between the birchnut trees beside the Beefalo on the middle right of the map. |

Map landmarks and visual states were measured on a completed board. Clues were checked against [Klei’s localization catalog](https://github.com/kleientertainment/FindersFeastLocale). Gameplay references include the [Steam community guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3850873276) and [Keylol walkthrough](https://keylol.com/t1056982-1-1). No game artwork is bundled.

All 21 flows passed local simulations. On day 21, tapping the eye on the live map brought Deerclops out of the trees and a gift appeared on the table. We verified the Festive Mini Sign in Klei history. The helper recognizes Deerclops in the snow as evidence of a solved map.

For day 20, we verified all five castles and three castle designs on the live map and confirmed the Spools reward in Klei history. For this puzzle, “Map solved” means all five castles are visible. The helper does not read account transactions.

On day 19, we verified the latest scroll and all three seed locations on the live map. The first pile remained visible after three crows landed. The panel counts piles with nearby crows. The other two piles and the reward remain unverified.

For day 18, we checked the Chinese scroll, all nine locations and both bubble images on the live map. The panel counts visible matches. If no bubbles are detected, check the map and your reward history. The day 17 clue and three Treeguard locations were checked on the live map. The count shows how many Treeguards the helper recognizes. It cannot confirm completion by itself. On day 16, we located three piles on the live map and verified that the first one on the right revealed a calf. A complete live run and reward delivery remain unverified. Simulations cannot establish whether the live game accepts every click. Days 3 and 6 rely on temporary item ordering. Day 15 looks for a new object after crafting. Static map evidence is inconclusive on days 5 and 12. If needed, finish a step manually and scan again. New riddles need new rules.

## Troubleshooting

- **No panel** — Check whether the script is enabled and the extension can run on this site. Refresh the page. Only English and Simplified Chinese riddles are recognized.
- **Unexpected result** — Close the gift or book, let the map load and check Riddle and activity.
- **Privacy** — Local storage holds the panel position, language, last successful check time and version. The check requests the public script from GitHub without cookies, account details or game progress. It does not execute the downloaded code. The userscript reads no account credentials and makes no direct requests to reward endpoints.

## Development

Run `node site/build.cjs` to build both languages in `_site/`. On every push to `main`, GitHub Actions reads the version, install URL and puzzle guide from the userscript, extracts the release notes from both READMEs and deploys to GitHub Pages. Keep bilingual entries in `chapters` and `instructions` paired, one day per line.

Use Node.js 22, Chrome and `playwright-core` to run `node tests/map.cjs`. The tests use a local simulated map with all external requests blocked.

Run `node tests/updates.cjs` to test version comparisons, caching, timeouts and update notifications.

## Changelog

**1.7.0** — Added English and Chinese support for day 21 in Solve and Continue. The helper taps the exposed eye once and skips Deerclops if already found. It also recognizes the green gift, waits longer for slow scrolls and prompts you to scan again after a timeout.

**1.6.1** — Fixed a day 20 stall caused by a third castle design. The helper skips unfamiliar images and continues with known sand piles. After all five castles are visible, it prompts you to verify the reward separately.

**1.6.0** — Added bilingual support for day 20, automatic bucket pickup and a castle counter. When resuming, the helper picks up the bucket and retries once if a pile stays unchanged. It pauses on incomplete maps or failed retries.

**1.5.0** — Added bilingual day 19 support for Solve and Continue. The helper skips piles with nearby crows, waits for the map to respond and stops after 32 attempts per pile.

**1.4.0** — Added day 18 in both languages for Solve and Continue. Each run taps each recognized bubble cluster at most once and skips targets that have changed.

**1.3.0** — Added startup and manual update checks with an installation link for new versions. Fixed panel positioning when expanding on narrow screens.

**1.2.0** — Added day 17 in both languages for Solve and Continue. The helper matches Treeguards by position and appearance and skips mismatches. It now waits longer for the scroll to open on slow connections.

**1.1.1** — Added a direct GitHub installation link and enabled periodic updates through Tampermonkey.

**1.1.0** — Added bilingual detection, automatic rescue and a calf counter for day 16. The helper skips rescued calves, pauses after 32 unsuccessful taps per pile and stops on an unfamiliar scroll.

**1.0.2** — The panel compensates when you zoom out to view the map. Dragging, folding and resizing keep it inside the window. Run `node tests/zoom.cjs` to check zoom and drag behavior.

**1.0.1** — If Bearger is awake and its scroll is still the last one, the panel reports that the next scroll is unavailable. Scan labels an unknown clue as day 16 only when day 15 immediately precedes it. The panel shows the clue and stops without clicking map targets.

**1.0.0** — Initial standalone version with map landmarks, bilingual clue matching, single and continuous solving, draggable controls, activity log and cancellation.
