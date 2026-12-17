# Race Simulation Engine Reference

## File Architecture
- `scripts/championship/race-sim.js`: Core lap simulation loop, lap-time synthesis, tire degradation, incident generator.
- `scripts/championship/run-race-simulation.js`: Race orchestrator, tick controller, UI animation hooks, result aggregation.
- `scripts/championship/qualify-sim.js`: Single-lap qualifying shootout simulations.
- `scripts/championship/visual-race-sim.js`: Real-time race visualization renderers and leaderboard animations.

---

## Lap Calculation Breakdown

$$\text{LapTime} = \frac{\text{Base}}{55 + \text{TireDivider}} + \frac{\text{DriverF}^1}{\text{Base} \cdot 3 \cdot \text{RainF}}$$

### Variables & Inputs
- **`Base`**: `game.circuits[raceName].baseLapTime` (in seconds / minutes).
- **`TireDivider`**:
  - `H` (Hard): `0` (Baseline durability, slowest raw pace)
  - `M` (Medium): `0.1` (Balanced pace & wear)
  - `S` (Soft): `0.2` (Fastest raw pace, rapid wear)
  - `W` (Wet): `-0.2` (Used only in rain conditions)
- **`RainF`**:
  - Dry: `1.0`
  - Wet: `0.5` (Increases lap times and expands variance)

---

## Critical Safety Checks
1. **Division by Zero:** Always ensure `Base` is non-zero (circuits without `baseLapTime` fallback to `75`).
2. **Infinite Laps:** Ensure `raceDrivers[d].actualLap >= circuit.laps * SIMULATION_TICKS` triggers the chequered flag.
3. **Standings Sorting:** Sort drivers after each tick by `totalTime` ascending for all active drivers (`racing == true`), with retired drivers placed at the end sorted by laps completed descending.
