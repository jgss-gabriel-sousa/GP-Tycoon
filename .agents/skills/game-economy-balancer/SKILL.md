---
name: game-economy-balancer
description: >-
  Use this skill when tuning the tycoon economy, including driver salaries, sponsor contracts,
  car development costs, prize money distribution, and bank loan mechanics.
---

# Game Economy Balancer Skill

This skill provides guidelines and numerical balance models for managing financial cash flows in GP-Tycoon.

## Currency Standard
- Financial values in `team.cash` are tracked in **thousands**:
  - `100,000` = $100 Million
  - `50,000` = $50 Million
  - `1,000` = $1 Million
- In user displays, multiply by 1,000 before passing to `NumberF(value, "ext")`.

---

## Cash Inflow & Outflow Balancing

### Inflows:
1. **Sponsor Contracts (`data/sponsorsData.js` & `views/viewSponsors.js`):**
   - Base payment per race (e.g. $1M - $5M depending on team reputation).
   - Bonus objective (e.g., finishing top-5 pays extra $2M).
2. **Championship Prize Money (`scripts/championship/end-season.js`):**
   - Paid at season completion based on Constructors Championship position.
   - P1 Constructor: ~$60M - $80M
   - P10 Constructor: ~$10M - $15M
3. **Bank Loans (`views/viewBank.js`):**
   - Quick capital injection with amortized interest deductions per race weekend.

### Outflows:
1. **Driver Salaries:**
   - Top Tier (Pace > 90, e.g. Verstappen, Hamilton): $30M - $50M / season.
   - Midfield (Pace 80 - 89): $8M - $18M / season.
   - Backmarker / Rookies: $1M - $5M / season.
   - Pay Drivers: Negative wage or supplementary sponsor contribution.
2. **Staff & Engineers (`data/engineersData.js`):**
   - Chief Designer / Technical Director: $3M - $8M / season.
   - Engineering department running costs per race.
3. **Engine Supply Contracts (`data/enginesData.js`):**
   - Customer engine fees: $15M - $25M per season (unless works team).
4. **Car Development Upgrades (`views/menus/menu-car-development.js`):**
   - Aero / Corner upgrade: ~$2M - $5M per iteration.
   - Engine / Straight-line upgrade: ~$3M - $6M per iteration.
   - Reliability package: ~$1.5M - $3M per iteration.

See [economy_balance.md](./references/economy_balance.md) for full mathematical tables.
