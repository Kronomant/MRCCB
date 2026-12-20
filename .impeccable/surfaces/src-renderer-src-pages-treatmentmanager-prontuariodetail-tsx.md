---
version: 1
slug: "src-renderer-src-pages-treatmentmanager-prontuariodetail-tsx"
primary_target: "src/renderer/src/pages/TreatmentManager/ProntuarioDetail.tsx"
related_targets: ["src/renderer/src/pages/TreatmentManager/ProntuarioManager.tsx", "src/renderer/src/pages/TreatmentManager/prontuarioHistory.ts", "src/renderer/src/hooks/prontuario/useProntuarioHistory.ts"]
---

# Prontuário: consulta e edição

Mode: Operate. Refinement of the existing Chakra UI interface. The user requested fixes to editing and modal information organization while preserving the visual identity, confirmed on 14/12/2026.

Users: gestores da Obra da Piedade. Task: consult the record, review attendance and delivery history, edit registration data, and return to the updated record without losing context.

Keep neutral surfaces, existing system typography, blue primary actions, semantic status badges, the user's current light/dark theme, and the existing non-modal editing panel. No new imagery or motion.

Flow: list → details → editing panel → save or cancel → details. Direct editing from the list returns to the list. Protect unsaved edits and block switching during submission. Show save confirmation and preserve inputs on failure.

Modal: persistent header and footer, one scrolling body, registration details before attendance history, separated cash/card/clothes amounts and basket quantity, text observations, recent attendance first, keyboard-accessible horizontal table scrolling on narrow viewports.

Data: fetch attendance and delivery status together under the selected record query key; distinguish loading, empty, error and retry. Returned attendance takes priority over pending delivery. Count pending meetings including explicit pending deliveries without attendance. Do not price baskets without the historical meeting price.

Verification: real components with synthetic IPC data at desktop and mobile sizes, light/dark, empty and error, save/cancel/discard/retry, async record changes and query-cache refresh. No production database edits during review.
