# Data Schemas & Constraints Reference

## 1. Circuit Schema (`data/circuits.js`)
```typescript
interface Circuit {
  abbrev: string;          // 3-letter capital abbreviation (e.g. "INT")
  circuit: string;         // Track name (e.g. "Interlagos")
  country: string;         // 2-letter ISO country code (e.g. "BR")
  baseLapTime: number;     // Lap time in seconds (e.g. 70.5)
  rainChance: number;      // 0 - 100 percentage
  laps: number;            // Number of race laps (e.g. 71)
  straights: number;       // Straight-line weight (0 - 100)
  corners: number;         // Cornering weight (0 - 100, straights + corners = 100)
  crashMulti?: number;     // Multiplier for incident probability (default: 1.0)
}
```

## 2. Driver Schema (`data/driversData.js`)
```typescript
interface Driver {
  name: string;
  team: string;            // Team name matching teamsData key, or "Sem Equipe"
  status: string;          // "1º Piloto" | "2º Piloto" | "Piloto de Testes" | "Livre"
  age: number;             // 17 - 45
  country: string;         // 2-letter ISO country code
  speed: number;           // 1 - 100 (Single-lap qualify potential)
  pace: number;            // 1 - 100 (Race pace consistency factor)
  years_in_f1: number;
  titles: number;
  gps: number;
  wins: number;
  podiums: number;
  poles: number;
  contractRemainingYears: number;
  salary?: number;         // In thousands
}
```

## 3. Team Schema (`data/teamsData.js`)
```typescript
interface Team {
  name: string;
  country: string;
  supporters: number;      // Millions of fans
  politicalForce: number;  // 1 - 10 (influences regulations)
  engine: string;          // Key from enginesData
  engineContract: number;  // Remaining years
  bg_color: string;        // Hex code for --bg
  border_color: string;    // Hex code for --border
  font_color: string;      // Hex code for --text
  titles_color: string;    // Hex code for --titles
  cash: number;            // In thousands (e.g. 100000 = $100M)
  boardTrust: number;      // 0 - 100
  supportersTrust: number; // 0 - 100
  driver1: string;         // Key from driversData
  driver2: string;         // Key from driversData
  test_driver: string;     // Key from driversData
  car: {
    speed: number;         // 1 - 100
    downforce: number;     // 1 - 100
    reliability: number;   // 1 - 100
  };
}
```
