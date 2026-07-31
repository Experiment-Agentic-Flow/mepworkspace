# EstMep - Trade Service Item Replace Multiple (UI) Test Plan

Jira: HON-39028

## Application overview

HCUI's Estimate detail page (`/estimate-takeoff`) exposes the Estimate Audit Trail grid and a left sidebar of takeoff sources. This scenario validates the audit-trail _replace multiple identical instances_ flow for Trade Service items.

The Replace panel is opened from one selected audit-trail row by clicking the audit-trail Replace toolbar button (`#replace`). Bulk behavior is enabled by checking the Replace panel checkbox (`Replace N other identical item(s)`), not by selecting multiple rows in the grid.

## UI surfaces involved

- **Audit Trail** - `#auditTrailGrid`
- **Row selection checkbox** - `.dx-command-select` on a single audit-trail row
- **Replace toolbar button** - `#replace` (enabled after selecting a replaceable row)
- **Replace slider panel** - `#replaceItemSlider`
- **Replace identical items checkbox** - `#replaceCheckbox` in the Replace panel
- **Replacement search** - `<mep-content-search>` inside the Replace slider panel
- **Selected replacement item summary** - `mep-takeoff-selected-replacement-item-grid`
- **Commit button** - `#replaceItemButton`

## Backend flow

When a user replaces multiple identical Trade Service line items from the audit trail:

1. The user selects one eligible Trade Service row in the audit-trail grid.
2. The Replace slider panel opens via the audit-trail Replace toolbar button (`#replace`).
3. The user searches for and selects a replacement item.
4. The user checks **Replace N other identical item(s)** in the Replace panel.
5. The user clicks Replace to commit.
6. The client dispatches `EstimateTakeoffActions.replaceEstimateLineItem`, which maps to `EstimateLineItemService.replaceEstimateLineItem(...)`.
7. The service issues **`POST /estimatelineitem/v1/{estimateId}/components/replace`** with `isReplaceAllInstances=true`.
8. On success, the Replace slider panel closes and all identical rows are refreshed with replacement values.

## Test scenario

### 1. Replace identical Trade Service audit-trail line items in one action using the Replace panel checkbox

**Spec:** `src/tests/est-mep/estimate-trade-service-item-replace-multiple.spec.ts`

**Data setup source:** `src/tests/est-mep/estimate-trade-service-item-replace-multiple.spec.ts` (API helpers in the same file)

**Setup model used by this test:** The test uses the worker-shared takeoff project fixture and creates its own estimate, then seeds identical Trade Service line items using API helpers before opening the UI.

**Pre-conditions**

- The test user is authenticated and has access to create an estimate in the shared takeoff project fixture.
- Trade Service provider data is available for `tradeServiceCountCatalogNumber` (source item) and `tradeServiceReplaceCatalogNumber` (replacement item) from `envConfig.testData`.
- API setup creates one estimate and inserts identical Trade Service line items (count driven by `tradeServiceTakeoffCalls` from `envConfig.testData`; quantity/count value = 5).

**Steps**

1. Create an estimate in the shared takeoff project and seed identical Trade Service line items via API helper (`searchTerm = tradeServiceCountCatalogNumber`, `count = 5`; seeded row count = `expectedReplaceCount` derived from `tradeServiceTakeoffCalls`).
2. Store created ids for cleanup and assert original item description is non-empty.
3. Navigate to `/all-estimates`, open the created estimate, and wait for estimate page readiness.
4. Open the **Audit Trail** tab.
5. Poll audit-trail backend items until identical original-description rows equal `expectedReplaceCount`.
6. Click the first row selection checkbox (`.dx-command-select`).
7. Click the audit-trail Replace toolbar button (`#replace`) to open the Replace slider panel.
8. In Replace panel, click **Search** tab.
9. Set provider dropdown to **Trade Service**.
10. Search replacement term `tradeServiceReplaceCatalogNumber`.
11. Select the first search result.
12. Verify selected replacement grid shows the chosen replacement.
13. Check **Replace N other identical item(s)** by toggling `#replaceCheckbox` when not already checked.
14. Start `waitForResponse` listener for `POST /estimatelineitem/v1/{estimateId}/components/replace`.
15. Click **Replace Item**.
16. Assert replace response is successful; if not, fail with status + body.
17. Parse request payload and assert `isReplaceAllInstances === true`.
18. Parse request payload and assert `replacementComponent` exists.
19. Assert Replace slider panel closes.
20. UI verify: original description row count becomes `0`.
21. Backend verify via audit-trail API that `replacedCount === expectedReplaceCount`.
22. Backend verify via audit-trail API that `oldCount === 0`.
23. Backend verify all replaced rows have measure type containing `count`.
24. Backend verify all replaced rows have `quantity === 5`.
25. Backend verify all replaced rows have `catalog === 'Trade Service'`.
26. Resolve replacement row ids for cleanup.

## Expected outcomes

- The replace POST request is sent to `POST /estimatelineitem/v1/{estimateId}/components/replace` and returns a 2xx response.
- The replace request payload sets `isReplaceAllInstances` to `true`.
- The Replace slider panel closes after the request succeeds.
- The audit-trail grid shows replacement-description rows equal to `expectedReplaceCount` (seeded identical-row count).
- The original description no longer appears in the audit-trail grid.
- Each replaced row remains count-based and keeps expected quantity value (`5`).

## Verification guidance

- Prefer backend-driven assertions for response status and request payload (`isReplaceAllInstances`).
- Do not document this as grid multi-select behavior; this flow uses one selected row plus the Replace panel checkbox.
- If response payload fields are partial, verify by replacement description row count and original description disappearance after refresh.
- Use `AuditTrailGridPage` helpers from `apps/hcui-e2e/src/pages/audit-trail-grid.page.ts` for row selection, Replace toolbar action, and row validation.

## Non-goals

- This spec does not cover creating new Trade Service line items via the Catalog Takeoff flow.
- This spec does not cover assembly replace flows (`/v2/assemblylineitem/replace` or `/replaceAssembly`).
- This spec does not cover drawing-based replace workflows.
- This spec does not cover partial-success/error handling for mixed-validity item sets.

## Notes

- This bulk-replace flow extends the single-row replace behavior documented in `est-mep-estimate-trade-service-item-replace.md`.
- The audit-trail replace action is implemented in `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts` and the slider panel is implemented in `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component.ts`.
- The backend replace endpoint is implemented by `libs/hcui/takeoff/estimate/data-access/src/lib/services/estimate-line-item.service.ts`.
