# Gaiadon: Eternal Quest — DPS Analysis & Optimization Findings

**Save Snapshot**: `v0.9.8950 EA` (`2026-12-04 22:03:02`)
**Progression**: Ascension `90,210` | Transcendence `3,006` | Apotheosis `300` | Map `56` | World Tier `69` (Max) | Divinity `01` Zarethion (Lvl `500`, Rank `4`)

---

## 1. Exact Game Mechanics & Formulas (Verified from `Gaiadon.exe`)

1. **Multiplicative Stat Buckets (`Classes/attribute.gdc`)**:
   Every attribute computes its total as:
   $$\text{Total} = \text{BASE} \times \left(1 + \frac{\text{MODIFIER}}{100}\right) \times (1 + \text{MULTIPLIER}) \times \left(1 + \frac{\text{MASTERY}}{100}\right) \times \left(1 + \frac{\text{APOTHEOSIS}}{100}\right) \times \left(1 + \frac{\text{GEMCRAFT}}{100}\right) \times \left(1 + \frac{\text{TAVERNCRAFT}}{100}\right) \times \left(1 + \frac{\text{SOULCRAFT}}{100}\right)$$
   **Takeaway**: Empowering a stat in an empty or small bucket (`GEMCRAFT`, `MASTERY`, `MULTIPLIER`) yields a far larger multiplicative DPS gain than adding to an already-saturated bucket.

2. **Multi-Crit Scaling (`Scripts/utils.gdc -> calculate_crit`)**:
   - `Crit Rate` has **no cap**.
   - Above `100%`, total guaranteed hits per attack = `floor(crit / 100)`, plus `(crit % 100)%` chance for `+1` extra hit.
   - `Crit Damage` multiplies every critical hit.

3. **Attack Speed Cap (`Data/constants.gdc -> Caps`)**:
   - `ATTACK_SPEED` is hard-capped at **`11.0` attacks/sec**.
   - `The Nerf Bringer` (`16`) overrides attack duration to `5 - 5 * (REDUCE_SKILL_ISSUE / 100)`, which is **slower** than `11.0/s` unless `REDUCE_SKILL_ISSUE > 98.18%`.

4. **Elemental Damage (`Scripts/utils.gdc -> get_element_damage_against_enemy`)**:
   - Each of the 4 elements (`Fire`, `Water`, `Nature`, `Shadow`) adds `final_damage * (ElementDmg + AllElementDmg - (EnemyRes - Pen - AllPen))%`.
   - `ALL_ELEMENT_DAMAGE` boosts **all 4 elements simultaneously** (`4×` value per point vs. a single-element stat).

---

## 2. Optimal Setups by Content

### A. Trials / Floor 2,400 Push (Celestium Trials — Trial of Veyloris, Max Floor `2,400`)
*(Current progress: Floor `2,119 / 2,400`, Highest Cleared `2,118`, `183` KPM, Favour `30/40`.)*
Your current Trials setup is tuned for **Favour XP & Tanking** (`0` points in `Divine Power`, `Heavenly Precision`, `Heavenly Wrath`, and Curse `07` active giving enemies `+150% HP`).
- **Trials Boons (`90` points)**:
  - `01 Divine Power`: **20/20** (`+200%` Divinity Attack)
  - `03 Heavenly Precision`: **15/15** (`+30%` Divinity Crit Rate)
  - `04 Heavenly Wrath`: **20/20** (`+200%` Divinity Crit Damage)
  - `02 Divine Vitality`: **20/20** (`+200%` Divinity HP)
  - `05 Celestial Armor`: **15/15** (`+45%` Divinity Dmg Reduction)
  - Remove Curse `07` (`Trial of Enduring Foes`) when pushing DPS/floors.
  - **Empowered Slots (3)**: **`01 Divine Power`**, **`04 Heavenly Wrath`**, **`03 Heavenly Precision`**.
- **Essences (9 Empowered)**: Keep `27 Might of Valhalla`, `28 Blood of Valhalla`, `29 Eldryn's Protection`, `30 Archon's Boon` in slots `01–04`; put `03`, `04`, `21`, `25`, `07` in slots `05–09` (if hero stats also feed or for hybrid clears).
- **Gems (12)**: `21–25` (Shard of Fallen Beasts) + `42–43` (Legacy of the eternal) + **`44 Divinity's Embrace` + `45 Astral Heart`** (Archon's Covenant = Empowered Boon Strength + Divinity Attack/HP) + `26 Bloodforce`, `28 Deadeye`, `36 Ironheart`.
- **Relics (12)**: Keep your current 12 Divinity-focused relics equipped (`r_16_24040`, `r_17_24619`, `r_08_24673`, `r_12_25067`, `r_19_25184`, `r_01_24303`, `r_03_24252`, `r_11_24070`, `r_20_37675`, `r_06_24224`, `r_05_24709`, `r_15_24686`).

### B. Bosses & Onslaught Boss DPS (Boss Hunt / Endless Onslaught Tiers 242–2000+ / Incursion Titans)
*(Note: Endless Onslaught bosses `32, 85, 86, 152` are all Rank `DEMON` / `TITAN` single-target fights — `BOSS_DAMAGE` is 100% active, while Splash Damage, Kill Count, and Slay Chance do not apply.)*
- **Essences (9 Empowered)**:
  1. `25 Myrralin Power` (`ATTACK` — Gemcraft)
  2. `07 Khael'dar Fury` (`ATTACK` — Mastery)
  3. `02 Aegaryn Might` (`ATTACK` — Multiplier)
  4. `23 Torvath Strength` (`ATTACK_PER_LEVEL`)
  5. `21 Vaeralyn Unity` (`ALL_ELEMENT_DAMAGE`)
  6. `03 Sharuun Precision` (`CRIT_RATE`)
  7. `04 Zyrrak's Wrath` (`CRIT_DAMAGE`)
  8. `09 Vyrmor Dominance` (`BOSS_DAMAGE`)
  9. `17 Fyralis Flame` (or `20 Umbralyn Shadows`)
- **Gems (12)**:
  - `21–25` (Shard of the Fallen Beasts)
  - `42–43` (Legacy of the eternal — Achievement Mastery)
  - `37 Infernal Edge` + `40 Blackpulse` (**2-pc Primal Convergence** = `ALL_ELEMENT_DAMAGE` Soulcraft)
  - `26 Bloodforce` (`ATTACK` + `ATTACK_PER_LEVEL` Soulcraft)
  - `28 Deadeye` (`CRIT_RATE` + `CRIT_DAMAGE` Soulcraft)
  - `36 Ironheart` (`ATTACK_PER_LEVEL` + `HP_PER_LEVEL` Soulcraft)
- **Pets (14)**:
  - **Crit Core (4)**: `100 Malphas`, `116 Volcanis`, `132 Grimvine`, `148 Oceanus` (all currently inactive!)
  - **Boss/Atk Core (3)**: `86 Ragnarok` (inactive!), `164 Cindralis`, `167 Thrynn`
  - **All-Ele/Atk Core (7)**: `99 Baelrith`, `115 Scaldrax`, `131 Scorpulon` (inactive!), `147 Inkstorm Enforcer` (inactive!), `155 Malakar`, `156 Eldertide Sentinel`, `157 Sir Denori of Doom`
- **Heroes (8)**:
  - Keep: `03 Seraphine`, `04 Valor`, `06 Whisperblade`, `11 Zephyr`, `14 Drakulya`
  - Swap `02 Mystia`, `08 Ser Galahad`, `09 Thron Stoneforge` → **`17 Overclocked Titan`**, **`10 Eva Frostbinder`**, **`05 Shadowstrike`**
  - Passive heroes (`12, 13, 15, 18, 19, 20`) are always active without equipping.
- **Relics (12)**:
  - Swap 2–3 pure-Divinity relics (`r_01_24303`, `r_12_25067`, `r_05_24709`) for unequipped Soulcraft DPS relics in your bag: **`r_10_24811`** (`SLAUGHTER` Attack), **`r_18_65781`** (Attack Speed + `INFERNAL` Boss Dmg), **`r_21_78363`** (`RELENTLESS` Attack Speed + `CONQUEST` Attack/Lvl).

### C. Campaign / Wave Farming DPS
- Same as **Bosses DPS**, except:
  - Swap Essence `09 Vyrmor Dominance` (`BOSS_DAMAGE`) → **`20 Umbralyn Shadows`** (or `18 Aqualion Tides` / `19 Lorwyn Thorns`) if farming non-boss waves.
  - Keep `02 Mystia` / `08 Ser Galahad` in Heroes if you want XP alongside DPS, or `168 Dragoonus` in Pets if Attack Speed < `11.0/s`.

### D. Apotheosis (Berserker & Elementalist Maxed at Paragon 15)
- All 4 disciplines (`Berserker`, `Elementalist`, `Pioneer`, `Druid`) have `perma_active: true` (`4,805` total points, `3,288` assigned, `1,517` unspent).
- **Berserker (`0`)** and **Elementalist (`1`)** are **already at max level** for Paragon `15` (standard skills cap at `95`).
- **Pioneer (`2`)** (`0`, `7–12`) and **Druid (`3`)** (`3–9`, including `Timmy's Favor` at lvl `20`) still have unmaxed skills where remaining points can go.
