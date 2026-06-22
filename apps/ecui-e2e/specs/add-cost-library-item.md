# Ecui - Add Item in Cost Library Test Plan

## Application Overview

ECUI's Cost Library detail page (`/libraries/costs/<id>`) allows users to manage
cost items within a cost library. Users can:

- Create new cost items with a code, description, part number, cost types, takeoff unit, and formula.
- Configure labor and material cost components per item (productivity/rate and price/conversion).
- After both rate and conversion are committed for a cost type, the **Unit Cost** is
  auto-calculated client-side (`rate × conversion`) and saved to the server.
- Navigate back to the library detail page via the breadcrumb and verify item details.

---

## Test Scenarios

### 1. Add Item to Cost Library and verify all fields persist

**Pre-conditions**

- The user is authenticated (`ProjectOwner` role) and has permissions to manage cost libraries and their items.
- A fresh Cost Library is created via API before the test (`Automation CL Item <timestamp>`);
  its `id` is stored as `costLibraryId`.
- No cost item with code `0000` exists in that library.

**Seed State**

The test begins on the login page; the library is pre-created via API so the test
navigates directly to `/libraries/costs/<costLibraryId>` after authentication.

**Steps**

1. Log in and navigate to `/libraries`. Wait for the page to fully render.
2. **[API]** Create a new Cost Library via API; store its `id` as `costLibraryId`.
3. Navigate directly to `/libraries/costs/<costLibraryId>`. Wait for the spinner to disappear.
4. Click the **Create** button to open the new cost item inline form.
5. In the **Item Code** field, enter `0000`, then press **Tab**.
   - Tab commits the code, triggers an auto-save API call, and enables the rest of the form.
   - The app has no `/items/:id` route — the URL stays at `/libraries/costs/{libId}`.
   - The item ID is captured later from the cost-row element ID attribute
     (`id="item:{itemId}:cost:{type}:{field}"`) once the Costs tab is rendered.
6. Wait for the **Description** field to become enabled (reliable gate that auto-save completed).
7. In the **Description** field, enter `Test Description for Pipe`, then press **Tab**.
8. In the **Part Number** field, enter `02`, then press **Tab**.
9. Under **Cost Types**, open the multi-select dropdown, click **Labor** and **Material**
   (both checkboxes), then press **Escape** to close.
10. Under **Takeoff Unit**, click the type-ahead input, type `LF` to filter,
    then click the `LF` suggestion. Wait for the spinner to disappear
    (auto-save of cost types + takeoff unit completes).
11. Under **Formula Name**, click the type-ahead input, type `Area of Length x Height` to filter,
    then click the `Area of Length x Height` suggestion. Wait for the spinner to disappear
    (auto-save of formula completes).
    > **Note:** The formula list is filtered by the active Takeoff Unit, so this step must occur
    > after the Takeoff Unit auto-save has completed.
12. Click the **Costs** tab to load the cost input rows for the selected cost types.
    Wait for the Labor Productivity input to become visible.
    Extract the item ID from the input's element ID (`item:{itemId}:cost:Labor:conversionByUnit`).
    Wait for all in-flight auto-saves to settle (`networkidle`).
13. In the **Labor** cost row (scoped to `item-form-cost-row[label=Labor]`):
    a. Enter **Productivity** = `5`, then press **Tab** to commit.
       Wait for the PATCH containing `/conversion` to complete, then flush Angular zone (1 s).
    b. Enter **Rate** = `2`, then press **Tab** to commit.
       Wait for the PATCH containing `/rate` to complete, then flush Angular zone (1 s).
       → `unitCost = rate × conversion = 2 × 5 = 10.00`
14. In the **Material** cost row (scoped to `item-form-cost-row[label=Material]`):
    a. Enter **Price** = `20`, then press **Tab** to commit.
       Wait for the PATCH containing `/rate` to complete, then flush Angular zone (1 s).
    b. Enter **Conversion** = `5`, then press **Tab** to commit.
       Wait for the PATCH containing `/conversion` to complete, then flush Angular zone (1 s).
       → `unitCost = rate × conversion = 20 × 5 = 100.00`

> **Implementation notes**
>
> - `pressSequentially()` is used instead of `fill()` for cost inputs because `fill()` bypasses
>   `keydown`/`keyup` events that Angular's `textinput` component uses to track `hasChanges`.
>   Without those events, the value is silently dropped on blur.
> - Each field is committed by pressing **Tab** (fires `onFocusOut → valueChanged → HTTP PATCH`).
>   The `Promise.all([awaitCostPatch(suffix), keyboard.press("Tab")])` pattern ensures the response
>   listener is active before the PATCH request is triggered, preventing capture of stale responses.
> - `awaitCostPatch(pathSuffix)` matches only PATCHes whose JSON body contains the given path suffix
>   (e.g. `'/conversion"'` matches `"/costs/{code}/conversion"` exactly, not `"/conversionByUnit"`).
> - `conversionByUnit` is transformed to `conversion` by `RecalcOnChanges.conversionFieldChange`
>   before the JSON Patch is built, so the PATCH path is `/costs/{code}/conversion`.
> - `flushAngularZone(1000 ms)` waits for the XHR `load` macrotask to propagate into Angular's zone
>   (`itemServiceUpdateSuccess → costItem.conversion/rate update`) before the next field fires its
>   own recalculation.
> - Field entry order matters: **Productivity before Rate** and **Price before Conversion** ensures
>   `costItem.conversion` / `costItem.rate` are set in the Angular model before the dependent
>   field's `recalcCostItem` call reads them to compute `unitCost`.

**Assertions — Item Detail Page**

- **Assert:** The **Item Code** field displays `0000`.
- **Assert:** The **Description** field displays `Test Description for Pipe`.
- **Assert:** The **Part Number** field displays `02`.
- **Assert:** The **Cost Types** button text contains both `Labor` and `Material`.
- **Assert:** The **Takeoff Unit** input displays `LF`.
- **Assert:** The **Formula Name** input displays `Area of Length x Height`.
- **Assert:** Labor **Productivity** (`conversionByUnit`) displays `5`.
- **Assert:** Labor **Rate** displays `2`.
- **Assert:** Labor **Unit Cost** displays `10.00` (auto-calculated: `2 × 5`).
- **Assert:** Material **Price** (`rate`) displays `20`.
- **Assert:** Material **Conversion** displays `5`.
- **Assert:** Material **Unit Cost** displays `100.00` (auto-calculated: `20 × 5`).

13. Click the first **breadcrumb** link (the library name) to navigate back to the Cost Library
    detail page. Wait for the spinner to disappear.

**Assertions — Library Detail Page (after breadcrumb)**

- **Assert:** The URL matches `/libraries/costs/<costLibraryId>`.
- **Assert:** The item row (scoped to `[data-test-id^="item-row:"]` filtered by text `0000`)
  shows **Code** = `0000`.
- **Assert:** The same scoped item row shows **Description** = `Test Description for Pipe`.
- **Assert:** The same scoped item row shows **Takeoff Unit** = `LF` (exact match, avoids header
  and other row false positives).

**Teardown** (`afterEach` — always runs regardless of test outcome)

- **[API]** Delete the cost item using `costLibraryItemId` (if captured).
- **[API]** Delete the Cost Library using `costLibraryId`.
- On **pass / skip**: close the page. On **failure**: leave the page open for trace/screenshot
  collection by Playwright.

**Expected Outcomes**

- All entered field values persist after each auto-save.
- Both Labor and Material cost sections are correctly saved with the supplied values.
- Unit Costs are auto-calculated (`rate × conversion`) and displayed correctly after both
  dependent fields are committed:
  - Labor Unit Cost = `10.00`
  - Material Unit Cost = `100.00`
- Breadcrumb navigation returns to the library detail page without data loss.
- The item is visible in the library item list with correct Code, Description, and Takeoff Unit.
- API cleanup removes all created data, leaving no test artifacts.

---

### 2. (Planned) Save item with only Labor cost type selected

**Pre-conditions**

- Same as Scenario 1: a fresh API-created Cost Library is available.

**Steps**

1. Navigate to the Cost Library detail page.
2. Click **Create** to open the new cost item form.
3. Enter **Item Code** = `0001` and **Description** = `Labor Only Item`.
4. Select **Labor** cost type only (leave **Material** unselected).
5. Select **Takeoff Unit** = `LF`.
6. Set Labor **Productivity** = `3` and Labor **Rate** = `1`.
7. Save the item.

**Assertions**

- **Assert:** Item is saved with **Labor** cost type active.
- **Assert:** No Material cost fields are shown or persisted.
- **Assert:** Item appears in the list with Code `0001` and Takeoff Unit `LF`.

**Teardown**

8. **[API]** Delete item and Cost Library.

---

### 3. (Planned) Attempt to save item without required fields

**Pre-conditions**

- A fresh API-created Cost Library is available.

**Steps**

1. Navigate to the Cost Library detail page.
2. Click **Create** to open the new cost item form.
3. Leave **Item Code** empty.
4. Leave **Description** empty.
5. Attempt to save.

**Assertions**

- **Assert:** A validation error is displayed for **Item Code** (required).
- **Assert:** A validation error is displayed for **Description** (required).
- **Assert:** The form is not submitted and the user remains on the creation form.

**Teardown**

6. **[API]** Delete the Cost Library (no item was created).
