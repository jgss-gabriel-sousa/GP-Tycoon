---
name: data-curator
description: >-
  Use this skill when adding, updating, or validating motorsport data in GP-Tycoon, including drivers,
  teams, engines, sponsors, circuits, and season presets in db/*.json.
---

# Data Curator Skill

This skill guides you through maintaining and expanding the motorsport database in GP-Tycoon across `data/` and `db/`.

## Data Locations
- `data/circuits.js`: Circuit characteristics (laps, corner/straight ratio, base lap time, rain chance).
- `data/driversData.js`: Driver database (stats, age, career titles, poles, wins, contract).
- `data/teamsData.js`: Team configurations (colors, cash, car performance, drivers, academy).
- `data/enginesData.js`: Engine manufacturers & performance traits.
- `data/engineersData.js`: Chief technical staff attributes.
- `data/sponsorsData.js`: Sponsor deals, goals, and payouts.
- `db/[Season].json`: Pre-compiled seasonal snapshots (e.g. `2024.json`, `F1 2023.json`).

---

## Step-by-Step Procedure for Updating Data

### Step 1: Verify Schema Constraints
Always consult [data_schemas.md](./references/data_schemas.md) to ensure all required fields are populated with correct types and value bounds.

### Step 2: Adding a New Circuit
1. Open `data/circuits.js`.
2. Insert circuit object:
   ```javascript
   "Nome do GP": {
       abbrev: "XYZ",
       circuit: "Nome da Pista",
       country: "BR", // ISO 2-letter country code
       baseLapTime: 72.5, // Realistic pole/lap pace in seconds
       rainChance: 25, // Integer 0 to 100
       laps: 60,
       straights: 50, // Corners + Straights must total 100
       corners: 50,
       crashMulti: 1.0 // Optional multiplier (default: 1.0)
   }
   ```
3. Add track layout map image to `img/ui/tracks/[circuit_lowercase].png`.
4. Ensure flag image exists in `img/flags/[country_name].webp`.

### Step 3: Adding or Transferring a Driver
1. Open `data/driversData.js`.
2. Ensure values for `speed`, `pace`, `age`, and `country` are accurately assigned.
3. If assigned to a team, update corresponding `driver1`, `driver2`, or `test_driver` in `data/teamsData.js`.
4. Add portrait image to `img/drivers/[Driver Name].webp`.

### Step 4: Exporting Season Presets (`db/`)
When compiling a custom season snapshot:
- Ensure the JSON file is valid with no trailing commas.
- Validate matching entity keys between `teams`, `drivers`, and `championship.tracks`.
