# Lovable output — Onno Alap (অন্য আলাপ)

Everything generated for the Bangladesh Police ranks episode.

| Folder | What's inside |
|---|---|
| `characters/` | 10 paper-craft character sheets (visitor, veteran inspector, young ASP, gate constable, senior SP, Roman comes stabuli, Constable Shahjahan 1971, naik, ASI, show host) |
| `storyboard/onno_alap_storyboard.png` | Full captioned 36-shot storyboard (0:00–5:00), Bengali titles + timecodes |
| `storyboard/shots/` | Individual stills s01–s36 |
| `videos/01_image_card_paper_craft_1min.mp4` | 1-minute Three.js cut using storyboard stills as paper cards, with narration |
| `videos/02_full_3d_from_scratch_1min.mp4` | 1-minute fully modeled Three.js version (low-poly), narration + Bengali subtitles |
| `videos/03_tabletop_diorama_3d_1min.mp4` | 1-minute tabletop-diorama Three.js rebuild matching the reference shot by shot, repo narration, no burned-in subtitles |
| `videos/04_diorama_2d_cutout_characters_1min.mp4` | **Latest:** 1-minute diorama with all characters and props as flat 2D paper cut-outs, repo narration |
| `threejs-diorama-scene/` | Source for the tabletop-diorama rebuild matching the reference frame by frame (`index.html`, `scene.js`, `world.js`, `people.js`, `tex.js`, render scripts) |
| `threejs-diorama-2d-cutouts/` | Latest version: same diorama set, but all characters and props (people, jeep, trees, agave, tea cup) are flat 2D paper cut-outs with die-cut white edges, turned toward camera |
| `reference-analysis/` | Contact sheets from analysing the reference video |
| `dev-checks/` | Test frames used while tuning |
| `narration.txt` | Script narration used for subtitles |

## Render the diorama scene
```
cd threejs-diorama-scene && npm install
bash all.sh   # renders 1800 frames (8 workers) and muxes projects/police-reference/audio/reference_1min.m4a
```
Note: shot 20 in the script says "6 out of 10" but 130,304 / 695,062 ≈ 19%.
