# Gaiadon: Eternal Quest — Game Mechanics & Formulas

Verified against `game_src/` (`v0.9.8950 EA`).

---

## 1. Multiplicative Stat Buckets (`Classes/attribute.gd`)
Every attribute computes its total as:
$$\text{Total} = \text{BASE} \times \left(1 + \frac{\text{MODIFIER}}{100}\right) \times (1 + \text{MULTIPLIER}) \times \left(1 + \frac{\text{MASTERY}}{100}\right) \times \left(1 + \frac{\text{APOTHEOSIS}}{100}\right) \times \left(1 + \frac{\text{GEMCRAFT}}{100}\right) \times \left(1 + \frac{\text{TAVERNCRAFT}}{100}\right) \times \left(1 + \frac{\text{SOULCRAFT}}{100}\right)$$

- `AttributeValueType` enum (`Scripts/enums.gd`): `t0=BASE (Primary)`, `t1=MODIFIER (Bonus)`, `t2=MULTIPLIER`, `t3=MASTERY`, `t4=APOTHEOSIS`, `t5=GEMCRAFT`, `t6=TAVERNCRAFT`, `t7=SOULCRAFT`.
- Empowering a stat in an empty or small bucket (`SOULCRAFT` / `t7`, `GEMCRAFT` / `t5`, `MASTERY` / `t3`, `MULTIPLIER` / `t2`) yields a larger multiplicative gain than adding to an already-saturated bucket (`MODIFIER` / `t1`).

---

## 2. Multi-Crit Scaling (`Scripts/utils.gd -> calculate_crit`)
- `CRIT_RATE` (and `DIVINITY_CRIT`) has **no cap**.
- Above `100%`, guaranteed hits per attack = `floor(crit / 100)`, plus `(crit % 100)%` chance for `+1` extra hit.
- `CRIT_DAMAGE` multiplies every critical hit.

---

## 3. Stat Caps & Overcaps (`Data/constants.gd`, `Scripts/Divinities.gd`, `Scenes/Hero/player.gd`)
- **Attack Speed**: Hero `ATTACK_SPEED` hard-capped at **`11.0`/s**; `DIVINITY_ATK_SPD` hard-capped at **`8.0`/s**.
- **Damage & HP Reduction**: `DAMAGE_REDUCTION` capped at **`50%`**; `DIVINITY_DMG_REDUCTION` capped at **`60%`**; `ENEMY_HP_REDUCTION` capped at **`50%`**.
- **Overcap Conversions (`Data/constants.gd -> overcap`)**:
  - `ATTACK_SPEED` → `ATTACK` (Mastery, `strength: 100`)
  - `ENEMY_HP_REDUCTION` → `ATTACK` (Mastery, `strength: 0.8`)
  - `GOLD_CRIT_RATE` → `PET_CARD_DROP_COUNT_BONUS` (Modifier, `strength: 2.5`)
  - `CHAMPION_SPAWN_RATE` → `INCURSION_TITAN_STREAK_REDUCE` (Base, `strength: 0.05`)
  - `DIVINITY_DMG_REDUCTION` → `DIVINITY_HP` (Multiplier, `strength: 0.01`)
- **`The Nerf Bringer` (`16`)**: Overrides attack duration to `5.0 - 5.0 * (REDUCE_SKILL_ISSUE / 100)` (`player.gd`), which is slower than `11.0/s` unless `REDUCE_SKILL_ISSUE > 98.18%`.

---

## 4. Elemental Damage (`Scripts/utils.gd -> get_element_damage_against_enemy`)
- Each element (`Fire`, `Water`, `Nature`, `Shadow`) adds `final_damage * (ElementDmg + AllElementDmg - (EnemyRes - Pen - AllPen))%`.
- `ALL_ELEMENT_DAMAGE` boosts all 4 elements simultaneously (`4×` value per point vs. a single-element stat).

---

## 5. Celestium Trials & Boons (`Scripts/Celestium.gd`, `Data/constants.gd`)
- **Favour XP**: `baseXp = 1 + floor(floor / 50)` (+ enemy affix rarity bonus), multiplied by `FAVOUR_XP_BONUS` (Relics/Essence `30` `BASE` × Gem `44`/Archon 2-pc/Boons `06–10` `MODIFIER`) and **Mothership Buff `04`** (`2×`).
- **Enemy Scaling**: `enemy_level = 1 + floor((floor - 1) * 1.2)`. HP (`110`) & Shield (`40`, bosses/Ironbound only) scale by `1.018^lvl`; Attack (`35`) scales by `1.01^lvl`.
- **Kill Speed**: `8.0/s` Divinity Atk Spd cap + `0.8s` `tower_wave_spawn_delay` across `min(7, 2 + floor((fl-1)/100))` enemies/wave caps 1-shot clears at `~161 KPM`.
- **Empowered Boons**: `4` slots unlock at Favour `10`, `20`, `30`, `40`. Empowered strength = `1.5 + 0.5 × empower_level + Archon's Covenant 2-pc (1 × (rarity + 1))` (`MAX_EMPOWER_LEVEL = 50`; e.g., `+7.0` at Divine R6).
- **DR Overcap**: `DIVINITY_DMG_REDUCTION` above `60%` converts into `DIVINITY_HP` `MULTIPLIER` (`+0.01` per `1%`), making Empowered `05 Celestial Armor` multiply Max HP far more than `02 Divine Vitality` once DR is overcapped.
- **v0.9.8950 EA Curse Bug (`Celestium.gd:112`)**: `enemy_stats.clear()` executes inside the `for boon in boons.boons` loop, so only the highest-numbered leveled boon keeps its enemy curse effect (Boon `11 >= 1` clears all enemy curse penalties).

---

## 6. Relic Upgrade Costs (`Scripts/relics_data.gd`, `Scripts/Mausoleum.gd`)
- **Affix Roll**: `20,000` Relic Fragments; **Suffix Roll**: `25,000` Relic Fragments (secondary affix/suffix stats unlock at `tier >= 5`).
- **Tier Upgrade**: `30 × next_tier²` (e.g., `T13 → T14` = `5,880` fragments; `max_tier = 14`; reachable cap `min(14, hiTier + 1)`).
- **Floor Upgrade**: `floor(new_floor × 0.5)` per floor step (`Mausoleum.gd:714-715`); hard cap `is_relic_max_floor` = `Divinities.get_max_floor("01")` = `2,400` once highest Transcendence ≥ `500` (`Divinities.gd:205-223`, `celestium_data.gd:15`). Stat scaling: `floor_multi = 1 + (floor / 100) × 0.08` (`Mausoleum.gd:420` → `2.92×` at `F2,400`). Note: `can_upgrade_relic_floor` (`Mausoleum.gd:720`) checks `get_max_floor_for_tier(hiTier)` (`2,200` in T13), while `floor_up_relic` (`Mausoleum.gd:727`) only checks `is_relic_max_floor` (`2,400`), and the hub targets `possibleFloor = 2,400` at `possibleTier = 14`.
- **Corruption**: Multiplies all relic stats (including frozen stats) by `1.0 / 1.5 / 2.0 / 2.5×` (None / Dread / Unholy / Eldritch).
- **Rarity Upgrade**: Levels via kills (`50k / 100k / 300k / 500k / 1.5M / 2.5M`), `0` Relic Fragments.

---

## 7. Festival Tokens (`Data/enemy_data.gd`, `Scripts/utils.gd`, `Data/fame_data.gd`, `Data/constants.gd`)
- **World Tier Bonus**: `wt_bonus = 1 + floor(world_tier / 5)` (`+14` tokens/drop at `WT 69`; Celestium gets `0` WT bonus).
- **Multipliers**:
  - `FESTIVAL_TOKEN` (capped at `500%`) — granted passively by heroes `12 Merlin`, `13 Eydís Veilkeeper`, `15 Vera Dawnwarden`, `18 Athena`, `19 Venus`, `20 Fallen Reclaimed`.
  - `DOUBLE_EVENT_TOKEN_CHANCE` (capped at `50%`) — Druid Skill `6` (`Druid’s Bounty`).
  - **Mothership Buff `02`** (`2×`).
- `KILL_COUNT_BONUS` speeds up kill counters only, not token drops.
