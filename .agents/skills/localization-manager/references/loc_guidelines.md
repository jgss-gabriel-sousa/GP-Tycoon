# Localization Guidelines Reference

## Naming Conventions
- All dictionary keys should be lowercase snake_case: `[domain]_[term]_[LANG]`.
- Example: `menu_team_title_PT`, `menu_team_title_EN`.
- Keep keys descriptive and avoid ambiguous abbreviations.

## Safe Fallback Strategy
Since `LOC(key)` will return undefined if a key is missing or fails to fetch:
```javascript
// Recommended pattern with explicit fallback:
const displayTitle = LOC("menu_standings") || "Temporada & Classificação";
```

## Adding New Language Support
To add a new language (e.g. Spanish - `ES`):
1. Create `localization/base_ES.json`.
2. Add call to `dictAppend("base_ES")` in `scripts/translation.js`.
3. Add Spanish option to `views/viewGameOptions.js` language selector.
