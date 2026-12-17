---
name: race-simulation-engineer
description: >-
  Use this skill when modifying, calibrating, or debugging the race or qualifying simulation
  engines, lap time calculations, tire degradation models, weather effects, or safety car events in GP-Tycoon.
---

# Race Simulation Engineer Skill

This skill guides you through maintaining, debugging, and balancing the motorsport simulation engine in GP-Tycoon (`scripts/championship/race-sim.js`, `qualify-sim.js`, `run-race-simulation.js`).

## Core Simulation Pipeline

1. **Race Initialization (`status == "start"`):**
   - Initializes `raceDrivers` array from starting grid.
   - Evaluates circuit rain probability (`game.circuits[raceName].rainChance`).
   - Assigns initial tire compounds (`S`, `M`, `H` or `W` if wet) and sets `actualLap = 0`, `lapTime = 0`, `totalTime`.

2. **Simulation Tick Loop:**
   - Runs in discrete chunks (`SIMULATION_TICKS = 3` per lap).
   - Computes base lap time from `game.circuits[raceName].baseLapTime`.
   - Modulates lap time by:
     - Driver factor: `pace` adjusted by `constancy` variance: `rand(0, 100 - constancy)`.
     - Car factor: Circuit corners vs. car cornering, circuit straights vs. car straight-line speed.
     - Rain factor: Reduces grip and scales variance if wet.
     - Tire factor: `tireDivider` modifier (`S: 0.2`, `M: 0.1`, `H: 0`, `W: -0.2`) and tire wear progression.

3. **In-Race Events & State Transitions:**
   - Engine failures & crashes -> Marks driver `racing = false` and adds to `retires`.
   - Incident severity can trigger `vsc_flag` or `sc_flag`.
   - Pit stop strategies triggered when `tireLap` exceeds compound threshold.

---

## Step-by-Step Procedure for Adjusting Simulation Balance

### Step 1: Review Existing Formulas
Read [simulation_engine.md](./references/simulation_engine.md) to understand current coefficients and dependencies.

### Step 2: Calibrate Driver vs. Car Weighting
In `scripts/championship/race-sim.js`:
- Driver impact is determined by:
  ```javascript
  let pace = game.drivers[driverName].pace;
  let constancyVar = rand(0, 100 - game.drivers[driverName].constancy);
  pace -= constancyVar;
  pace /= 100;
  const driverF = (1 - pace) * randomF;
  ```
- Car impact is determined by:
  ```javascript
  const cornersF = (1 - (car.corners / 100)) * randomF * circuitCorners * rainF;
  const straightF = (1 - (car.straights / 100)) * randomF * circuitStraights * rainF;
  const carFactor = cornersF * straightF;
  ```
- **Rule of Thumb:** Car performance should account for ~65-70% of lap time potential, while driver skill accounts for ~30-35%.

### Step 3: Test Realistic Lap Times
Run a simulated race and confirm that lap times on standard tracks (like Monza, Silverstone, Interlagos) fall within reasonable boundaries:
- Lap time should match real-world benchmarks (e.g., 1:12 - 1:35 depending on track).
- Use `timeConvert(minutes)` from `scripts/utils.js` to ensure time outputs display correctly in MM:SS:mmm.

### Step 4: Verify Strategy & Retirements
- Ensure tire strategies create realistic undercut/overcut windows.
- Check that total retirements per race remain between 0 and 4 under normal dry conditions, and up to 6 in wet chaotic conditions.
