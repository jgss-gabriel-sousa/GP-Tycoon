---
name: localization-manager
description: >-
  Use this skill when adding or updating multi-language strings, translating UI components,
  or standardizing text with LOC() in GP-Tycoon.
---

# Localization Manager Skill

This skill guides you through maintaining and expanding the multi-language localization system in GP-Tycoon.

## System Architecture
- **Translation Engine:** `scripts/translation.js` exports `LOC(key)`.
- **Key Convention:** Keys are case-insensitive and looked up by lowercased key + language code suffix:
  `dict[key.toLowerCase() + "_" + game.game_language]`
- **Active Languages:**
  - `PT` (Portuguese, default)
  - `EN` (English, in progress)
- **Dictionary Files:** Located in `localization/*.json` (e.g. `base_PT.json`, `base_EN.json`).

---

## Step-by-Step Procedure for Localizing Text

### Step 1: Identify Hardcoded Strings
Look for hardcoded UI strings in `views/` or template literals (e.g. `"Piloto de Testes"`, `"Desenvolvimento do Carro"`).

### Step 2: Add Keys to Localization Dictionaries
In `localization/base_PT.json`:
```json
{
  "car_development_PT": "Desenvolvimento do Carro",
  "technical_team_PT": "Equipe Técnica"
}
```
In `localization/base_EN.json`:
```json
{
  "car_development_EN": "Car Development",
  "technical_team_EN": "Technical Team"
}
```

### Step 3: Use `LOC()` in Views
Import `LOC` and replace the hardcoded string:
```javascript
import { LOC } from "../../scripts/translation.js";

// Inside HTML template
const label = LOC("car_development") || "Desenvolvimento do Carro";
```

Consult [loc_guidelines.md](./references/loc_guidelines.md) for naming patterns and fallback rules.
