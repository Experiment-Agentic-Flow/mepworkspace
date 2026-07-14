# EstMep - Trade Service Item Replace (UI) Test Plan

Jira: HON-38725

## Application overview

HCUI's Estimate detail page (`/estimate-takeoff`) exposes the Estimate Audit Trail grid and a left sidebar of takeoff sources. This scenario exercises the audit-trail *Replace* flow for a Trade Service line item, not the Catalog Create / Takeoff flow documented in the existing Trade Service takeoff specs.

The audit-trail grid is rendered by `<mep-takeoff-audit-trail>` and exposes a DevExtreme context menu on each data row. For non-assembly items the Replace action opens the bottom slider panel rendered by `<mep-takeoff-replace-item>`, which hosts a replacement search surface and a selected-replacement summary. The replace flow is triggered by the audit-trail grid's context menu item and commits via the shared replace endpoint.

## UI surfaces involved

- **Audit Trail** — `#auditTrailGrid`
- **Replace context menu** — row-level right-click menu item `Replace`
- **Replace slider panel** — `#replaceItemSlider`
- **Replacement search** — `<mep-content-search>` inside the Replace slider panel
- **Selected replacement item summary** — `mep-takeoff-selected-replacement-item-grid`
- **Commit button** — `#replaceItemButton`

## Backend flow

When a user replaces a Trade Service line item from the audit trail:

1. The audit-trail grid row is selected via the context menu `Replace` action.
2. The Replace slider panel opens and the user searches for a replacement item.
3. The user selects a replacement item and clicks the Replace button.
4. The client dispatches `EstimateTakeoffActions.replaceEstimateLineItem`, which the effect maps to `EstimateLineItemService.replaceEstimateLineItem(...)`.
5. The service issues **`POST /estimatelineitem/v1/{estimateId}/components/replace`**.
6. On success, the Replace slider panel closes and the audit-trail grid reloads with the updated item data.

## Test scenario

### 1. Replace an existing Trade Service audit-trail line item with another Trade Service item

**Spec:** `src/tests/est-mep/estimate-trade-service-item-replace.spec.ts`

**Seed:** `src/tests/est-mep/estimate.seed.spec.ts`

**Worker-scoped fixture:** `sharedTakeoffEstimate` provisions a deterministic Estimate and layers tree for every worker, so the test begins from an empty estimate detail page.

**Pre-conditions**

- The `loggedInContext` worker fixture has completed a live Cognito login and post-login WBS bootstrap.
- The seeded Estimate exists in the selected environment and includes the Trade Service provider.
- The seeded audit-trail contains at least one Trade Service line item eligible for replacement.

**Steps**

1. Navigate to `/all-estimates` and wait for the seeded Estimate row to appear.
2. Double-click the seeded Estimate row to open `/estimate-takeoff`.
3. Open the **Audit Trail** tab (`#estimateTakeoffAuditTrail`) if it is not already visible.
4. Select a Trade Service item row in the audit-trail grid.
5. Open the row-level context menu and click **Replace**.
6. Wait for the Replace slider panel (`#replaceItemSlider`) to become visible.
7. In the Replace panel, search for a replacement Trade Service item by provider/description.
8. Select the replacement item and verify it is shown in the selected replacement summary.
9. Register a `page.waitForResponse(...)` listener for `POST /estimatelineitem/v1/{estimateId}/components/replace` before clicking Replace.
10. Click the Replace button (`#replaceItemButton`).
11. Wait for the replace POST response and assert it returns success.
12. Wait for the Replace slider panel to close and the audit-trail grid to refresh.
13. Verify the audit-trail row reflects the replacement item.

## Expected outcomes

- The replace POST request is sent to `POST /estimatelineitem/v1/{estimateId}/components/replace` and returns a 2xx response.
- The Replace slider panel closes after the request succeeds.
- The audit-trail grid reloads and the replaced row is updated.
- The replaced row should show the selected replacement item's `itemDescription`, `catalog`, and any changed quantity/cost values.
- A stable verification should use the audit-trail row matcher rather than brittle fixed waits.

## Verification guidance

- Prefer a backend-driven assertion pattern when possible.
- If the replace response payload does not expose the full updated row, verify the audit-trail grid by the replacement item's visible description and the expected cell values after refresh.
- Use `AuditTrailGridPage` helpers from `apps/hcui-e2e/src/pages/audit-trail-grid.page.ts` for row selection, context-menu interaction, and row validation.

## Non-goals

- This spec does not cover creating a new Trade Service line item via the Catalog Takeoff flow.
- This spec does not cover assembly replace flows (`/v2/assemblylineitem/replace` or `/replaceAssembly`).
- This spec does not cover graphical/drawing-based replace workflows.
- This spec does not cover bulk replace across multiple selected rows.

## Notes

- The Replace flow is distinct from the create/takeoff flows exercised by `estimate-trade-service-item-takeoff.spec.ts` and `estimate-trade-service-item-takeoff-length.spec.ts`.
- The audit-trail replace action is implemented in `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-grid/takeoff-audit-trail-grid.component.ts` and the slider panel is implemented in `libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component.ts`.
- The backend replace endpoint is implemented by `libs/hcui/takeoff/estimate/data-access/src/lib/services/estimate-line-item.service.ts`.
