# Technical Context: MEPTW-6316

Issue Type: Story
Jira Key: MEPTW-6316
Spec Target: SPEC-MEPTW-6316-Plan.md

**Backend services required: Yes**

Backend validation status: Passed with evidence and one non-blocking contract-mapping warning.

## Scope

MEPTW-6316 asks Estimation Construct (ECUI) to stop users without a valid entitlement from entering the application. The repository already contains the required feature-code wiring and the shared invalid-license UI, but ECUI does not currently expose the invalid-license route or redirect to it when the shared customer/license flow yields no matching customer or entitlement. Repository code and public backend evidence do not prove that inactive or expired entitlement cases always resolve through that same path; those cases may instead surface later as checkout failure.

## Research Notes

- Nx MCP workspace graph/project-detail tools were not available in this toolset. This context uses repository search, targeted file reads, and semantic search fallback.
- No code was modified during research.
- Findings below are verified from repository files and fetched Swagger/OpenAPI evidence unless explicitly marked as an assumption.

## Verified Findings

### 1. ECUI already requests the exact entitlement feature from the shared license stack

Verified files:
- `apps/ecui/src/environments/environment.prod.ts` line 36 configures `licenseFeatures: [<Feature>{ coreFeature: 'FEA-SUB-EST-GC-BASE', licenseType: LicenseType.EmsNamed }]`.
- `apps/ecui/src/app/module-configs/mep-license.config.ts` lines 4-7 passes `features: environment.licenseFeatures` and `useLicenseV4: environment.features.useLicenseV4` into `SharedMepLicenseDataAccessModule.forRoot(...)`.
- `apps/ecui/src/app/app.module.ts` lines 362-363 already wires `SharedMepLicenseDataAccessModule.forRoot(mepLicenseConfig)` and `SharedMepLicenseFeatureModule`.

Implication:
- ECUI is already pointed at `FEA-SUB-EST-GC-BASE` and is already using the same shared MEP license/customer flow as HCUI and LiveCount.
- The story does not need a new entitlement source. It needs ECUI to handle the proven “no matching customer or entitlement available” outcome the same way sibling apps already do, while keeping room for a separate inactive-entitlement mapping if backend behavior confirms that inactive or expired cases fail later.

### 2. The shared sign-in / entitlement path proves an early no-customer outcome, but not every inactive-entitlement outcome

Verified flow:
1. `apps/ecui/src/app/app-routing.module.ts` lines 83-98 exposes `ROUTE_PATHS.LOGIN` via `LoginComponent`.
2. Protected ECUI routes such as `ROUTE_PATHS.ESTIMATES` at line 121 use `canActivateWithValidAuthentication` plus `AccessGuard`.
3. `apps/ecui/src/app/app-routing.module.ts` lines 212-224 exposes the customer-selection route using `CustomerResolverService` and `MepCustomerComponent`.
4. `libs/shared/platform/mep-license/feature/src/lib/services/customer-resolver.service.ts` calls `customerFacade.loadCustomersToSelect()` and waits for `showCustomerSelection$`.
5. `libs/shared/platform/mep-license/data-access/src/lib/+state/customer/customer.effects.ts` lines 39-67 loads customers and dispatches `CustomerActions.NoCustomerAvailable()` when the customer list is `null` or empty.
6. `libs/shared/platform/mep-license/data-access/src/lib/services/license.service.ts` lines 68-71 calls the versioned license endpoint:
   `GET {LICENSE_BASE_URI}/v3|v4/account?feature={coreFeature}&licenseType={licenseType}`.
7. If a customer is selected, `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` lines 68-76 dispatches `LicenseActions.loadLicense(...)`.
8. `libs/shared/platform/mep-license/data-access/src/lib/+state/license/license.effects.ts` lines 28-46 checks out a license through the shared service.
9. `libs/shared/platform/mep-license/data-access/src/lib/services/license.service.ts` lines 44-45 posts to:
   `POST {LICENSE_BASE_URI}/v3|v4/license`.
10. Only after successful license load does ECUI continue to terms/session work (`getAcceptanceTermsStatus$`, `GetSession`, feature flags, settings).

Implication:
- The safest place to block login is the existing shared customer/license discovery path before ECUI reaches protected routes.
- `CustomerActions.NoCustomerAvailable` is the earliest verified hook for the “no matching customer or entitlement returned from account lookup” result.
- The repository path also shows a later checkout step, so inactive or expired entitlements may instead surface as `loadLicenseFailure`; the available evidence does not prove which path always occurs.

### 3. ECUI is missing the no-license route and redirect that sibling apps already use

Verified reference implementation in sibling apps:
- `apps/hcui/src/app/+state/login-orchestration/login-orchestration.effects.ts` lines 110-115 redirects `CustomerActions.NoCustomerAvailable` to `invalidLicense`.
- `apps/hcui/src/app/app-routing.module.ts` lines 671-672 exposes `InvalidLicenseComponent` on `path: 'invalidLicense'`.
- `apps/livecount/src/app/+state/login/login.effects.ts` lines 71-72 redirects `CustomerActions.NoCustomerAvailable` to `ROUTE_PATHS.INVALID_LICENSE`.
- `apps/livecount/src/app/app-routing.module.ts` line 425 exposes `ROUTE_PATHS.INVALID_LICENSE` with `InvalidLicenseComponent`.
- `libs/shared/platform/mep-license/feature/src/lib/components/invalid-license/invalid-license.component.ts` line 13 clears any existing session via `this.mepAuthenticateFacade.deleteSession()`.
- `libs/shared/platform/mep-license/feature/src/lib/components/invalid-license/invalid-license.component.html` lines 4-15 uses shared transloco keys `invalidLicense.title`, `invalidLicense.message`, and `invalidLicense.logOut`.

Verified ECUI gap:
- `apps/ecui/src/app/app.constants.ts` lines 2-15 has no `INVALID_LICENSE` entry.
- `apps/ecui/src/app/app-routing.module.ts` lines 31 and 212-226 import/use `CustomerResolverService` and `MepCustomerComponent`, but no `InvalidLicenseComponent` route exists.
- `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` lines 42-114 contains no `CustomerActions.NoCustomerAvailable` redirect effect.
- `apps/ecui/src/assets/i18n/en-US.json` line 74 and `apps/ecui/src/assets/i18n/nl.json` line 74 contain `licenseError` keys but no `invalidLicense` keys.

Implication:
- ECUI already shares the license/customer infrastructure, but it does not yet wire the outcome into the shared no-license UI.
- This is why the story is primarily an ECUI route/effect/i18n integration task for the proven no-customer path, with a possible follow-up failure-mapping decision if inactive-entitlement checkout behavior must also redirect to the same UI.

### 4. Shared no-license UI is reusable, but copy must not be copied verbatim from HCUI or LiveCount

Verified reference copy:
- `apps/hcui/src/assets/i18n/en-US.json` line 1237 contains `invalidLicense.message` with “Estimation MEP”.
- `apps/livecount/src/assets/i18n/en-US.json` line 117 contains `invalidLicense.message` with “LiveCount”.

Implication:
- Reusing the shared `InvalidLicenseComponent` is correct.
- Reusing HCUI/LiveCount translation strings is not correct for this story because those strings mention different product names.
- ECUI needs its own `invalidLicense` translation keys in `en-US.json` and `nl.json`, with either “Estimation Construct” wording or generic wording.

### 5. Security-relevant behavior must stay pre-access, not post-access

Verified current ECUI guard behavior:
- `apps/ecui/src/app/services/guards/access.guard.ts` lines 23-44 evaluates `customerSelected$`, `licenseCheckedOut$`, `sessionAcquired$`, and `isTermsAccepted$` after authentication/session state begins to exist.
- `licenseCheckedOut$` in `libs/shared/platform/mep-license/data-access/src/lib/+state/license/license.selectors.ts` line 11 is only `true` when a license object exists in store.

Implication:
- `AccessGuard` is not the primary place to implement this story. It is downstream of the entitlement/customer/license flow.
- The proven no-customer/no-entitlement block should happen in the customer/license orchestration path so affected users never advance into normal protected-route flow.
- The shared `InvalidLicenseComponent` already deletes the existing session on entry, which is aligned with the story’s “should not be logged on” requirement.

## Backend Service Dependencies

### Service

- Service name: MEP License API
- Role in this story: authoritative customer/entitlement/license discovery used during login-time gating
- Authentication: Bearer token in `Authorization` header

### Verified service URLs

From code and environment/token resolution:
- Dev: `https://dev-services.trimbleplatform.ninja/licenses`
- Stg: `https://stg-services.trimbleplatform.ninja/licenses`
- Prod: `https://services.trimbleplatform.com/licenses`

Evidence:
- `libs/shared/platform/mep-license/tokens.ts` lines 4-10 resolves `LICENSE_BASE_URI` to `${serviceHostOverrideURI || uriFactory(envType)}/licenses`.
- `libs/shared/platform/tokens.ts` defines the resolved base hosts for `dev`, `stg`, and `prod`.

### Verified Swagger / OpenAPI evidence

Fetched successfully:
- Dev OpenAPI: `https://dev-services.trimbleplatform.ninja/licenses/swagger/v1/swagger.json`
- Stg OpenAPI: `https://stg-services.trimbleplatform.ninja/licenses/swagger/v1/swagger.json`
- Prod OpenAPI: `https://services.trimbleplatform.com/licenses/swagger/v1/swagger.json`
- Swagger UI: corresponding `/licenses/swagger/index.html` pages were also reachable.

Swagger title/version:
- `MEP License API`
- OpenAPI `3.0.1`
- Version `1.0`

### Relevant published endpoints from Swagger

Verified in fetched Swagger:
- `GET /Customer/listall`
- `GET /Customer/list`
- `GET /Customer/{customerId}/products`
- `GET /License/{licenseId}`
- `POST /License/{licenseId}`
- `DELETE /License/{licenseId}`
- `POST /License/customer/{customerId}`
- `GET /License/{customerId}/product/{sku}`
- `POST /PooledLicense/tokens`
- `DELETE /PooledLicense/{licenseId}`
- `PUT /PooledLicense/renew`
- `POST /PooledLicense/session`
- `GET /PooledLicense/validate/{licenseId}`
- `GET /Service/Health`

### Relevant schemas from Swagger

Verified schema fields:
- `Customer`: `id`, `name`, `accountingNumber`, `users`
- `Feature`: `id`, `name`, `sku`, `expiresDate`, `startDate`
- `License`: `licenseId`, `userId`, `email`, `customerId`, `sku`, `productName`, `expires`, `entitlementExpirations`
- `TrimbleLicense`: `id`, `customerName`, `productSku`, `features`, `accountId`, `uuid`, `expires`, `remoteExpiration`
- `ProblemDetails`: `type`, `title`, `status`, `detail`, `instance`

### Frontend contract evidence for the exact ECUI calls

Verified in repository code/tests:
- `libs/shared/platform/mep-license/data-access/src/lib/services/license.service.ts` lines 68-71 calls:
  `GET {LICENSE_BASE_URI}/v3|v4/account?feature={feature}&licenseType={licenseType}`
- `libs/shared/platform/mep-license/data-access/src/lib/services/license.service.ts` lines 44-45 calls:
  `POST {LICENSE_BASE_URI}/v3|v4/license`
- `libs/shared/platform/mep-license/data-access/src/lib/services/license.service.spec.ts` verifies the exact versioned URLs for `/v3/account` and `/v4/license`.

### Backend contract warning

Warning, not blocker:
- The reachable public Swagger documents the service and schemas, but the published paths are controller-style (`/Customer/...`, `/License/...`) rather than the versioned `/v3|v4/account` and `/v3|v4/license` routes used by the Angular client.
- Repository tests confirm the Angular client intentionally calls the versioned routes.
- Treat the service/schema evidence as verified, but confirm with backend/API owners whether `/v3|v4/*` is a gateway/versioned wrapper over the published contract before making any behavior assumptions about whether inactive-entitlement cases return no customers/accounts or fail at checkout.

Backend validation conclusion:
- Backend validation passed because the service, real environments, auth scheme, schemas, and relevant license/customer endpoints are verified.
- A non-blocking warning remains for exact public Swagger parity with the versioned paths used by the Angular client.

## Impact Analysis

### Primary ECUI files to modify

#### 1. `apps/ecui/src/app/app.constants.ts` (lines ~2-15)

Change:
- Add `INVALID_LICENSE: 'invalidLicense'` to `ROUTE_PATHS`.

Why:
- Keeps ECUI aligned with HCUI/LiveCount route-constant patterns.

#### 2. `apps/ecui/src/app/app-routing.module.ts` (lines ~31, ~212-226)

Change:
- Import `InvalidLicenseComponent` from `@hcworkspace/shared/platform/mep-license/feature`.
- Add an unguarded `ROUTE_PATHS.INVALID_LICENSE` route using the same top-bar/sidebar settings used in HCUI and LiveCount.

Why:
- Reuses the existing shared no-license page.
- Keeps the route available even after session deletion.

#### 3. `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` (lines ~51-76)

Change:
- Add an `invalidLicense$` effect mirroring HCUI/LiveCount:
  - `ofType(CustomerActions.NoCustomerAvailable)`
  - `tap(() => this.router.navigate([ROUTE_PATHS.INVALID_LICENSE]))`
  - `{ dispatch: false }`

Why:
- This is the earliest verified point where the app knows the account lookup found no matching entitlement/customer path for `FEA-SUB-EST-GC-BASE`.
- It blocks access before normal app navigation continues.
- It does not, by itself, prove coverage for inactive or expired entitlements that may fail later during checkout.

#### 4. `apps/ecui/src/assets/i18n/en-US.json` (insert near line 74)

Change:
- Add:
  - `invalidLicense.title`
  - `invalidLicense.message`
  - `invalidLicense.logOut`

Why:
- Shared `InvalidLicenseComponent` requires these keys.
- HCUI and LiveCount strings cannot be reused verbatim because they mention different products.

#### 5. `apps/ecui/src/assets/i18n/nl.json` (insert near line 74)

Change:
- Add the same `invalidLicense` key set in Dutch/localized placeholder style used by the file.

Why:
- ECUI ships both `en-US.json` and `nl.json`; both must support the reused component.

#### 6. `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.spec.ts` (around existing tests near lines ~180-340)

Change:
- Add unit coverage equivalent to:
  - `CustomerActions.NoCustomerAvailable()` triggers navigation to `ROUTE_PATHS.INVALID_LICENSE`

Why:
- HCUI and LiveCount already test this pattern.
- This is the critical regression test for the story.

### Shared/reference files to reuse without change unless edge-case handling is required

#### `libs/shared/platform/mep-license/data-access/src/lib/+state/customer/customer.effects.ts` (lines ~39-67)

Verified current behavior:
- `loadCustomersToSelect$` loads customers from the license service.
- `selectCustomer$` returns `NoCustomerAvailable()` when the list is empty.

Current signature evidence:
- Auto-selection remains inside shared flow.
- No new API client is needed.

#### `libs/shared/platform/mep-license/data-access/src/lib/services/license.service.ts` (lines ~44-71)

Verified current signatures:
```ts
checkoutLicense(license: License, isLicenseV4Enabled: boolean): Observable<TrimbleLicense>
getCustomerData(feature: Feature, isLicenseV4Enabled: boolean): Observable<Customer[]>
```

Why it matters:
- The story’s entitlement lookup and checkout path already exist here.
- ECUI should reuse this service path instead of introducing app-specific HTTP calls.
- The current evidence does not prove whether inactive or expired entitlements are filtered out by `getCustomerData(...)` or rejected later by `checkoutLicense(...)`.

#### `libs/shared/platform/mep-license/feature/src/lib/components/invalid-license/invalid-license.component.ts` (lines ~11-19)

Verified behavior:
- Clears the session in the constructor via `deleteSession()`.
- Exposes `logout(): void` behavior via the logout button.

Why it matters:
- This matches the ticket requirement that failing users should not remain logged on.

## Before / After Snippet

### File: `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` (insert around lines ~51-68)

**Before**
```ts
  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
```

**After**
```ts
  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  invalidLicense$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.NoCustomerAvailable),
        tap(() => this.router.navigate([ROUTE_PATHS.INVALID_LICENSE]))
      ),
    { dispatch: false }
  );

  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
```

## Design Guidance

### Preferred implementation path

1. Keep ECUI on the shared MEP license/customer stack.
2. Do not add a new entitlement service, new guard, or new backend contract.
3. Reuse the shared `InvalidLicenseComponent` exactly as HCUI/LiveCount do.
4. Add the missing ECUI route constant, route entry, `CustomerActions.NoCustomerAvailable` redirect, and locale strings.
5. Keep the proven no-customer decision before session-based app access.
6. Treat any inactive-entitlement redirect on checkout failure as conditional follow-up work pending backend-response confirmation.

### Why this path is the lowest-risk option

- ECUI already targets `FEA-SUB-EST-GC-BASE`.
- HCUI and LiveCount already prove the no-license route pattern works in this monorepo for `NoCustomerAvailable`.
- Shared `InvalidLicenseComponent` already handles session deletion.
- No cross-library API invention is necessary for the proven no-customer path.
- Checkout-failure handling should stay evidence-driven rather than assumed.

## Security Considerations

### Auth and route guards

- Do not implement the entitlement block only in `AccessGuard`.
- `AccessGuard.canActivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree>` is downstream of authentication/session state and should remain a defensive layer, not the primary entitlement gate.
- The primary block must happen in login/customer/license orchestration before navigation into protected routes.

### Token and session handling

- Preserve shared auth/session ownership in `MepAuthenticateFacade`.
- Do not store any custom entitlement result in `localStorage` or duplicate session state.
- Reusing `InvalidLicenseComponent` is desirable because it calls `deleteSession()` immediately, clearing partially established auth state.

### Failure behavior

- Missing entitlement / no matching customer should route to `invalidLicense`, not `apiError`.
- Genuine service/network/backend failures should remain on the error path unless backend/API owners confirm a specific checkout-failure status/body for inactive or expired entitlement should also be treated as “no license”.
- Preserve logout behavior on the invalid-license screen so the user can leave the broken auth state cleanly.
- Do not preserve `returnUrl` or resume protected navigation after a no-license decision.

### Existing ECUI risk to note

- `apps/ecui/src/app/services/guards/access.guard.ts` currently returns the estimates route when `customerSelected`, `licenseCheckedOut`, and `sessionAcquired` are true even if terms are not accepted, because that branch is checked before the explicit logout branch.
- This is outside the direct scope of MEPTW-6316, but the story implementation should not rely on that guard for security.

## Risks and Feasibility

Complexity: Medium

### Measurable risks

- Risk 1: ECUI-specific invalid-license translations are missing in 2 locale files.
  - Mitigation: add `invalidLicense` keys to both `en-US.json` and `nl.json` in the same change.

- Risk 2: Published Swagger does not cleanly expose the exact versioned `/v3|v4/*` client routes.
  - Mitigation: keep frontend changes limited to proven repository patterns; confirm versioned-route semantics with backend owners before treating `loadLicenseFailure` as a no-license signal.

- Risk 3: Inactive entitlement might be surfaced as `loadLicenseFailure` rather than `NoCustomerAvailable`.
  - Mitigation: confirm with backend/API owners whether `/account?feature=...` already filters inactive entitlements. If not, add targeted status/body-based failure mapping in ECUI only after confirming the business response shape and ensuring generic outages still route to `apiError`.

- Risk 4: Reusing HCUI copy verbatim would violate the ticket because it references Estimation MEP.
  - Mitigation: add ECUI-specific text or generic text only.

Feasibility conclusion:
- The story is feasible with a focused ECUI integration change for the proven no-customer path.
- No new backend integration is required.
- The main backend uncertainty is whether inactive-entitlement cases always collapse into `NoCustomerAvailable` or sometimes surface as checkout failure.

## Assumptions

- Assumption A1: Some no-license cases for `FEA-SUB-EST-GC-BASE` yield an empty list or a suppressed 404 in the shared customer lookup, which is why sibling apps redirect on `CustomerActions.NoCustomerAvailable`; this does not prove the same path for inactive or expired entitlements.
- Assumption A2: The product team will accept either Estimation Construct-specific copy or generic copy, as long as no other product name appears.

## Open Questions

1. Does the backend guarantee that inactive or expired `FEA-SUB-EST-GC-BASE` entitlements are excluded from the `/account?feature=...` response, or can they reach ECUI as checkout failure during `LicenseActions.loadLicense`?
2. If checkout failure represents inactive entitlement, which exact HTTP status/body should be mapped to `invalidLicense` instead of `apiError`?
3. Should ECUI use product-specific text (“Estimation Construct”) or generic text on the no-license screen for all locales?

## Plan Agent Output

Plan subagent was not available in the current toolset. Manual implementation plan follows.

1. Add `INVALID_LICENSE` to `apps/ecui/src/app/app.constants.ts`.
2. Update `apps/ecui/src/app/app-routing.module.ts` to import `InvalidLicenseComponent` and register an unguarded `ROUTE_PATHS.INVALID_LICENSE` route using the same top-bar/sidebar data shape used by HCUI and LiveCount.
3. Add `invalidLicense$` to `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.ts` so `CustomerActions.NoCustomerAvailable` redirects immediately to the new route for the proven no-customer/no-entitlement outcome.
4. Add `invalidLicense` translation keys to `apps/ecui/src/assets/i18n/en-US.json` and `apps/ecui/src/assets/i18n/nl.json` with Estimation Construct-safe wording.
5. Add or update unit tests in `apps/ecui/src/app/+state/login-orchestration/login-orchestration.effects.spec.ts` to assert navigation on `CustomerActions.NoCustomerAvailable`.
6. If backend/API confirmation shows inactive or expired entitlement returns as checkout failure, add a narrowly scoped ECUI failure-mapping branch for entitlement-specific `loadLicenseFailure` responses while keeping generic outages on `apiError`.
7. Validate with real project targets:
   - `npx nx test ecui`
   - `npx nx lint ecui`
   - optional smoke build: `npx nx build ecui --configuration=dev`

## Quality Validation Summary

**Status**: PASSED

**Critical Gates**: 4/4 passed
**Important Gates**: 5/5 passed
**Optional Gates**: 2/6 passed

**Failed Critical Gates**:
- None

**Failed Important Gates**:
- None
