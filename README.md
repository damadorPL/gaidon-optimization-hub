# Gaiadon: Eternal Quest — Companion & Optimization Hub

All-in-one companion and optimization dashboard for **Gaiadon: Eternal Quest** (`v0.9.8950 EA`), built from decoded game tables and live `savedata.bin` decryption.

## Quick Start

1. Run `start_hub.bat` (or `node sync_save.js --serve` from this directory).
2. Open `http://127.0.0.1:8765` in your browser.
3. The hub watches your live Godot save (`%APPDATA%\Godot\app_userdata\Gaiadon- Eternal Quest\savedata.bin`), decrypts it, updates `data/savedata_summary.json` and `data/bundle.js`, and pushes live updates via SSE (`/api/events`). You can also use **Load JSON Save** in the UI.

## Features

- **Multi-Select Optimization Sheet (1st / Default Tab)**:
  - Combine any conditions (`Hero DPS`, `Doomed Spire`, `Bosses & Onslaught`, `Divinity DPS`, `Trial Floor 2,400`, `Max Favour XP`, `Max Medallion XP`, `Max Crafting/Gemcutter XP`, `Max Gold & Loom`, `Max Corruption`, `Max Char & Discipline XP`, `Max Apotheosis Levels`, `Max Festival Tokens`) or use 1-click Quick Presets (including `Max Favour XP` hybrid and `Max Favour XP (Pure)`) and saved custom presets.
  - **Survivability / Balanced / Glass Cannon** mode switch + **Weekly Event (2×)** checkbox (Mothership 2× Favour XP & 2× Festival Tokens) affecting stat weights, Hero/Gem/Pet/Relic scoring, and Trials Boons/floor projections.
  - **Stat Changes (% to Overall)** across all 7 active systems (Essences, Gems, Pets, Heroes, Relics, Trials Boons, Apotheosis), **Stat Changes After Affix/Suffix Rolls (% to Overall)**, **Per-Relic legal Affix/Suffix roll proposals + Relic Fragment costs** (`20k` affix, `25k` suffix, `30 × tier²` tier, `floor(f × 0.5)` floor, `tier >= 5` secondary stat gating), and **Trials Boons BiS + Respec check** (showing `None` when Step 5/6 are already optimal).
- **Character Stats (2nd Tab)**:
  - Tracks **91** in-game stats across **5 collapsible panels** (**Offense**, **Defense**, **Celestium**, **Utility & Progression**, and **Pets**) with editable in-game baselines, **8-Bucket Sources (Active → Next)** (`Primary`, `Bonus`, `Multiplier`, `Mastery`, `Apotheosis`, `Gemcraft`, `Taverncraft`, `Soulcraft`), live preset projections, and **Overflow / Multi-Tier** indicators (Multi-Crit tiers, cap overflow).
- **Optimal Farm Floor (3rd Tab)**: Dedicated Celestium Trials floor optimizer (verified against `Celestium.gd` / `Divinities.gd`: `1.018^1.2` HP scaling, `1.01^1.2` Atk scaling, `8.0/s` Divinity Atk Spd cap, `60%` Divinity DR cap, and `~161 KPM` wave-spawn cap across `-1..+1` 50-floor breakpoints) with Pure vs Hybrid and All-Modes comparison.
- **Upgrade Progress (4th Tab)**: Full Top-12 Relic upgrade roadmap (Rarity, Tier, Floor, floor-gate locks, fragment costs), proposed Relic Affix/Suffix rolls, and unowned craftable Gems.
- **Setup Guides**: Single tab with live-save-driven sub-views for Doomed Spire & Bosses, Celestium Trials Floor 2,400 Push, and Campaign / Wave Farming (remembers active tab, preset conditions, mode, and collapsed panels across reloads).
- **Craftable Gems Tracker**: Owned status, current level/rarity vs Gemcutter level requirements, recipe lock status, and missing materials.
- **Bucket Lab & Owned Relics Audit**: Interactive 8-bucket formula calculator (`attribute.gdc`, supporting shorthand/scientific notation) and full owned relic breakdown.

## Project Files

- `index.html`, `styles.css` — Frontend companion dashboard layout and dark theme.
- `js/data.js`, `js/optimizer.js`, `js/views.js`, `app.js` — Modularized data/constants, optimization & floor-modeling engine, UI views, and app entry point.
- `sync_save.js` — Live `savedata.bin` (`GDEC` AES-256-CFB) decryptor, summary builder, HTTP server, and SSE watcher.
- `start_hub.bat` — Windows launcher for `sync_save.js`.
- `data/game_tables.json` — Decoded in-game tables (stats, heroes, pets, boons, gems, essences, relics & `relic_pools`, apotheosis).
- `FINDINGS.md` — Verified game formulas, caps, overcaps, and progression notes.
- `optimization_sheet.csv` — Exportable optimization snapshot.
