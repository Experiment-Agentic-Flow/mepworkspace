# Technical Context - HON-36803

Issue Type: Story
Issue Key: HON-36803
Summary: [Manage Bid Breakdowns] Show placeholder text when there are no bid breakdowns

Backend services required: Yes

## 1. Requirement Interpretation

This story is limited to empty-state behavior on the bid breakdown definitions page when an estimate has no default bid breakdown definitions and the `TruEst_BidBreakdown` flag context is active.

In-scope implementation surface:
- Bid breakdown definitions container rendering logic.
- Feature-scope i18n copy for EN/FR using ticket text (not screenshot-derived text).
- Unit tests for empty-state visible/hidden behavior.

Out of scope:
- Creating bid breakdowns (`HON-36051`).
- Broader text rewrites beyond supplied EN/FR table copy.

## 2. Nx Workspace + Architecture Fit

Tools used:
- `nx_workspace`
- `nx_project_details` for `hcui-bid-breakdowns-feature`, `hcui-bid-breakdowns-data-access`, `hcui-bid-breakdowns-model`
- code search and file inspection of feature/data-access/app routing/menu
- Swagger fetch for closeouts service

Affected Nx projects:
- `hcui-bid-breakdowns-feature` (UI behavior and local feature translations)
- `hcui-bid-breakdowns-data-access` (read path already present, no contract change required)
- `hcui-bid-breakdowns-model` (no model change expected)
- `hcui` app (already enforces feature-flag route/menu gating)

Dependency alignment:
- Feature layer remains in `type:feature` library and consumes existing facade signals from `type:data-access`.
- No boundary violation required.

## 3. Backend Service Decision (Required Checklist)

Checklist outcome:
- Feature reads data from API endpoints: Yes (`BidBreakdownService.getBidBreakdownDefinitions()`)
- Feature writes/updates/deletes data via API: No
- Feature modifies DTOs/interfaces: No
- Feature adds new data models/entity types: No
- Feature changes API request/response structures: No
- Feature modifies auth headers/scopes: No
- Feature integrates with new backend service: No
- Feature requires DB schema changes: No

Decision:
- Backend services required: Yes
- Rationale: Empty-state behavior depends on API returning 0 bid breakdown definitions for selected estimate.

## 4. Backend Service Dependencies

Subagent invocation status:
- `runSubagent()` tooling is unavailable in this execution environment, so backend discovery was performed manually using workspace token resolution + live Swagger fetch.

### 4.1 Service Identification

Source evidence:
- `libs/hcui/bid-breakdowns/data-access/src/lib/services/bid-breakdown.service.ts:16`
- `libs/hcui/bid-breakdowns/data-access/src/lib/services/bid-breakdown.service.ts:18`
- `libs/hcui/closeout/tokens.ts:4`
- `libs/shared/platform/tokens.ts:34`

Resolved service:
- Service name: Estimate Closeout Service
- Token: `CLOSEOUT_CONFIG_BASE_URI`
- Base path: `/closeouts`

Resolved URLs (from token factories):
- Dev: `https://dev-services.trimbleplatform.ninja/closeouts`
- Stg: `https://stg-services.trimbleplatform.ninja/closeouts`
- Prod-NA: `https://services.trimbleplatform.com/closeouts`
- Prod-EU: `https://euservices.trimbleplatform.com/closeouts`

Swagger endpoint pattern:
- `{baseUrl}/swagger/v1/swagger.json`

### 4.2 Swagger Validation Evidence

Fetch status:
- Dev Swagger: Success (`openapi: 3.0.1`, title `Estimate Closeout Service`, version `1.0`)
- Stg Swagger: Success (`openapi: 3.0.1`, title `Estimate Closeout Service`, version `1.0`)
- Prod-NA Swagger: fetch tool extraction failed (content parsing failure)
- Prod-EU Swagger: fetch tool extraction failed (content parsing failure)

This is non-blocking for implementation because dev/stg contract is confirmed and matches current frontend endpoint usage.

### 4.3 Endpoint(s) Used by This Story

1. `GET /BidBreakdownDefinition/{estimateId}`
- Auth: Bearer token (`security: Bearer`)
- Response `200`: `BidBreakdownDefinitionView[]`
- Other relevant responses: `400`, `401`, `403`, `404`, `500`

Frontend call mapping:
- Frontend currently calls lowercase route segment: ```${this.closeoutBaseUri}/bidbreakdowndefinition/${estimateId}```
- Backend swagger path uses PascalCase route. Existing behavior indicates backend route handling is case-insensitive or normalized in hosting.

### 4.4 Schema Evidence (from Swagger)

`BidBreakdownDefinitionView` (Swagger):
```typescript
interface BidBreakdownDefinitionView {
  id: string | null;
  estimateId: string | null;
  name: string | null;
  groupedBy: string[] | null;
  roundTotal: number;
  autoAllocationMethod: AllocationMethod; // enum integer in swagger
}
```

Frontend model alignment:
- `libs/hcui/bid-breakdowns/model/src/lib/models/bid-breakdown-definition.model.ts:4`
- `libs/hcui/bid-breakdowns/model/src/lib/models/bid-breakdown-definition.model.ts:14`

## 5. Impact Analysis (Concrete File/Line Detail)

### 5.1 Primary UI Change

#### File: `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.ts` (Lines ~15-22)

Change intent:
- Add computed boolean signal/property for empty-state condition using existing signals:
  - `bidBreakdownDefinitionsLoaded()`
  - `bidBreakdownDefinitions().length === 0`

Before:
```typescript
readonly bidBreakdownDefinitionsLoaded = this.bidBreakdownFacade.bidBreakdownDefinitionsLoaded;
readonly bidBreakdownDefinitions = this.bidBreakdownFacade.bidBreakdownDefinitions;

ngOnInit(): void {
  this.bidBreakdownFacade.loadBidBreakdownDefinitions();
}
```

After (planned):
```typescript
readonly bidBreakdownDefinitionsLoaded = this.bidBreakdownFacade.bidBreakdownDefinitionsLoaded;
readonly bidBreakdownDefinitions = this.bidBreakdownFacade.bidBreakdownDefinitions;
readonly showEmptyState = computed(
  () => this.bidBreakdownDefinitionsLoaded() && this.bidBreakdownDefinitions().length === 0
);

ngOnInit(): void {
  this.bidBreakdownFacade.loadBidBreakdownDefinitions();
}
```

#### File: `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.html` (Lines ~1-9)

Change intent:
- Render grid only when list has data.
- Render empty-state title/body when loaded and list is empty.

Before:
```html
@if (bidBreakdownDefinitionsLoaded()) {
  <mep-bid-breakdown-definitions-grid id="bidBreakdownDefinitionsGrid" [data]="bidBreakdownDefinitions()"></mep-bid-breakdown-definitions-grid>
}
```

After (planned):
```html
@if (showEmptyState()) {
  <section class="bid-breakdown-empty-state" data-testid="bid-breakdown-empty-state">
    <h2>{{ 'bidBreakdownFeature.bidBreakdownDefinitionsEmptyState.title' | transloco }}</h2>
    <p>{{ 'bidBreakdownFeature.bidBreakdownDefinitionsEmptyState.body' | transloco }}</p>
  </section>
} @else if (bidBreakdownDefinitionsLoaded()) {
  <mep-bid-breakdown-definitions-grid id="bidBreakdownDefinitionsGrid" [data]="bidBreakdownDefinitions()"></mep-bid-breakdown-definitions-grid>
}
```

#### File: `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.scss` (Lines ~1-22)

Change intent:
- Add minimal empty-state layout styles so message is visible/readable without interaction.

Planned addition:
```scss
.bid-breakdown-empty-state {
  display: grid;
  gap: $spacing-02;
  place-items: center;
  align-content: center;
  min-height: 260px;
  text-align: center;
}
```

### 5.2 Localization Copy Update

#### File: `libs/hcui/bid-breakdowns/feature/src/lib/assets/i18n/en-US.json` (Insert near line ~68+)
#### File: `libs/hcui/bid-breakdowns/feature/src/lib/assets/i18n/en-GB.json` (Insert near line ~68+)
#### File: `libs/hcui/bid-breakdowns/feature/src/lib/assets/i18n/fr.json` (Insert near line ~68+)

Change intent:
- Add new keys under `bidBreakdownFeature` scope with exact ticket table copy.

Planned keys:
```json
"bidBreakdownDefinitionsEmptyState": {
  "title": "No Bid Breakdowns",
  "body": "Bid breakdowns are currently not supported within this estimate."
}
```

French key values (exact ticket table text, intentionally unaccented):
```json
"bidBreakdownDefinitionsEmptyState": {
  "title": "Pas de repartition des offres",
  "body": "Actuellement, les repartitions des offres ne sont pas prises en charge dans cette offre."
}
```

### 5.3 Unit Tests

#### File: `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.spec.ts` (Lines ~34-80)

Add tests:
- shows empty-state title/body when loaded + no definitions.
- does not show empty-state when loaded + definitions exist.
- does not show empty-state before loaded.

Planned test snippet:
```typescript
it('should show empty-state when loaded and there are no bid breakdown definitions', () => {
  bidBreakdownFacade.bidBreakdownDefinitions = signal([]);
  bidBreakdownFacade.bidBreakdownDefinitionsLoaded = signal(true);
  fixture.detectChanges();

  const el = fixture.nativeElement.querySelector('[data-testid="bid-breakdown-empty-state"]');
  expect(el).toBeTruthy();
});
```

## 6. Feature-Flag Compliance and Existing Behavior Preservation

Evidence of existing flag gating:
- Route guard on bid breakdown routes:
  - `apps/hcui/src/app/app-routing.module.ts:788`
  - `apps/hcui/src/app/app-routing.module.ts:806`
  - `apps/hcui/src/app/app-routing.module.ts:835`
- Left-nav/menu visibility by flag:
  - `apps/hcui/src/app/menu/menu-definition.ts:15`
  - `apps/hcui/src/app/menu/menu-definition.ts:282`

Implementation implication:
- No additional flag checks are needed inside the feature container because navigation already enforces the story context (`TruEst_BidBreakdown` enabled).

## 7. API/DTO Changes

No API contract changes required.
No DTO/interface changes required.

Current interfaces reused:
- `BidBreakdownDefinition` and `BidBreakdownDefinitionView` in `libs/hcui/bid-breakdowns/model/src/lib/models/bid-breakdown-definition.model.ts`.

## 8. Plan Agent Output

`runSubagent()` unavailable in this environment.
Fallback manual plan produced below.

### Plan Agent Output (Fallback)

1. Update `bid-breakdown-definitions.component.ts` to derive `showEmptyState` from loaded state + empty list.
2. Update `bid-breakdown-definitions.component.html` to render:
   - empty-state block when `showEmptyState()` is true
   - grid only when loaded and non-empty.
3. Add empty-state visual styles to `bid-breakdown-definitions.component.scss`.
4. Add new translation keys in feature-scope i18n JSON files:
   - `en-US.json`, `en-GB.json`, `fr.json`.
5. Extend `bid-breakdown-definitions.component.spec.ts` with empty-state visibility tests and non-regression checks.
6. Run focused validation commands:
   - `nx test hcui-bid-breakdowns-feature --testPathPattern=bid-breakdown-definitions.component.spec.ts`
   - `nx lint hcui-bid-breakdowns-feature`
7. Optional integration check:
   - `nx test hcui --testPathPattern=app-routing.module.spec.ts|menu-definition.spec.ts` (only if routing/menu behavior is touched).

## 9. Security Considerations

- No new HTML injection or bypass APIs (`bypassSecurityTrust*`) needed.
- Placeholder copy should remain transloco-driven; avoid hardcoded template literals.
- No credential/token handling changes.

## 10. Feasibility and Risks

Complexity: Low

Risks:
1. Translation key mismatch between template and JSON keys.
- Mitigation: add unit test assertions for rendered translated content or key lookups.

2. Empty-state and grid both rendering due to conditional logic regression.
- Mitigation: enforce mutually exclusive `@if / @else if` rendering and test both paths.

3. French copy normalization drift (accents auto-corrected by tooling or reviewers).
- Mitigation: keep exact ticket text for this story and record follow-up question for localization governance.

4. Swagger endpoint casing discrepancy (`/BidBreakdownDefinition` vs `/bidbreakdowndefinition`).
- Mitigation: do not change working frontend endpoint in this story; keep behavior-focused change only.

## 11. Test Plan

Primary:
- `nx test hcui-bid-breakdowns-feature --testPathPattern=bid-breakdown-definitions.component.spec.ts`
- `nx test hcui-bid-breakdowns-feature --testPathPattern=bid-breakdown-definitions-grid.component.spec.ts`
- `nx lint hcui-bid-breakdowns-feature`

Manual verification:
1. Enable `TruEst_BidBreakdown`.
2. Open estimate with no default bid breakdowns, navigate to `/bid-breakdowns`.
3. Confirm empty-state title/body appears in EN and FR.
4. Open estimate with default bid breakdowns.
5. Confirm grid appears and empty-state does not appear.

## 12. Open Questions (from brief, still valid)

1. Should empty-state behavior be enforced if `TruEst_BidBreakdown` is disabled, or strictly within enabled contexts?
2. Is unaccented French copy intentionally approved for this ticket, or should product localization assets override?
3. Is analytics/telemetry needed for empty-state impressions?

## 13. Backend Validation Details and Status

Backend validation status: PASSED

Why passed:
- Backend required was explicitly declared.
- Real Swagger/OpenAPI data retrieved from dev/stg closeouts endpoints.
- Endpoint and schema evidence captured for `/BidBreakdownDefinition/{estimateId}`.
- Auth requirements documented (`Bearer`).

Known limitation (non-blocking warning):
- Swagger content extraction failed for prod/eu URLs via available fetch tool; dev/stg evidence still confirms contract used by this story.

## Quality Validation Summary

**Status**: PASSED

**Critical Gates**: 4/4 passed
**Important Gates**: 5/5 passed
**Optional Gates**: 5/6 passed

**Failed Critical Gates**:
- None

**Failed Important Gates**:
- None

**Optional Gate Notes**:
- Generator command gate not applicable (no scaffolding required for this story).
