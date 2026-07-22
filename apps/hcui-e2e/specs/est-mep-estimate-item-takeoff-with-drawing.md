# EstMep - Estimate Item Takeoff on Drawing-Bearing Estimate (UI) Test Plan

Jira: HON-38489

## Application Overview

This test verifies the **Estimate Item Takeoff** workflow specifically on **drawing-bearing estimates** — estimates that have an associated PDF/PNG drawing that has been:

1. Uploaded to the Trimble Platform
2. Converted by the Trimble Conversion service (SVG+PNG output)
3. Calibrated with a scale (e.g., Imperial 1-inch=10-feet for graphical takeoff)

The test navigates to an Estimate detail page (`/estimate-takeoff`) that displays:

- **Left sidebar** with takeoff sources (Library, Favorites, Assemblies, Estimate Assemblies, **Estimate Item**, **Audit Trail**)
- **Central canvas** rendering the calibrated drawing via the graphical takeoff component
- **Audit Trail grid** showing one row per takeoff event

The scenario creates a single line item via the **Create and Takeoff Estimate Item** panel and verifies the resulting audit-trail row, confirming that:

1. The drawing column correctly displays the drawing name (not "No drawing")
2. All user-entered data (description, count, pricing, labor) flows through to the audit trail
3. Formula-derived columns (netPrice, priceTotal, laborTotal, discountMultiplier) are verified by reading their values directly from the backend POST response

## Key Differences from Standard Takeoff Test

| Aspect                  | Standard Takeoff              | Drawing-Bearing Takeoff                                           |
| ----------------------- | ----------------------------- | ----------------------------------------------------------------- |
| **Estimate Source**     | API-seeded, no drawing        | Worker-scoped shared fixture (persistent across test runs)        |
| **Drawing**             | None                          | Calibrated PDF/PNG (foundation-grid.png)                          |
| **Canvas**              | Not visible                   | Visible, showing drawing + grid overlay                           |
| **Auto-Provisioning**   | N/A                           | Fixture auto-provisions estimate + drawing if IDs empty           |
| **IDs Persistence**     | N/A                           | IDs auto-saved to dev-env.json for faster subsequent runs         |
| **drawingId Assertion** | N/A (not drawing-bearing)     | Verified to contain actual drawing name, not "No drawing"         |
| **Formula Columns**     | Included in grid verification | Verified via backend POST response (formula values read directly) |

## Test Scenario

### 1. Create Estimate Line Item on Drawing-Bearing Estimate and Verify Audit-Trail Row

**Spec file:** `src/tests/est-mep/estimate-item-takeoff-with-drawing.spec.ts`

**Seed:** `src/tests/est-mep/drawing.seed.spec.ts`

- Creates project → estimate → uploads drawing → calibrates scale
- Auto-saves IDs to dev-env.json on first run
- Subsequent runs reuse the saved estimate (idempotent)

**Worker-scoped fixture:** `sharedDrawingTakeoffEstimate` (in `src/fixtures/index.ts`)

- Auto-provision flow:
  1. Checks if IDs are set in dev-env.json
  2. If empty: calls `provisionDrawingEstimateIfMissing()` → subprocess runs seed
  3. Seeds completes, fixture retrieves & validates estimate
  4. Confirms drawing exists and is scaled
- Reachability checks:
  - GET /estimate/{id} succeeds
  - Estimate has at least one drawing
  - Drawing has calibrated scale (scaleId + scale object set)

#### Test Steps

1. **Navigate to estimate detail page**
   - Via fixture: `AllEstimatesPage.goToEstimate(estimateId)`
   - Wait for canvas to render (drawing visible)

2. **Open Create Item panel**
   - Click "Create Item" button in Estimate Item sidebar

3. **Fill form fields**
   - Description: `"Test Outlet Item"` (free text)
   - Count: `5` (numeric)
   - Price: `12.50` (optional, in-scope)
   - Price Unit: `"Each"` (optional, in-scope)
   - Labor: `0.5` (optional, in-scope)
   - Labor Unit: `"Hour"` (optional, in-scope)

4. **Submit form**
   - Click "Create" button (or Escape/backdrop click cancels)

5. **Wait for backend commit**
   - Poll audit-trail grid for new row with cardinality check
   - Use `verifyRowFromBackend()` with TOCTOU-safe ordering:
     - Wait for expected value count to match
     - Then verify cardinality (row count increased by exactly 1)

6. **Assert audit-trail row**
   - Call `auditTrailGridPage.verifyRowFromBackend()` with:
     - Expected text & numeric cells for the item
     - `extraInvariants: { drawingId: sharedDrawingTakeoffEstimate.drawingName }`
   - Confirm description, count, price, labor appear correctly
   - Confirm formula columns (netPrice, priceTotal, laborTotal, discountMultiplier) match backend POST response values
   - Confirm drawingId contains drawing name (e.g., "foundation-grid")

#### Assertions

| Column               | Expected Value                         | Notes                                        |
| -------------------- | -------------------------------------- | -------------------------------------------- |
| `description`        | "Test Outlet Item"                     | User text                                    |
| `count`              | 5                                      | Numeric                                      |
| `price`              | 12.50                                  | User input (optional)                        |
| `priceQuantity`      | "Each"                                 | User input (optional)                        |
| `labor`              | 0.5                                    | User input (optional)                        |
| `laborQuantity`      | "Hour"                                 | User input (optional)                        |
| `drawingId`          | Drawing name (e.g., "foundation-grid") | NOT "No drawing"                             |
| `netPrice`           | Backend-computed value                 | Formula-derived; verified from POST response |
| `priceTotal`         | Backend-computed value                 | Formula-derived; verified from POST response |
| `laborTotal`         | Backend-computed value                 | Formula-derived; verified from POST response |
| `discountMultiplier` | Backend-computed value                 | Formula-derived; verified from POST response |

#### Timeout & Retries

- **Test timeout:** 300 seconds
  - Covers: fixture auto-provision (up to 90s) + UI interactions + grid polling
- **Grid polling:** 60 seconds with 1s interval (60 attempts)
  - Waits for backend commit to make row visible in audit-trail list

#### Known Issues & Edge Cases

1. **Drawing conversion delay**
   - Trimble Conversion service may take 30-60s to process PDF/PNG
   - Fixture waits up to 300s total; if conversion times out, seed fails explicitly

2. **Scale calibration loss**
   - If drawing scale is deleted out-of-band, fixture detects via missing `scale` object and throws early error
   - User must re-run seed to restore estimate

3. **Estimate deletion**
   - If persistent estimate is deleted (e.g., manual cleanup), fixture throws early error
   - Solution: Re-run seed or manually restore IDs in dev-env.json

4. **Multi-region tenant**
   - Fixture uses ProjectsApiBaseUrl from config
   - If test user is in a different Trimble Connect region, LayersApiBaseUrl must match (see dev-env.json)

5. **Formula column precision**
   - DevExtreme grids may format numeric cells differently (rounding, locale)
   - Formula columns are verified against the backend POST response value, which is the source of truth

6. **Single browser, one login**
   - Auth state is cached in `.auth/ProjectOwner.json` and reused per worker
   - If token expires mid-test, fixture will detect and fail with hint to delete auth file

## Test Fixtures & Dependencies

### Worker-Scoped Fixtures

```typescript
sharedDrawingTakeoffEstimate: {
  projectId: string;
  estimateId: string;
  estimateName: string;
  drawingId: string;
  drawingName: string;
  scale: IScale;
  drawing: IDrawing;
}
```

**Setup:**

1. Reuses `loggedInContext` fixture (established auth)
2. Checks config for IDs
3. If missing: auto-provisions via seed subprocess
4. Validates estimate & drawing reachability
5. Confirms scale is set

**Cleanup:**

- No estimate/project/drawing deletion (persistent)
- Only APIRequestContext disposed

### Page Objects

- `AllEstimatesPage` — Navigate to estimate
- `EstimatePage` — Estimate detail interactions, create item panel
- `AuditTrailGridPage` — Grid verification with `verifyRowFromBackend()` (formula columns verified from backend POST response)

### Utilities

- `provisionDrawingEstimateIfMissing()` — Runs seed as subprocess if IDs empty
- `saveDrawingEstimateIds()` — Auto-saves provisioned IDs to dev-env.json

## Environment Configuration

**File:** `config/environments/dev-env.json`

```json
{
  "SharedDrawingTakeoffProjectId": "...",
  "SharedDrawingTakeoffEstimateId": "...",
  "ProjectsApiBaseUrl": "https://app.stage.connect.trimble.com",
  "EstimatesApiBaseUrl": "https://dev-services.trimbleplatform.ninja",
  "LayersApiBaseUrl": "https://org-api.us-east-1.stage.connect.trimble.com"
}
```

- **IDs empty on first run** → Auto-provisioning triggered
- **IDs populated** → Fixture reuses existing estimate
- **To force re-provision:** Clear IDs and re-run test

## CI/CD Compatibility

✅ **Single-browser, single-login model**

- Auth cached; one login per test run
- Estimate persists across runs (no re-creation unless IDs cleared)

✅ **Auto-provisioning with no manual setup**

- Test always works whether IDs are pre-set or empty
- Seed runs as subprocess on first execution
- IDs auto-saved for subsequent runs

✅ **Deterministic retry behavior**

- Grid polling with cardinality check prevents flaky assertions
- Drawing calibration validated upfront (fail early, not mid-test)

## Related Test Scenarios

- `est-mep-estimate-item-takeoff.spec.ts` — Standard takeoff (no drawing)
- `drawing.seed.spec.ts` — Standalone provisioning tool
- `est-mep-*-takeoff.spec.ts` — Other takeoff sources (assemblies, favorites, etc.)
