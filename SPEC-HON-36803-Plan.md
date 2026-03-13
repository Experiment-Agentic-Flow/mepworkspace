# SPEC-HON-36803-Plan

## 1. Overview

- Jira Ticket: `HON-36803`
- Issue Type: Story
- Summary: Show placeholder text when there are no bid breakdowns.
- Goal: Provide a clear empty-state message on the bid breakdowns page when an estimate has no default bid breakdown definitions.
- Success Criteria:
  - Empty-state appears only when data load is complete and the returned definition list is empty.
  - Grid remains visible when definitions exist.
  - EN/FR copy exactly matches ticket translation table text.
- Priority: Undecided
- Estimated Complexity: Low

### 1.1 Goals

1. Add a deterministic empty-state rendering path for the no-data condition.
2. Preserve existing behavior for estimates that already have bid breakdown definitions.
3. Deliver localized EN/FR copy under existing feature-scope transloco assets.

### 1.2 Non-Goals

1. Enabling bid breakdown creation/edit flows (`HON-36051` scope).
2. API/DTO contract changes.
3. Feature-flag strategy changes outside existing route/menu gating.

## 2. Current State and Problem Statement

The bid breakdown definitions container currently renders the grid after load completion, but does not provide explicit empty-state messaging when the API returns zero rows. This creates UX ambiguity for estimators and obscures the product limitation that bid breakdowns are not yet supported for that estimate context.

Current flow and constraints:
- Feature is already gated by `TruEst_BidBreakdown` in app routing/menu.
- Data retrieval already uses `BidBreakdownService.getBidBreakdownDefinitions()`.
- No backend write operations are involved in this story.

## 3. Requirements Mapping

### 3.1 Functional Requirements

- FR-1: When `FF TruEst_BidBreakdown` is enabled and estimate has no default bid breakdowns, show empty-state placeholder.
- FR-2: When estimate has default bid breakdowns, do not show empty-state placeholder.
- FR-3: Use exact ticket table translation copy.
  - EN title: `No Bid Breakdowns`
  - EN body: `Bid breakdowns are currently not supported within this estimate.`
  - FR title: `Pas de repartition des offres`
  - FR body: `Actuellement, les repartitions des offres ne sont pas prises en charge dans cette offre.`
- FR-4: Copy source must be ticket translation table text, not screenshot text.

### 3.2 Non-Functional Requirements

- NFR-1 Localization correctness for EN and FR.
- NFR-2 UX clarity: empty-state visible/readable without interaction.
- NFR-3 Regression safety: existing grid behavior unchanged when data exists.
- NFR-4 Feature-flag compliance with existing rollout context.

### 3.3 Acceptance Criteria Traceability

| Acceptance Criteria | Requirement Mapping | Verification |
| --- | --- | --- |
| Placeholder shown for no definitions (flag-enabled context) | FR-1, NFR-2, NFR-4 | Unit tests + manual check |
| Placeholder hidden when definitions exist | FR-2, NFR-3 | Unit tests |
| EN copy exact match (`en-US` and `en-GB` parity required) | FR-3, FR-4, NFR-1 | i18n key/value checks in `en-US.json` and `en-GB.json` + manual locale verification for `en-GB` |
| FR copy exact match | FR-3, FR-4, NFR-1 | i18n key/value checks in `fr.json` + manual locale check |
| Copy source is ticket table, not screenshot | FR-4 | Spec compliance + review checklist |

Traceability note: This story requires `en-GB` parity with `en-US` for the new empty-state keys and values.

## 4. Proposed Architecture and Design

### 4.1 Layering and Nx Fit

Affected projects:
- `hcui-bid-breakdowns-feature` (primary implementation)
- `hcui-bid-breakdowns-data-access` (existing read path reused)
- `hcui-bid-breakdowns-model` (no change)
- `hcui` app (existing route/menu flag gating remains unchanged)

Architecture remains within existing Nx boundaries:
- Feature container reads existing facade signals.
- No new cross-domain dependencies.
- No new library generation required.

### 4.2 UI Rendering Design

Container derives a computed signal:
- `showEmptyState = bidBreakdownDefinitionsLoaded() && bidBreakdownDefinitions().length === 0`

Template behavior is mutually exclusive:
- Render empty-state when `showEmptyState()` is true.
- Else render grid only when loaded and non-empty.

### 4.3 Localization Design

Translation keys under `bidBreakdownFeature` scope:
- `bidBreakdownDefinitionsEmptyState.title`
- `bidBreakdownDefinitionsEmptyState.body`

Critical copy-source rule:
- Translation values MUST be copied from the Jira ticket translation table text.
- Do NOT extract, infer, or normalize text from screenshot asset `image-2026-03-04-13-22-20-498.png`.

## 5. Backend/API Considerations and Validation Status

Backend services required: Yes

Reason:
- Empty-state condition depends on API returning zero entries from bid breakdown definitions endpoint.

Service dependency:
- Service: Estimate Closeout Service
- Token: `CLOSEOUT_CONFIG_BASE_URI`
- Dev base URL: `https://dev-services.trimbleplatform.ninja/closeouts`
- Stg base URL: `https://stg-services.trimbleplatform.ninja/closeouts`
- Prod-NA base URL: `https://services.trimbleplatform.com/closeouts`
- Prod-EU base URL: `https://euservices.trimbleplatform.com/closeouts`

Swagger evidence:
- Dev: `https://dev-services.trimbleplatform.ninja/closeouts/swagger/v1/swagger.json` (validated)
- Stg: `https://stg-services.trimbleplatform.ninja/closeouts/swagger/v1/swagger.json` (validated)
- Prod-NA: fetch parsing limitation in context tooling (non-blocking)
- Prod-EU: fetch parsing limitation in context tooling (non-blocking)

Endpoint used:
- `GET /BidBreakdownDefinition/{estimateId}`
- Auth: Bearer
- Response: `BidBreakdownDefinitionView[]`

Contract impact:
- No API changes
- No DTO/interface changes
- No auth scope changes

Backend validation status: PASSED

## 6. File-by-File Implementation Plan

### Phase 1: Container Logic

1. Update `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.ts`.
- Add `computed` import.
- Add `showEmptyState` computed signal from existing facade signals.

```typescript
readonly bidBreakdownDefinitionsLoaded = this.bidBreakdownFacade.bidBreakdownDefinitionsLoaded;
readonly bidBreakdownDefinitions = this.bidBreakdownFacade.bidBreakdownDefinitions;
readonly showEmptyState = computed(
  () => this.bidBreakdownDefinitionsLoaded() && this.bidBreakdownDefinitions().length === 0
);
```

2. Keep `ngOnInit` load flow unchanged.

### Phase 2: Template Rendering

1. Update `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.html`.
- Add empty-state block with transloco keys.
- Use mutually exclusive `@if / @else if` so grid and empty-state cannot both render.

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

### Phase 3: Styling

1. Update `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.scss`.
- Add minimal layout styles for readable, centered empty-state.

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

### Phase 4: Localization Assets

1. Update `libs/hcui/bid-breakdowns/feature/src/lib/assets/i18n/en-US.json`.
2. Update `libs/hcui/bid-breakdowns/feature/src/lib/assets/i18n/en-GB.json`.
3. Update `libs/hcui/bid-breakdowns/feature/src/lib/assets/i18n/fr.json`.

Add under `bidBreakdownFeature`:

```json
"bidBreakdownDefinitionsEmptyState": {
  "title": "No Bid Breakdowns",
  "body": "Bid breakdowns are currently not supported within this estimate."
}
```

French (exact ticket table text):

```json
"bidBreakdownDefinitionsEmptyState": {
  "title": "Pas de repartition des offres",
  "body": "Actuellement, les repartitions des offres ne sont pas prises en charge dans cette offre."
}
```

### Phase 5: Tests

1. Update `libs/hcui/bid-breakdowns/feature/src/lib/containers/bid-breakdown-definitions/bid-breakdown-definitions.component.spec.ts`.

Add coverage:
- Shows empty-state when loaded and list empty.
- Does not show empty-state when loaded and list has data.
- Does not show empty-state before loaded.

Example:

```typescript
it('should show empty-state when loaded and there are no bid breakdown definitions', () => {
  bidBreakdownFacade.bidBreakdownDefinitions = signal([]);
  bidBreakdownFacade.bidBreakdownDefinitionsLoaded = signal(true);
  fixture.detectChanges();

  const el = fixture.nativeElement.querySelector('[data-testid="bid-breakdown-empty-state"]');
  expect(el).toBeTruthy();
});
```

### Phase 6: Validation Commands

- `nx test hcui-bid-breakdowns-feature --testPathPattern=bid-breakdown-definitions.component.spec.ts`
- `nx lint hcui-bid-breakdowns-feature`

Optional if routing/menu touched in implementation branch:
- `nx test hcui --testPathPattern=app-routing.module.spec.ts|menu-definition.spec.ts`

## 7. Testing Strategy

### 7.1 Unit Testing

Focus area:
- Conditional rendering branches for empty/non-empty/not-loaded states.
- Template binds correct transloco keys.

### 7.2 Integration/Contract Confidence

- No API contract changes.
- Existing service contract verified via dev/stg Swagger evidence.
- Existing facade/service path reused; integration risk is low.

### 7.3 Manual Testing

1. Enable `TruEst_BidBreakdown`.
2. Open estimate with no default bid breakdowns -> navigate to bid breakdowns page -> verify empty-state.
3. Switch locale EN/FR -> verify exact text values.
4. Switch locale to `en-GB` -> verify empty-state title/body match `en-US` values exactly.
5. Verify i18n key presence and values for `bidBreakdownDefinitionsEmptyState.title` and `bidBreakdownDefinitionsEmptyState.body` in:
  - `en-US.json`
  - `en-GB.json`
  - `fr.json`
6. Open estimate with default bid breakdowns -> verify grid renders and empty-state is hidden.

## 8. Security Considerations

Threat surface:
- No new endpoint exposure.
- No new write operation.
- No new token/cookie handling.

Primary controls:
- Keep copy in transloco JSON and template binding (no unsafe HTML rendering).
- Do not use `bypassSecurityTrust*`.
- Preserve existing auth/feature-gating behavior already enforced by routing/menu.

Security validation checklist:
- No hardcoded credentials.
- No direct `innerHTML` usage introduced.
- No new unmanaged subscriptions required for this change.

## 9. Risks, Mitigations, and Rollout Strategy

### 9.1 Risks and Mitigations

1. Risk: Wrong translation key path leads to missing copy.
- Mitigation: Unit tests assert rendered title/body and key presence in all locale files.

2. Risk: Both empty-state and grid render simultaneously due to conditional regression.
- Mitigation: Enforce `@if / @else if` branch exclusivity and test both paths.

3. Risk: French text altered by normalization/auto-correction.
- Mitigation: Lock to ticket table source text for this story and review diffs carefully.

4. Risk: Confusion from Swagger path casing mismatch.
- Mitigation: Do not alter existing working service path in this story.

### 9.2 Rollout Strategy

- No new feature flag required.
- Deploy through normal `FF TruEst_BidBreakdown`-gated surface already in place.
- Validate in dev/stg with both empty and non-empty estimate fixtures before production rollout.

## 10. Acceptance Criteria Checklist

- [ ] Empty-state appears when loaded list is empty.
- [ ] Empty-state does not appear when list has definitions.
- [ ] EN title/body exactly match ticket table text.
- [ ] FR title/body exactly match ticket table text.
- [ ] Copy source explicitly confirmed as ticket table text, not screenshot.
- [ ] Existing route/menu feature-flag behavior remains unchanged.

## 11. Open Questions

1. Should empty-state behavior be enforced when `TruEst_BidBreakdown` is disabled, or only in the enabled context?
2. Is unaccented FR copy intentionally approved for this story scope?
3. Are analytics needed for empty-state impressions?

## 12. References

- Requirement Brief: `BRIEF-HON-36803.md`
- Technical Context: `CONTEXT-HON-36803.md`
- Architecture patterns: `.github/skills/nx-patterns/SKILL.md`
- Security guidance: `.github/instructions/security.instructions.md`
