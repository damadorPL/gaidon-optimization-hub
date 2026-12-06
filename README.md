# Gaiadon: Eternal Quest — Companion & Optimization Hub

All-in-one companion and optimization dashboard for **Gaiadon: Eternal Quest** (`v0.9.8950 EA`), built from decoded game tables and live `savedata.bin` decryption.

## Setup

### Prerequisites
- **[Node.js](https://nodejs.org/)** (v18+ LTS recommended). No `npm install` or external dependencies are required — `sync_save.js` uses only built-in Node.js modules (`fs`, `os`, `path`, `crypto`, `http`).
  - Verify installation:
    ```bash
    node -v
    ```
- **Game Save File (`savedata.bin`)** *(for live auto-sync)*:
  - **Windows**: `%APPDATA%\Godot\app_userdata\Gaiadon- Eternal Quest\savedata.bin`
  - **macOS**: `~/Library/Application Support/Godot/app_userdata/Gaiadon- Eternal Quest/savedata.bin`
  - **Linux**: `~/.local/share/godot/app_userdata/Gaiadon- Eternal Quest/savedata.bin` (or `$XDG_DATA_HOME/...`)
  - *(No local save file? You can still start the server and use **Load JSON Save** in the UI.)*

### Running the Hub

1. **Windows**: Run `start_hub.bat` (opens `http://127.0.0.1:8765/` and starts the server), **or**
   **Cross-platform (CLI)**:
   ```bash
   node sync_save.js --serve
   ```
2. Open `http://127.0.0.1:8765` in your browser.
3. Click **Reload Live Save** in the UI (or let the file watcher auto-sync when `savedata.bin` changes) to decrypt your save, generate `data/savedata_summary.json` and `data/bundle.js`, and push live updates via SSE (`/api/events`).

> **Other CLI modes:**
> - `node sync_save.js` — One-off sync from `savedata.bin` without starting the HTTP server.
> - `node sync_save.js --from-json` — Rebuild `data/savedata_summary.json` and `data/bundle.js` from an existing `data/savedata.json`.

## Known Game Bugs (`v0.9.8950 EA`)

Verified in `game_src/` and modeled in the hub:

- **Celestium Trials Boon Curse Bug (`Celestium.gd:112`)**: `enemy_stats.clear()` executes inside the `for boon in boons.boons` loop, so only the highest-numbered leveled boon keeps its enemy curse penalty (e.g., leveling Boon `10` wipes Boons `07`/`08`/`09` curses, and putting `>= 1` point into Boon `11` clears all enemy curse penalties). You can toggle **Live v0.9.8950 Curse Bug** on the **Optimal Floor Farm** tab to compare live vs. intended curse behavior.
- **Relic Floor Upgrade Cap Mismatch (`Mausoleum.gd:720` vs `:727`)**: `can_upgrade_relic_floor` checks `get_max_floor_for_tier(hiTier)` (e.g., `2,200` at T13), whereas `floor_up_relic` only checks `is_relic_max_floor` (`2,400`), allowing relic floor upgrades past the nominal tier floor cap up to `2,400`.

## Features

- **Multi-Select Optimization Sheet (1st / Default Tab)**:
  - Combine any conditions (`Hero DPS`, `Doomed Spire`, `Bosses & Onslaught`, `Divinity DPS`, `Trial Floor 2,400`, `Max Favour XP`, `Max Medallion XP`, `Max Crafting/Gemcutter XP`, `Max Gold & Loom`, `Max Corruption`, `Max Char & Discipline XP`, `Max Apotheosis Levels`, `Max Festival Tokens`) or use 1-click Quick Presets (including `Max Favour XP` hybrid and `Max Favour XP (Pure)`) and saved custom presets.
  - **Survivability / Balanced / Glass Cannon** mode switch + **Weekly Event (2×)** checkbox (Mothership Buff `02`: 2× Favour XP & 2× Festival Tokens) affecting stat weights, Hero/Gem/Pet/Relic scoring, and Trials Boons/floor projections.
  - **Steps 1–6**: Essences (`9`), Active Gems (`12`), Active Pets (`14`), Active Heroes (`8`), Mausoleum Relics (`12` + legal Affix/Suffix roll proposals + fragment costs), and **Dynamic Trials Boons** (scales automatically to all available `trials_boons.total` points + Empowered slots).
  - **In-Game Rarity & Tier Colors**: Essences, Gems, Heroes, Pets (`PET_TIER_COLORS`), and Relics (`#d4943c` Prefix, rarity-colored Main Name, `#8a7fc8` Suffix) match in-game colors.
- **Upgrade Progress (2nd Tab)**: Full Top-12 Relic upgrade roadmap (Rarity, Tier, Floor, fragment costs), Pets Leveling & Corruption (`T5 / Lvl 200 / Corr 650`), Heroes Rarity & Corruption (capped to each hero's actual in-game max obtainable rarity), Proposed Relic Affix/Suffix Rolls, and Gems Leveling & Crafting (`R6 / Lvl 350`).
- **Character Stats (3rd Tab)**:
  - Tracks **91** in-game stats across **5 collapsible panels** (**Offense**, **Defense**, **Celestium**, **Utility & Progression**, and **Pets**) with editable in-game baselines, **8-Bucket Sources (Active → Next)**, live preset projections, and **Overflow / Multi-Tier** indicators.
- **Optimal Floor Farm (4th Tab)**: Dedicated Celestium Trials floor optimizer (verified against `Celestium.gd` / `Divinities.gd` / `divinity.gd`) across **`-3..+3`** 50-floor breakpoints with Pure vs Hybrid and All-Modes comparison, plus Doomed Spire (Map 58) World Tier &amp; map level calculator.
- **Setup Guides**: Live-save-driven sub-views for Doomed Spire & Bosses, Celestium Trials Floor 2,400 Push, and Campaign / Wave Farming (remembers active tab, preset conditions, mode, and collapsed panels across reloads).
- **Craftable Gems Tracker**: Owned status, current level/rarity vs Gemcutter level requirements, recipe lock status, and missing materials.
- **Bucket Lab & Owned Relics Audit**: Interactive 8-bucket formula calculator (`Attribute.gd`, supporting shorthand/scientific notation) and full owned relic breakdown.

## In-Game Mechanics & How It Works (Tutorial)

### 1. The 8-Bucket Multiplicative Stat System (`Attribute.gd`)
Every stat in **Gaiadon** is computed across 8 multiplicative buckets:
`Total = Primary × (1 + Bonus%) × Multiplier × (1 + Mastery%) × (1 + Apotheosis%) × (1 + Gemcraft%) × (1 + Taverncraft%) × (1 + Soulcraft%)`
- **Why diversity beats stacking**: Adding `+100%` to an empty bucket doubles your total (`2.0×`), whereas adding `+100%` to a bucket already at `1,000%` is only a `~9%` gain (`12/11`).
- **Overcaps**: Certain capped stats convert overflow into other stats (e.g., Attack Speed `11/s` → Mastery Attack, Enemy HP Reduction `50%` → Mastery Attack, Gold Crit `30%` → Pet Card Qty, Champion Chance `10%` → Incursion Titan Streak, Divinity DR `60%` → Multiplier Divinity HP).

### 2. Progression Chain & Dynamic Caps
- **Paragon**: `5 + floor(highest_cleared_floor / 200)` (`15` at F2,119; max **`17`** at F2,400).
- **Apotheosis**: `75 + 15 × Paragon` (`300` at Paragon 15; max **`330`** at Paragon 17).
- **Disciplines** (`Berserker`, `Elementalist`, `Pioneer`, `Druid`): max level `50 + 15 × Paragon` (`275` at Paragon 15).
- **Transcendence**: `50 + 6 × Apotheosis` (max `2,030` at Apo 330; older saves may sit higher from prior patches).
- **Ascension**: `30 × (Transcendence + 1)`.

### 3. Celestium Trials, Boons & Optimal Floor Farm
- **Zarethion (Divinity `01`)**: Rank `4` Virtue caps at Lv. `500`, Rank `5` Dominion caps at Lv. `600`; Divinity Attack Speed is capped at **`8.0/s`** and Divinity DR at **`60%`** (`2%` base + `6%` frozen per DR relic × corruption bonus, scaled by Boon `05` Celestial Armor).
- **Favour & Boons**: Favour grants **`3` Boon points/level** (max Lv. `40` = `120` pts). Empowered Boons multiply both stat gains and curse penalties by **`1.5 + 0.5 × Empower Level`**.
- **Floor Scaling**: Enemy HP scales by `1.018^1.2`/floor (`+2.16%/floor`), Enemy Attack by `1.01^1.2`/floor (`+1.20%/floor`), and Base Favour XP is `1 + floor(floor / 50)`. Wave spawn delay is `0.8s / min(7, 2 + floor((floor - 1) / 100))` (~`161 KPM` 1-shot cap at F501+).

### 4. Relics, Pets, Heroes, Gems & Festival Farming
- **Relics (`Mausoleum.gd`)**: Max Tier **`14`**, Max Floor **`2,400`**, Max Rarity **`6` (Divine)**. Upgrade costs: `30 × tier²` (tier), `floor(f × 0.5)` (floor), `20,000` (affix roll), `25,000` (suffix roll). Secondary base stats unlock at `tier >= 5`. Name colors: `#d4943c` Prefix • Rarity Color Main Name • `#8a7fc8` Suffix.
- **Pets (`pets.gd`)**: Max Tier **`5` (Titan)**, Lv. **`200`**, Corruption **`650`**. `PASSIVE` pet stats apply from your collection without equipping.
- **Heroes (`fame.gd`, `fame_data.gd`)**: **`8`** active slots (`1` base + `7` Fame), Corruption **`650`**. Current max obtainable rarities: **`R4`** (`01–11` via Fame + Blacksmith), **`R1`** (`14 Drakulya` via Fame 23–24, `17 Overclocked Titan` via Achievement 186), **`R0`** (`16`), and **`R5`** (Festival passives `12, 13, 15, 18, 19, 20`, always active).
- **Gems (`gems.gd`)**: Max Rarity **`6` (Divine)**, Max Level **`50 × (rarity + 1)`** (`350` at Divine).
- **Festival Tokens**: Farm **Normal Maps `54–57`** (`14` enemies/spawn) at **WT `69`** (`1 + floor(69 / 5) = +14` tokens/drop; Celestium gives `0` WT bonus).

## Project Files

- `index.html`, `styles.css` — Frontend companion dashboard layout and dark theme.
- `js/core/` (`constants.js`, `format.js`, `state.js`) — Static tables, display/formatting helpers, and live/persisted UI state.
- `js/engine/` (`celestium.js`, `scoring.js`, `optimizer.js`) — First-principles Celestium combat/floor simulator, cap-aware preset & gem-set scorer, and 6-step loadout optimizer.
- `js/views/` (`shared.js`, `sheet.js`, `upgrades.js`, `character.js`, `farmfloor.js`, `setups.js`, `tools.js`) & `app.js` — Per-tab UI renderers and app router/auto-sync entry point.
- `sync_save.js` — Live `savedata.bin` (`GDEC` AES-256-CFB) decryptor, summary builder, HTTP server, and SSE watcher.
- `start_hub.bat` — Windows launcher for `sync_save.js`.
- `data/game_tables.json` — Decoded in-game tables (stats, heroes, pets, boons, gems, essences, relics & `relic_pools`, apotheosis).
- `FINDINGS.md` — Verified game formulas, caps, overcaps, and progression notes.
- `optimization_sheet.csv` — Exportable optimization snapshot.
