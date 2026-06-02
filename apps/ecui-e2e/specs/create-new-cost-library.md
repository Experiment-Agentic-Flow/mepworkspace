# Ecui - Create New Cost Library Test Plan

## Application overview

ECUI's Libraries page (`/libraries`) lists all cost libraries available to the
authenticated account. Users can:

- Create a new cost library via the **Add Cost Library** button.
- Open a cost library's settings to view and edit its details.
- Navigate back to the libraries list and verify the library appears as a card.

## Test scenarios

### 1. Create New Cost Library and verify it appears in the list

**Pre-conditions**

- The user is authenticated and has permissions to create cost libraries.
- No cost library with the name `Automation Cl <timestamp>` exists.

**Steps**

1. Navigate to `/libraries` and wait for the page to fully render.
2. Click the **Add Cost Library** button.
3. In the name field, enter `Automation Cl <timestamp>` (where `<timestamp>` is generated via `Date.now()` to ensure uniqueness per run).
4. Click the **Create** button (exact label match) to confirm creation.
5. Wait for navigation to the detail page at `/libraries/costs/<uuid>` and verify the URL contains a valid UUID for the new library.
6. Wait for any loading spinner to clear, then click the **Settings** tab.
7. **Assert:** The name displayed in the header matches `Automation Cl <timestamp>` (the exact name entered in step 3).
8. **Assert:** The page breadcrumb displays the name `Automation Cl <timestamp>`.
9. Navigate back to `/libraries`.
10. **Assert:** A card with the name `Automation Cl <timestamp>` is visible in the libraries list.

**Expected outcomes**

- After creation, the app navigates to a detail URL containing a valid UUID for the new library.
- The settings page header shows the correct cost library name.
- The breadcrumb reflects the newly created cost library name.
- The libraries list (`/libraries`) contains a card with the matching name.
