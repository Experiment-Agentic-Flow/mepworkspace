# Spec: MEPTW-6316

## 1. Overview

- Jira Ticket: MEPTW-6316
- Issue Type: Story
- Goal: Prevent Estimation Construct users without a valid or active entitlement for `FEA-SUB-EST-GC-BASE` from completing sign-in by wiring ECUI to the proven shared no-license path and by requiring backend/API confirmation before any checkout-failure case is reclassified as invalid-license.
- Success Criteria:
  - Users with a valid active entitlement continue through the existing ECUI login flow.
  - Users whose shared account lookup resolves to `CustomerActions.NoCustomerAvailable` do not remain logged in and are routed to `invalidLicense`.
  - Generic operational failures, including unconfirmed checkout failures, continue through the existing `apiError` behavior.
  - Full inactive/expired entitlement coverage is only considered complete when backend/API owners confirm a specific checkout-failure-to-`invalidLicense` contract; otherwise that coverage remains tracked as open dependency `OD-1`.
  - ECUI reuses the shared MEP invalid-license UI instead of introducing a new entitlement subsystem.
  - The no-license copy is ECUI-safe and does not mention Estimation MEP or LiveCount.
- Priority: Undecided
- Estimated Complexity: Medium
- Backend services required: Yes
- Backend validation status: Passed with evidence, with one non-blocking warning about public Swagger route parity versus the versioned `/v3|v4` client paths.

This story is an ECUI integration task, not a new licensing implementation. The verified technical context shows that ECUI already uses the shared MEP license flow through `apps/ecui/src/environments/environment.prod.ts`, `apps/ecui/src/app/module-configs/mep-license.config.ts`, and `apps/ecui/src/app/app.module.ts`. It also shows that `CustomerActions.NoCustomerAvailable` is the proven branch for no matching customer/entitlement outcomes, while inactive or expired entitlement may instead surface later as checkout failure. The implementation should therefore stay limited to ECUI route constants, app routing, login orchestration, ECUI i18n, and test coverage, while treating any checkout-failure-to-`invalidLicense` mapping as evidence-driven follow-up work unless backend/API owners confirm it during delivery.

## 2. Background & Context

Estimation Construct already requests the correct entitlement feature through the shared MEP license stack. The missing behavior is that ECUI does not currently react to the shared no-entitlement outcome the way HCUI and LiveCount do.

Verified context:
- ECUI already configures `FEA-SUB-EST-GC-BASE` in `apps/ecui/src/environments/environment.prod.ts`.
- ECUI already passes those license features into `SharedMepLicenseDataAccessModule.forRoot(...)` in `apps/ecui/src/app/module-configs/mep-license.config.ts` and wires the shared license modules in `apps/ecui/src/app/app.module.ts`.
- The shared customer and license flow dispatches `CustomerActions.NoCustomerAvailable()` when account lookup/customer discovery yields no matching customer or entitlement outcome.
- Inactive or expired entitlement may instead surface later as checkout failure during `loadLicense`, and current repository plus public backend evidence do not prove one universal mapping for those cases.
- HCUI and LiveCount already redirect that outcome to a shared `InvalidLicenseComponent` route.
- ECUI does not yet expose an `invalidLicense` route, does not redirect on `CustomerActions.NoCustomerAvailable`, and does not define `invalidLicense` translation keys in its locale files.

User scenario:
- As an estimator signing in to Estimation Construct, I should only enter the application when my account has a valid entitlement that includes `FEA-SUB-EST-GC-BASE`.
- If account lookup finds no matching customer or entitlement, I should see a no-license page and should not remain signed in.
- If inactive or expired entitlement instead fails during checkout, ECUI should only treat that as no-license after backend/API owners confirm the exact failure contract; otherwise the app should preserve the existing operational error handling.

Dependencies:
- Shared MEP license data-access flow in `libs/shared/platform/mep-license/data-access`
- Shared invalid-license UI in `libs/shared/platform/mep-license/feature`
- ECUI login orchestration and routing in `apps/ecui/src/app`
- MEP License API, already consumed by shared services
- Existing sibling-app patterns in `apps/hcui` and `apps/livecount`
- Open dependency `OD-1`: backend/API confirmation for any inactive-entitlement checkout-failure mapping

## 3. Requirements

### 3.1 Functional Requirements

- FR-1: ECUI sign-in must continue using the shared MEP license flow already configured for `FEA-SUB-EST-GC-BASE`.
- FR-2: ECUI must treat `CustomerActions.NoCustomerAvailable` as the proven invalid-license branch for no matching customer/entitlement outcomes and redirect those users to an invalid-license route before normal application access continues.
- FR-3: ECUI must expose a reusable invalid-license route backed by the shared `InvalidLicenseComponent`.
- FR-4: Users who land on `invalidLicense` through the proven no-customer/no-entitlement branch must not remain logged in; session cleanup must rely on the existing shared invalid-license behavior.
- FR-5: ECUI must preserve generic operational failures on the existing `apiError` behavior and must not broadly treat every `loadLicenseFailure` as invalid-license.
- FR-6: Any checkout-failure-to-`invalidLicense` mapping for inactive or expired entitlement requires explicit backend/API confirmation of the exact failure contract. Without that confirmation, the story must retain open dependency `OD-1` as the blocker for complete inactive-entitlement coverage beyond the proven `NoCustomerAvailable` path.
- FR-7: If backend/API owners confirm a specific inactive/expired entitlement failure contract during implementation, ECUI may map only that confirmed checkout failure to `invalidLicense` and must leave all other operational failures on `apiError`.
- FR-8: ECUI must add product-safe `invalidLicense` i18n keys in both `apps/ecui/src/assets/i18n/en-US.json` and `apps/ecui/src/assets/i18n/nl.json`.
- FR-9: The implementation must preserve the valid-entitlement login path and must not add a new entitlement client, new backend endpoint, or new library.
- FR-10: Unit, integration, and regression coverage must validate the proven redirect, route behavior, shared-session cleanup expectations, unchanged valid-license flow, preserved `apiError` behavior for generic failures, and any confirmed conditional checkout-failure mapping.

### 3.2 Non-Functional Requirements

- Performance: The change must stay within the existing login orchestration path and must not add redundant API calls.
- Security: The login gate must happen before protected-route access, must not add token persistence, and must preserve existing session-deletion behavior.
- Accessibility: Reused invalid-license UI must continue to use the existing shared component semantics and button interactions.
- Usability: Invalid-license messaging must be specific to Estimation Construct or generic, but must not mention other product names.
- Maintainability: Reuse the HCUI and LiveCount pattern rather than introducing app-specific license-check logic or duplicated shared components.

## 4. Technical Architecture

### 4.1 Nx Library Structure

No new libraries are required.

Existing application files to modify:
- `apps/ecui/src/app/app.constants.ts`
- `apps/ecui/src/app/app-routing.module.ts`
- `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts`
- `apps/ecui/src/assets/i18n/en-US.json`
- `apps/ecui/src/assets/i18n/nl.json`
- `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.spec.ts`

Existing libraries to reuse without structural changes:
- `libs/shared/platform/mep-license/data-access`
- `libs/shared/platform/mep-license/feature`

Verified existing ECUI wiring that should remain the source of truth:
- `apps/ecui/src/environments/environment.prod.ts`
- `apps/ecui/src/app/module-configs/mep-license.config.ts`
- `apps/ecui/src/app/app.module.ts`

Dependency graph impact:
- No new Nx projects
- No new external dependencies
- No change to cross-domain layering
- App-level integration only

### 4.2 Component Architecture

Reuse the existing shared component:
- `InvalidLicenseComponent` from `@hcworkspace/shared/platform/mep-license/feature`

Responsibilities:
- Display the no-license page using ECUI-provided translation keys.
- Delete any existing session on entry through the shared `MepAuthenticateFacade.deleteSession()` behavior already implemented in the shared component.
- Offer the existing logout action from the shared component.

No new smart or presentational components are expected for this story.

### 4.3 State Management Strategy

No new state slice is required.

The intended state-management change is a focused effect addition in `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts`:
- Listen for `CustomerActions.NoCustomerAvailable()`.
- Redirect to `ROUTE_PATHS.INVALID_LICENSE`.
- Keep the effect non-dispatching.

Existing shared state behavior to reuse:
- `libs/shared/platform/mep-license/data-access/src/lib/+state/customer/customer.effects.ts` already raises `CustomerActions.NoCustomerAvailable()` when customer discovery yields no usable result.
- `libs/shared/platform/mep-license/data-access/src/lib/services/license.service.ts` already handles the customer and license calls used by ECUI.

This keeps the proven entitlement decision in the existing pre-access login flow rather than pushing the logic into `AccessGuard`. Any later checkout-failure mapping must remain conditional on backend/API confirmation.

### 4.4 API Integration

Backend services required: Yes.

Authoritative backend service already in use:
- Service: MEP License API
- Auth: Bearer token in the existing authenticated flow
- Base URLs verified in technical context:
  - Dev: `https://dev-services.trimbleplatform.ninja/licenses`
  - Stg: `https://stg-services.trimbleplatform.ninja/licenses`
  - Prod: `https://services.trimbleplatform.com/licenses`

Existing frontend contract that ECUI already relies on through shared services:
- `GET {LICENSE_BASE_URI}/v3|v4/account?feature={coreFeature}&licenseType={licenseType}`
- `POST {LICENSE_BASE_URI}/v3|v4/license`

Verified conclusion from repository and backend evidence:
- `CustomerActions.NoCustomerAvailable` is the proven path when account lookup/customer discovery returns no matching customer or entitlement result.
- Inactive or expired entitlement may instead surface later as checkout failure during `POST {LICENSE_BASE_URI}/v3|v4/license`.
- Repository evidence and public backend evidence do not prove one universal mapping for every inactive/expired entitlement case.

Published Swagger evidence is available for the MEP License API, but there is a non-blocking warning:
- Public Swagger documents controller-style routes such as `/Customer/...` and `/License/...`.
- The Angular client and repository tests verify versioned `/v3|v4/account` and `/v3|v4/license` paths.
- The spec should therefore assume the shared client remains correct, while noting that backend/API owners should confirm route parity before any new response mapping is added.

Open dependency `OD-1` for full inactive-entitlement coverage:
- Backend/API owners must confirm whether inactive or expired entitlement is represented by a specific checkout-failure contract and, if so, the exact status/body/message semantics to map to `invalidLicense`.
- Until that confirmation exists, ECUI must keep generic checkout failures on `apiError` and must not invent a universal invalid-license mapping.

Implementation rule:
- Do not add any new ECUI-specific HTTP calls, endpoints, DTOs, or wrappers for this story.

### 4.5 Routing & Navigation

Routing changes should mirror the sibling-app pattern already used in HCUI and LiveCount.

Required ECUI routing updates:
- Add `INVALID_LICENSE: 'invalidLicense'` to `ROUTE_PATHS` in `apps/ecui/src/app/app.constants.ts`.
- Register an unguarded `ROUTE_PATHS.INVALID_LICENSE` route in `apps/ecui/src/app/app-routing.module.ts` using the shared `InvalidLicenseComponent`.
- Copy the same route-layout data pattern used by the HCUI and LiveCount invalid-license routes so the screen behaves consistently after session deletion.

Route protection rules:
- Protected routes such as estimates continue to rely on existing authentication and access guards.
- `invalidLicense` must remain reachable after the shared component deletes the session.
- Do not preserve or resume a `returnUrl` into protected routes after the no-license decision.

### 4.6 Security Implementation

Security requirements specific to this feature:
- Authentication gate: Use the existing login/customer/license orchestration path as the primary enforcement point.
- Authorization behavior: Continue using protected-route guards as downstream defense, but do not move the entitlement decision into `AccessGuard`.
- Token handling: Do not add local storage, session storage, or custom token caching for entitlement results.
- Session cleanup: Rely on the shared invalid-license component's existing session deletion behavior.
- XSS prevention: Keep i18n content as plain transloco strings and avoid `innerHTML` or any `bypassSecurityTrust*` usage.

Do not:
- Add a new token store
- Duplicate session state in ECUI
- Treat generic network failures as invalid-license without confirmed backend semantics
- Add a new backend contract without verified evidence

### 4.7 UI/UX Components

Reuse the shared `InvalidLicenseComponent` and supply ECUI-owned translations.

UI requirements:
- Add `invalidLicense.title`, `invalidLicense.message`, and `invalidLicense.logOut` keys to both ECUI locale files.
- The message must mention Estimation Construct specifically or use neutral wording, but it must not mention Estimation MEP or LiveCount.
- No new UI library components are required.

## 5. Security Analysis

### 5.1 Threat Surface

This story does not introduce a new API surface, but it changes authentication gating behavior in a security-sensitive area:
- Login orchestration now has a hard redirect path for users without entitlement.
- A new public-facing ECUI route becomes reachable without a valid session.
- Session deletion becomes an explicit part of the user journey for no-license outcomes.

No new attack surfaces should be introduced for:
- token storage
- third-party dependencies
- file upload/download
- direct DOM manipulation

### 5.2 Potential Threat Vectors

#### Injection Risks

- XSS risk is low because the change is limited to routing, effects, and translation keys.
- The invalid-license page should continue using safe template binding from the shared component.
- Mitigation: keep translation values plain text, avoid `innerHTML`, and do not use `bypassSecurityTrust*`.

#### Data Exposure Risks

- Sensitive state in scope: authenticated session state and any partially established license/session context.
- Risk: a user could remain partially authenticated after entitlement failure if ECUI redirects without clearing session state.
- Mitigation: reuse the shared `InvalidLicenseComponent`, which already deletes the session immediately on entry.

#### Authentication and Authorization Risks

- Risk: implementing the check only in `AccessGuard` would allow users to progress too far into session-based app flow before being blocked.
- Risk: guarding the `invalidLicense` route would create a redirect loop or hide the remediation screen after session deletion.
- Risk: preserving a `returnUrl` could allow a confusing or unsafe attempt to resume protected navigation after a no-license decision.
- Mitigation: redirect directly from login orchestration on `CustomerActions.NoCustomerAvailable`, keep `invalidLicense` unguarded, and do not resume protected routes automatically.

#### Third-Party Dependency Risks

- None expected. This story reuses existing workspace modules and adds no packages.

#### Client-Side Storage Risks

- Risk: adding entitlement flags to local storage or session storage would create unnecessary exposure and drift from the current authentication model.
- Mitigation: keep the entitlement outcome in the existing shared flow only; do not persist it in browser storage.

#### CSRF and State-Changing Operations

- No new state-changing requests are introduced by this story.
- Existing shared license checkout remains the only relevant POST in the flow and should stay under the current authentication/XSRF protections already used by the app.

### 5.3 Security Checklist Reference

- [x] Primary entitlement gate stays in login orchestration, not only in route guards.
- [x] Protected routes remain guarded after the change.
- [x] Session deletion is preserved for the invalid-license path.
- [x] No new token storage is introduced.
- [x] No `bypassSecurityTrust*` usage is required.
- [x] No new backend endpoints are introduced.
- [x] Error handling should avoid exposing sensitive backend details on the invalid-license path.

### 5.4 Security Testing Requirements

- Verify that a user who resolves to `CustomerActions.NoCustomerAvailable` is redirected before normal protected navigation completes.
- Verify that the invalid-license route remains accessible after session deletion.
- Verify that protected ECUI routes still reject navigation without the existing authenticated and licensed state.
- Verify that no entitlement or token result is written to local storage or session storage.
- Verify that generic network failures still follow the existing error path unless backend/API owners confirm an entitlement-specific failure mapping.

### 5.5 Mitigation Summary

1. Block access in login orchestration using the existing shared no-customer signal.
2. Reuse the shared invalid-license component so session deletion remains centralized.
3. Keep the route unguarded and avoid any new browser token or entitlement storage.

## 6. Implementation Plan

### Phase 1: ECUI Route Integration

1. Update `apps/ecui/src/app/app.constants.ts` to expose the missing route constant.

```ts
export const ROUTE_PATHS = {
  // existing entries
  INVALID_LICENSE: 'invalidLicense',
};
```

2. Update `apps/ecui/src/app/app-routing.module.ts` to import `InvalidLicenseComponent` from `@hcworkspace/shared/platform/mep-license/feature` and register an unguarded `ROUTE_PATHS.INVALID_LICENSE` route.

Implementation notes:
- Follow the same invalid-license route pattern already used in `apps/hcui/src/app/app-routing.module.ts` and `apps/livecount/src/app/app-routing.module.ts`.
- Copy the same route `data` shape used by those sibling apps so the layout stays consistent after session deletion.
- Keep the route outside the protected licensed navigation path.

### Phase 2: Login Orchestration Redirect

3. Update `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` to redirect the shared no-entitlement action.

```ts
invalidLicense$ = createEffect(
  () =>
    this.actions$.pipe(
      ofType(CustomerActions.NoCustomerAvailable),
      tap(() => this.router.navigate([ROUTE_PATHS.INVALID_LICENSE]))
    ),
  { dispatch: false }
);
```

Implementation notes:
- Keep the existing `CustomerSelected -> loadLicense` path unchanged.
- Do not add a new action, reducer, selector, or service for this behavior.
- This is the preferred enforcement point because it is the earliest verified signal in the shared flow for the proven no matching customer/entitlement outcome.

4. Preserve the existing generic checkout-failure handling in `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` so operational failures continue to use `apiError` unless backend/API owners provide confirmed inactive-entitlement failure semantics during this story.

Implementation notes:
- Do not map every `LicenseActions.loadLicenseFailure` or generic HTTP failure to `invalidLicense`.
- If backend/API owners do not provide a confirmed inactive-entitlement failure contract during implementation, keep `apiError` behavior unchanged and retain `OD-1` as the open dependency/blocker for complete inactive-entitlement coverage.
- If backend/API owners do provide confirmed status/body semantics during implementation, add only that narrow mapping in the same ECUI login orchestration flow and leave all other failures on `apiError`.

5. Preserve the existing downstream route-guard behavior in `apps/ecui/src/app/services/guards/access.guard.ts` without moving the entitlement decision into the guard.

### Phase 3: ECUI Localization

6. Update `apps/ecui/src/assets/i18n/en-US.json` and `apps/ecui/src/assets/i18n/nl.json` to add:
- `invalidLicense.title`
- `invalidLicense.message`
- `invalidLicense.logOut`

Implementation notes:
- Use Estimation Construct-specific or generic wording only.
- Do not copy the HCUI or LiveCount product text verbatim.
- Keep the key structure compatible with the shared invalid-license component.

### Phase 4: Test Coverage

7. Extend `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.spec.ts` to assert that `CustomerActions.NoCustomerAvailable()` navigates to `ROUTE_PATHS.INVALID_LICENSE`.

Recommended unit-test focus:
- redirect occurs on `CustomerActions.NoCustomerAvailable`
- redirect effect is non-dispatching
- existing valid customer-selection and license-load behavior remains unchanged
- generic `loadLicenseFailure` continues to use the existing `apiError` path
- if a confirmed inactive-entitlement checkout-failure mapping is added during implementation, only that confirmed failure contract redirects to `invalidLicense`

8. Add or extend integration-style router coverage within ECUI test infrastructure so the application proves:
- `invalidLicense` is reachable without a current session
- protected routes remain protected
- the no-license journey does not resume protected navigation automatically
- generic checkout failures still land on `apiError`

9. Run project validation commands after implementation:

```bash
npx nx test ecui
npx nx lint ecui
npx nx build ecui --configuration=dev
```

### Phase 5: Contingent Follow-Up Only If Backend Clarifies Failure Semantics

10. If backend/API owners confirm that inactive entitlement can surface as checkout failure rather than `CustomerActions.NoCustomerAvailable`, add a narrowly scoped ECUI mapping for that confirmed entitlement-specific failure only.

Guardrails for that follow-up:
- do not treat all `loadLicenseFailure` results as invalid-license
- do not replace the existing API error behavior for generic outages
- require confirmed status/body semantics before implementation
- if confirmation is not available during the story, retain `OD-1` as the explicit open dependency/blocker for complete inactive-entitlement coverage

## 7. Testing Strategy

Unit coverage:
- Effect test for `CustomerActions.NoCustomerAvailable -> router.navigate([ROUTE_PATHS.INVALID_LICENSE])`
- Test that existing valid-license orchestration behavior remains intact
- Test that no extra actions are dispatched by the redirect effect
- Test that generic checkout failures still follow the existing `apiError` behavior
- If backend/API owners confirm a checkout-failure entitlement contract during implementation, test that only the confirmed contract redirects to `invalidLicense`

Integration coverage:
- Route integration showing `invalidLicense` renders the shared invalid-license component in ECUI
- Login-flow integration showing the no-customer result exits normal login flow and lands on the invalid-license route
- Login-flow integration showing generic checkout failure stays on `apiError`
- Route-protection integration confirming protected pages still require the existing authenticated and licensed state

Regression coverage:
- Existing ECUI valid-entitlement sign-in still reaches the normal estimates flow
- Existing shared license and customer resolution behavior remains unchanged
- No ECUI translation renders another product name on the invalid-license page
- No new token or entitlement data is written to browser storage
- If no backend/API confirmation is available, no new checkout-failure-to-`invalidLicense` mapping is introduced

Developer-owned validation:
- `npx nx test ecui`
- `npx nx lint ecui`
- `npx nx build ecui --configuration=dev`

QA focus:
- Manual sign-in smoke test for a valid entitled user
- Manual sign-in smoke test for a user without the required entitlement
- Visual verification that the invalid-license page content is ECUI-safe

## 8. Acceptance Criteria

### Functional

- [ ] Signing in to Estimation Construct continues to use the shared MEP license flow for `FEA-SUB-EST-GC-BASE`.
- [ ] Users with a valid active entitlement are logged in normally.
- [ ] Users whose login flow resolves to `CustomerActions.NoCustomerAvailable` are redirected to `invalidLicense`, do not continue to normal app routes, and do not remain logged in.
- [ ] Generic operational failures in the shared customer/license flow continue to use the existing `apiError` behavior.
- [ ] Inactive or expired entitlement is only mapped from checkout failure to `invalidLicense` when backend/API owners confirm the exact failure contract; otherwise open dependency `OD-1` remains explicit for complete inactive-entitlement coverage.
- [ ] The invalid-license experience is powered by the shared `InvalidLicenseComponent`.
- [ ] The invalid-license page text is Estimation Construct-specific or generic and does not reference another product.

### Technical

- [ ] `apps/ecui/src/app/app.constants.ts` contains `ROUTE_PATHS.INVALID_LICENSE`.
- [ ] `apps/ecui/src/app/app-routing.module.ts` exposes an unguarded invalid-license route.
- [ ] `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` redirects on `CustomerActions.NoCustomerAvailable`.
- [ ] `apps/ecui/src/assets/i18n/en-US.json` and `apps/ecui/src/assets/i18n/nl.json` provide the required `invalidLicense` keys.
- [ ] `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.spec.ts` covers the proven redirect behavior and preserved generic `apiError` behavior.
- [ ] No universal checkout-failure-to-`invalidLicense` mapping is introduced without backend/API confirmation.
- [ ] No new libraries, endpoints, or token-storage mechanisms are introduced.

### Security

- [ ] The entitlement gate remains in pre-access login orchestration.
- [ ] Session deletion is preserved on the invalid-license path.
- [ ] Protected routes remain protected.
- [ ] No new token or entitlement result is stored in local storage or session storage.

## 9. Risk Assessment

Technical risks:
- Backend contract parity warning: public Swagger exposes `/Customer` and `/License` controller routes, while the frontend uses versioned `/v3|v4/account` and `/v3|v4/license` paths. Mitigation: keep the implementation limited to proven repository behavior and raise backend parity confirmation as a non-blocking follow-up.
- Open dependency `OD-1`: inactive or expired entitlement may surface as checkout failure instead of `CustomerActions.NoCustomerAvailable`, and current repository plus public backend evidence do not prove one universal mapping. Mitigation: implement the proven no-customer redirect now, preserve generic checkout failures on `apiError`, and only add a checkout-failure-to-`invalidLicense` mapping if backend/API owners confirm the exact response semantics.
- Route misconfiguration: guarding the invalid-license route or placing it inside protected navigation would break the no-license experience. Mitigation: mirror the HCUI and LiveCount route pattern exactly.
- Copy drift: reusing HCUI or LiveCount strings verbatim would produce incorrect product messaging. Mitigation: add ECUI-specific or generic strings in both locale files.

Security risks:
- Authentication bypass if the gate is implemented too late in the flow. Mitigation: redirect from login orchestration, not just from `AccessGuard`.
- Partial authenticated state if session cleanup is bypassed. Mitigation: reuse the shared invalid-license component that already deletes session state.
- Data exposure if entitlement results are cached in browser storage. Mitigation: keep all results in the existing shared flow and avoid new persistence.

Open questions:
- Which exact checkout-failure status/body should route to `invalidLicense` if backend/API owners confirm inactive or expired entitlement can surface during `loadLicense`?
- If backend/API confirmation is not available during this story, what team and target milestone own follow-up on open dependency `OD-1`?
- Should final product copy explicitly name Estimation Construct in all locales, or should the message remain generic?

## 10. Rollout & Migration

- No migration or data backfill is required.
- No new feature flag is required unless ECUI release governance requests one separately.
- Release as a normal ECUI application change after unit, integration, and regression validation.
- Post-release smoke test should verify both the valid-entitlement path and the invalid-license path.
- If backend/API owners later confirm additional inactive-entitlement failure semantics, track that as a focused follow-up rather than expanding this ECUI integration change.
