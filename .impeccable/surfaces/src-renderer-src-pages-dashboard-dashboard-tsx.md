---
version: 1
slug: "src-renderer-src-pages-dashboard-dashboard-tsx"
primary_target: "src/renderer/src/pages/Dashboard/Dashboard.tsx"
related_targets: ["src/renderer/src/pages/Dashboard/dashboardData.ts"]
---

# Dashboard anual

Mode: Operate. Existing surface extension; preserve the incumbent Chakra UI system, typography, theme, navigation, and service contracts. Code-first; no generated assets.

Audience: gestores da Obra da Piedade. Job: understand annual volume, spending by house, seasonality, and missing returns, with optional year comparison. Confirmed expenses: cash, card, baskets priced per reunion, clothes. Missing returns: atendimento.devolvido is false.

## Direction contract

**THESIS:** A single annual reporting workspace makes every total reconcilable through months and houses. Replace disconnected chart-local periods with shared filters.

**OWN-WORLD:** Preserve system sans, blue selection and data accents, neutral panel surfaces, full borders, and existing light/dark theme. Restrained color: blue for selected year, dashed slate for comparison, amber for missing returns. Managers read figures at a desktop during administration, so keep their current theme preference.

**STORY:** Select a year and house, optionally another year; read annual counts and cost components; identify high and low months; compare monthly history and house-level totals; export the same report.

**FIRST VIEWPORT:** Page heading and export action, labeled shared year/comparison/house controls, an inline three-measure annual summary and four cost components, followed by the monthly attendance chart. Main action is year selection. Shared filter changes update charts and detail tables together, without entrance animation.

**FORM:** Existing-surface extension under new-work section 3: inherit the established reporting composition and chart/table vocabulary. No concept or seed deal applies under that extension exception. The user confirmed reporting requirements, without requesting a replacement visual world.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Verification: calendar boundaries, zero months, missing links, no comparison baseline, historical basket prices, same-period cutoff, empty/error/loading states, dark/light, narrow desktop and mobile. No shipping raster assets.
