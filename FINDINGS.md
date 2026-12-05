# Gaiadon: Eternal Quest — Companion & Optimization Findings

**Save Snapshot**: `v0.9.8950 EA` (`2026-12-05`)
**Progression**: Ascension `90,210` | Transcendence `3,006` | Apotheosis `300` | Map `56` (Blightwood Grove) | World Tier `69` (Max) | Divinity `01` Zarethion (Lvl `500`, Rank `4`)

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

3. **Stat Caps (`Data/constants.gd -> Caps`, `Scripts/Divinities.gd`)**:
   - `ATTACK_SPEED` (Hero) is hard-capped at **`11.0` attacks/sec** (`DIVINITY_ATK_SPD` is hard-capped at **`8.0` attacks/sec**).
   - `DAMAGE_REDUCTION` (Hero) is capped at **`50%`** (`DIVINITY_DMG_REDUCTION` is capped at **`60%`**); `ENEMY_HP_REDUCTION` is capped at **`50%`**.
   - `The Nerf Bringer` (`16`) overrides attack duration to `5 - 5 * (REDUCE_SKILL_ISSUE / 100)`, which is **slower** than `11.0/s` unless `REDUCE_SKILL_ISSUE > 98.18%`.

4. **Elemental Damage (`Scripts/utils.gdc -> get_element_damage_against_enemy`)**:
   - Each of the 4 elements (`Fire`, `Water`, `Nature`, `Shadow`) adds `final_damage * (ElementDmg + AllElementDmg - (EnemyRes - Pen - AllPen))%`.
   - `ALL_ELEMENT_DAMAGE` boosts **all 4 elements simultaneously** (`4×` value per point vs. a single-element stat).

---

## 2. Optimal Setups by Content

### A. Trials / Floor 2,400 Push (Celestium Trials — Trial of Veyloris, Max Floor `2,400`)
*(Current progress: Highest Cleared `2,119`, Favour `30/40`. Optimal Favour Farm Floor optimizes `baseXp * favourMult * KPS` across survivable 50-floor breakpoints: `baseXp = 1 + floor(p_floor / 50)`, Enemy HP scales `1.018^1.2 ≈ +2.164%/floor`, Enemy Attack scales `1.01^1.2 ≈ +1.201%/floor`, Divinity Atk Spd cap `8.0/s` + `0.8s` wave-spawn delay caps 1-shot clears at `~161 KPM`, Empowered Boons scale by `1.5 + 0.5 × empower_level`, and **Mothership Buff `04`** gives `2×` Favour XP.)*
Your current Trials setup is tuned for **Favour XP** (`0` points in `Divine Power`, `Heavenly Precision`, `Heavenly Wrath`, and Curses `07–10` at `15`, with Curse `07` giving enemies `+150% HP`).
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
- **Relics (12)**: Keep your Divinity-focused Rarity 6 T14 relics (`r_16_24040`, `r_17_24619`, `r_08_24673`, `r_10_24811`, `r_19_25184`, `r_01_24303`, `r_03_24252`, `r_11_24070`, `r_20_37675`, `r_06_24224`, `r_05_24709`, `r_15_24686`); swap in `r_12_25067` (T13) where Divinity Crit/Attack outscores lower-relevance slots.
- **Relic Fragment Costs (`Scripts/relics_data.gdc`, `Scripts/Mausoleum.gdc`)**:
  - **Affix Roll**: `20,000` Relic Fragments; **Suffix Roll**: `25,000` Relic Fragments (secondary affix/suffix stats unlock at **`tier >= 5`**).
  - **Tier Upgrade**: `30 × next_tier²` (e.g. `T13 → T14` = `5,880` frags).
  - **Floor Upgrade**: `floor(new_floor × 0.5)` per floor step.
  - **Rarity Upgrade**: Levels via **kills** (`50k / 100k / 300k / 500k / 1.5M / 2.5M`), `0` Relic Fragments.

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
  - **Crit Core (4)**: `100 Malphas`, `116 Volcanis`, `132 Grimvine`, `148 Oceanus`
  - **Boss/Atk Core (3)**: `86 Ragnarok`, `164 Cindralis`, `167 Thrynn`
  - **All-Ele/Atk Core (7)**: `99 Baelrith`, `115 Scaldrax`, `131 Scorpulon`, `147 Inkstorm Enforcer`, `155 Malakar`, `156 Eldertide Sentinel`, `157 Sir Denori of Doom`
- **Heroes (8)**:
  - Keep: `03 Seraphine`, `04 Valor`, `05 Shadowstrike`, `06 Whisperblade`, `11 Zephyr`, `14 Drakulya`
  - Swap `02 Mystia`, `07 Raven` → **`17 Overclocked Titan`**, **`10 Eva Frostbinder`**
  - Passive heroes (`12, 13, 15, 18, 19, 20`) are always active without equipping.
- **Relics (12)**:
  - Swap lower-synergy Divinity relics (`r_01_24303`, `r_05_24709`) for Soulcraft DPS relics in your bag (`r_18_65781`, `r_21_78363`), keeping `r_10_24811` (`SLAUGHTER` Attack) equipped.

### C. Campaign / Wave & Festival Token Farming
- Same as **Bosses DPS**, except:
  - Swap Essence `09 Vyrmor Dominance` (`BOSS_DAMAGE`) → **`20 Umbralyn Shadows`** (or `18 Aqualion Tides` / `19 Lorwyn Thorns`) if farming non-boss waves.
  - Keep `02 Mystia` in Heroes for XP alongside DPS, or `168 Dragoonus` in Pets if Attack Speed < `11.0/s`.
  - **Festival Tokens (`Data/enemy_data.gdc`, `Scripts/utils.gdc`)**: Farm **Normal Maps 54–57** (`14` enemies/spawn, `max_wt: 69`, `min_lvl: 335k`) at **WT 69** (`wt_bonus = 1 + floor(69 / 5) = +14` tokens/drop — Celestium gets `0` WT bonus). `KILL_COUNT_BONUS` only speeds up kill counters, not token drops. Passive heroes `12 Merlin`, `19 Venus`, `20 Fallen Reclaimed` (`FESTIVAL_TOKEN`, `500%` cap), Druid Skill `6` (`DOUBLE_EVENT_TOKEN_CHANCE`, `50%` cap reached at lvl `40`), and **Mothership Buff `02`** (`2×`) stack with kill speed (`11.0/s` Atk Spd + 1-shot DPS).

### D. Apotheosis (All 4 Disciplines Maxed for Paragon 15)
- All 4 disciplines (`Berserker`, `Elementalist`, `Pioneer`, `Druid`) have `perma_active: true` (`4,805` total points, `3,288` assigned, `1,517` unspent).
- All 4 trees (`Berserker` `1,141` pts, `Elementalist` `1,046` pts, `Pioneer` `640` pts, `Druid` `461` pts) are **100% maxed for Paragon `15`** (`1,517` unspent points wait for Paragon `16+`).
