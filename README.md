# Gaiadon: Eternal Quest — Optimization Hub

Interactive DPS, Celestium Trials, and progression optimization dashboard for **Gaiadon: Eternal Quest** (`v0.9.8950 EA`), built from decoded game tables and live `savedata.bin` decryption.

## Quick Start

1. Run `start_hub.bat` (or `node sync_save.js` from this directory).
2. Open `http://127.0.0.1:8765` in your browser.
3. The hub automatically watches your live Godot save (`%APPDATA%\Godot\app_userdata\Gaiadon- Eternal Quest\savedata.bin`), decrypts it, updates `data/savedata_summary.json` and `data/bundle.js`, and pushes live updates via SSE (`/api/events`). You can also use **Load JSON Save** in the UI.

## Features

- **Multi-Select Optimization Sheet**:
  - Combine any conditions (`Hero DPS`, `Doomed Spire`, `Bosses & Onslaught`, `Divinity DPS`, `Trial Floor 2,400`, `Max Favour XP`, `Max Medallion XP`, `Max Crafting/Gemcutter XP`, `Max Gold & Loom`, `Max Corruption`, `Max Char & Discipline XP`, `Max Festival Tokens`) or use 1-click Quick Presets and saved custom presets.
  - **Glass Cannon / Survivability** mode switch affecting stat weights, Hero/Gem/Pet/Relic scoring, and Trials Boons targets.
  - **Stat Changes (% to Total)** breakdown per step, **Projected DPS Multiplier Gain** banner, **Per-Relic legal Affix/Suffix roll proposals + Relic Upgrade Priority**, **Trials Boons BiS + Respec check**, and **Optimal Celestial Farm Floor** (`-3..+3` 50-floor breakpoints).
- **Setup Tabs**: Doomed Spire & Bosses, Celestium Trials Floor 2,400 Push, and Campaign / XP / Gold / Crafting.
- **Craftable Gems Tracker**: Owned status, current level/rarity vs Gemcutter level requirements, and missing materials.
- **8-Bucket Multiplier Calculator & Owned Relics Audit**: Interactive 8-bucket formula calculator (`attribute.gdc`) and full owned relic breakdown.

## Project Files

- `index.html`, `styles.css`, `app.js` — Frontend dashboard and optimization engine.
- `sync_save.js` — Live `savedata.bin` (`GDEC` AES-256-CFB) decryptor, summary builder, HTTP server, and SSE watcher.
- `start_hub.bat` — Windows launcher for `sync_save.js`.
- `data/game_tables.json` — Decoded in-game tables (stats, heroes, pets, boons, gems, essences, relics & `relic_pools`, apotheosis).
- `data/savedata_summary.json` & `data/bundle.js` — Generated save summary and browser bundle.
- `FINDINGS.md` — Verified game formulas, caps, overcaps, and progression notes.
- `optimization_sheet.csv` — Exportable optimization snapshot.
