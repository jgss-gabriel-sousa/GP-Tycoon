# Economic Balance & Wage Formulas Reference

## Driver Wage Calculation Model

A driver's demanded wage is calculated primarily as an exponential function of their `pace`, modified by `reputation` and `age`:

$$\text{BaseSalary} = \left(\frac{\text{Pace}}{100}\right)^4 \times 55\,000\,000$$

### Tier Breakdown
| Driver Tier | Pace Range | Typical Annual Wage | Examples |
| :--- | :--- | :--- | :--- |
| **Elite Champions** | 94 - 99 | $35,000,000 - $55,000,000 | Verstappen, Hamilton |
| **Race Winners** | 88 - 93 | $18,000,000 - $34,000,000 | Leclerc, Norris, Alonso |
| **Solid Midfield** | 80 - 87 | $6,000,000 - $17,000,000 | Gasly, Ocon, Albon |
| **Backmarkers** | 72 - 79 | $1,500,000 - $5,000,000 | Tsunoda, Sargeant, Zhou |
| **Rookies / Reserves** | < 72 | $500,000 - $1,200,000 | F2 Graduates |

---

## Team Bankruptcy & Softlock Prevention
If `team.cash < 0`:
1. Team enters administration status (`team.inDebt = true`).
2. R&D developments are locked.
3. If debt exceeds $25,000,000, emergency sponsor buyout or asset liquidation is triggered to prevent hard state crash.
