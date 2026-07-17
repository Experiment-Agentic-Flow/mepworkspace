# Feature Visibility

> **Status:** Implemented  
> **Date:** 2026-06-17  
> **Context:** [Branch Strategy Problem Definition](./branch-strategy-problem-definition.md)

---

## Before you start any feature work

Two questions. Ten seconds. Answer these before writing any code or prompting for a new feature.

**1. Will external users see this in the next shareout?**

| Answer            | What to do                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| Yes               | Build normally. No flags, no registry entry.                                                       |
| No / not sure yet | Add a registry entry (`external: false`). Wrap new UI in `@if`. Switch service behavior if needed. |

**2. Am I touching something external users already rely on?**

| Answer                               | What to do                                                         |
| ------------------------------------ | ------------------------------------------------------------------ |
| No — this is a new addition          | Wrap just the new part. Existing feature is untouched.             |
| Yes — redesigning something existing | Don't schedule an external deploy mid-redesign. Coordinate timing. |

The AI will ask these questions automatically at the start of any feature prompt (enforced by a Cursor rule). You don't need to remember the flag system — just answer the two questions and the rest is handled.

---

## Why this exists

fabui-design serves three audiences from a single branch:

- **Internal team** (design, dev, PM) — needs to see everything, including WIP
- **External users** (customer testing) — should only see stable, finished features
- **Developers** — the branch is their build reference; it must always be coherent

Previously the only way to control what external users saw was to cut a separate release branch, which immediately started diverging from WIP. This system replaces that with a lightweight, code-level mechanism.

---

## The core idea

**By default, everything is visible everywhere.** You only act when a feature is not yet ready for external users.

Features are controlled by a registry in `FeatureVisibilityService`. If a feature isn't in the registry, it's always visible. If it is in the registry, visibility is determined by **deployment preset assignments**:

- `DEV_PRESET_ID` for the dev deployment
- `PROD_PRESET_ID` for the external shareout deployment

```
Not in registry                           → visible everywhere (default)
In registry, preset says true             → visible on external builds
In registry, preset says false            → hidden on external builds (dev/local only)
```

---

## Environment modes

The service derives a mode from `environment.type`, which is baked into every build:

| `environment.type` | Mode     | Features shown       |
| ------------------ | -------- | -------------------- |
| `dev`              | Internal | Everything           |
| `prod-local`       | Internal | Everything           |
| `stg`              | External | Stable features only |
| `prod`             | External | Stable features only |

The external site (`fabui-design.trimbleplatform.net`) uses the `prod` build and `PROD_PRESET_ID`. The internal dev site (`dev-fabui-design.mepdevelopment.net`) uses the `dev` build and `DEV_PRESET_ID`.

---

## Day-to-day workflow

### Building a feature that IS ready for external users

Build it normally, then include it in whichever deployment presets should expose it (`DEV_PRESET_ID` and/or `PROD_PRESET_ID`).

### Building a feature that is NOT yet ready for external users

**Step 1.** Add one entry to `FLAG_DEFS` in `feature-visibility.service.ts`:

```typescript
const FLAG_DEFS: FlagDef[] = [
  // existing entries...
  { key: 'myNewFeature', label: 'My New Feature', external: false },
];
```

`external: false` means external users will not see it.

**Step 2.** Wrap the feature in its template (or wherever it appears in the UI):

```html
@if (featureVisibility.isVisible('myNewFeature')()) {
<fabui-my-new-component />
}
```

**Step 3.** If it's a whole page, also add the route guard in `app.routes.ts`:

```typescript
{
  path: 'my-new-thing',
  canActivate: [...appAuthGuards, canActivateFeature('myNewFeature')],
  loadComponent: () => import('...').then(m => m.MyNewPageComponent),
  ...
}
```

On the dev site and prod site, visibility now follows their assigned presets. Locally you can still switch to `Internal All` for full visibility.

### Promoting a feature to external users

When the feature is ready for external users, add its key to the production preset's visible set. For example, to include it in `may26-shareout`:

```typescript
const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>([
  // ... existing flags ...
  'myNewFeature', // ← add here
]);
```

Or if the feature is permanently stable and you don't need to ever gate it again, remove the registry entry and the `@if` / route guard entirely.

### Previewing what external users see (locally)

Open **Settings > Feature Visibility** (visible only on internal builds). Use **"Preview As External User"** to snapshot your current local state, apply the deployed preset, and simulate staged/production behavior in one action. Use **"Stop Preview"** to restore your prior local state.

You can also toggle individual features on or off independently, to test specific combinations.

### Presets (single active profile)

Settings now supports a single active **Visibility Preset** that applies deterministic values for the full 84-flag registry.

- `Internal All` — all flags on.
- `May26 Shareout` — curated, shareout-safe subset on.
- `Developer Default` — daily internal baseline.

Preset behavior:

- Applying a preset writes a complete local override set (all flags) in one operation.
- Active preset is persisted in `localStorage`.
- Manual toggle changes after apply keep the preset selected but mark it as **customized**.
- `Reset to Environment Defaults` clears preview mode, per-flag overrides, and active preset.
- Deployment assignments are explicitly shown in **Deployment Status** cards:
  - Dev deployment preset (`DEV_PRESET_ID`)
  - External deployment preset (`PROD_PRESET_ID`)
  - Summary counts (`N visible / M hidden`)
- The local preset selector no longer embeds deployment labels; deployment context is separated from local testing controls.
- Each feature toggle now indicates drift from deployed behavior:
  - Toggles whose current effective value differs from the deployed preset show a `!= Deployed` chip.
  - This comparison is computed per flag in `FeatureFlagViewModel.differsFromDeployed`.

Presets control two things: **feature visibility** (which flags are on/off) and **deployment preferences** (behavior configuration like data source, viewer mode). See [Deployment preferences](#deployment-preferences) below.

### Shareable URLs

On internal and dev-deployed builds, feature visibility can be shared via URL query parameters. This is useful for demos, design reviews, and handing off a specific visibility profile to another teammate.

**URL formats:**

| Param       | Purpose                                                             | Example                                            |
| ----------- | ------------------------------------------------------------------- | -------------------------------------------------- |
| `fv-preset` | Apply a named preset                                                | `?fv-preset=may26-shareout`                        |
| `fv-state`  | Apply an exact flag snapshot (base64url JSON array of enabled keys) | `?fv-state=WyJob21lUGFnZSJd`                       |
| `fv-prefs`  | Optional deployment preferences (base64url JSON)                    | `?fv-prefs=eyJwcm9qZWN0RGF0YVNvdXJjZSI6Im1vY2sifQ` |

`fv-preset` takes priority when both `fv-preset` and `fv-state` are present. `fv-prefs` can accompany either format.

**Apply behavior:**

1. On app bootstrap, `APP_INITIALIZER` reads `fv-*` params via `FeatureVisibilityService.applyFromUrlParams()`.
2. Params are applied to localStorage-backed overrides (same as choosing a preset in Settings).
3. `fv-*` params are stripped from the URL via `history.replaceState` (other query params are preserved).
4. No page reload is required — Angular signals update the UI reactively.

**Copy from Settings:**

- **Copy Current State URL** — encodes the currently resolved visibility (all effective on/off flags).
- **Copy preset URL** (link icon on each preset card) — encodes a preset ID plus its deployment preferences.

**Guards:**

- On stg/prod (`canUseLocalOverrides === false`), `fv-*` params are ignored and stripped. Share links are for internal/dev testing only.

**Code:**

```typescript
// Generate URLs
service.generateShareableUrl('preset', 'may26-shareout');
service.generateShareableUrl('state');

// Low-level encode/decode helpers (also used in tests)
encodeFeatureVisibilityState(['homePage', 'projectsPage']);
decodeFeatureVisibilityState(encoded);
```

### Deployment preferences

Each preset can also declare **behavior preferences** — configuration values that affect how the app behaves, not just which UI elements are visible:

| Preference          | Type                    | What it controls                                                   |
| ------------------- | ----------------------- | ------------------------------------------------------------------ |
| `projectDataSource` | `'mock' \| 'live'`      | Whether the projects page loads mock data or hits the Corsa API    |
| `extraMockProjects` | `boolean`               | Whether extra mock projects are included for testing volume        |
| `viewerMode`        | `'iframe' \| 'tarball'` | Whether the 3D viewer uses the bundled tarball or federated iframe |

Preferences are **optional** per preset. Current values for each built-in preset:

| Preset            | `projectDataSource` | `extraMockProjects` | `viewerMode` |
| ----------------- | ------------------- | ------------------- | ------------ |
| Internal All      | `mock`              | `true`              | `tarball`    |
| May26 Shareout    | `mock`              | `false`             | `tarball`    |
| Developer Default | `mock`              | `false`             | `tarball`    |

**Resolution order** (highest priority first):

1. Explicit localStorage value (user toggled in Settings manually)
2. Active preset preference
3. Hardcoded default

When you `applyPreset()`, the preset's preferences are written to localStorage so they persist on reload. If you then manually toggle a setting in the Settings page, that explicit localStorage value takes priority until the next preset application.

Custom presets can include preferences too. `saveCurrentStateToPreset()` captures both flag overrides and current preference values from localStorage into the preset definition.

**In code:**

```typescript
// Read the active preference
const source = featureVisibility.getActivePreference('projectDataSource');

// Reactive signal with all active preferences
const prefs = featureVisibility.activePreferences();

// Update preferences on a preset
featureVisibility.updatePresetPreferences('my-preset', {
  projectDataSource: 'live',
  viewerMode: 'iframe',
});
```

### Variant groups (mutually exclusive flags)

Sometimes two or more flags represent **alternative modes** — you may want none active, or exactly one, but never both simultaneously. This is the **variant group** pattern.

**When to use it:** Two or more flags control competing implementations of the same UI surface (e.g. a legacy ingestion flow vs. a simplified ingestion flow). Enabling one should automatically disable the other, but it should still be valid to have neither enabled.

#### How to define a variant group

In `settings.component.ts`, add a `variantGroups` entry inside the relevant `FEATURE_VISIBILITY_GROUPS` item:

```typescript
{
  id: 'viewer-3d',
  label: 'Viewer 3D',
  keys: [
    'viewer3d',
    'viewerAssembliesPanel',
    // ... other non-competing flags ...
  ],
  variantGroups: [
    {
      label: 'Ingestion Mode',
      description: 'At most one ingestion mode can be active at a time. Enabling one disables the other.',
      keys: ['viewerModelIngestion', 'viewerSimplifiedIngestion'],
    },
  ],
},
```

- `keys` in the parent group = independent flags (normal toggles)
- `keys` inside a `variantGroup` = competing flags (enabling one auto-disables siblings)
- A flag should appear in **either** `keys` **or** a `variantGroup.keys`, never both

#### How it works at runtime

`onToggleEditingPresetFlag` in `SettingsComponent` looks up all variant groups across all group definitions. When a flag is turned **on**, it turns off every other flag in the same variant group — both in the local override state and (if the active preset is being edited) via `FeatureVisibilityService.setOverride`.

Turning a flag **off** has no side-effect on siblings, so the "none active" state is always reachable.

#### Visual treatment in Settings UI

Variant group flags are rendered inside a bordered card beneath the regular flat flags of their parent group. The card header shows the variant group label and a **"choose at most one"** chip to make the constraint clear to the user.

#### Adding more variants later

Just append to the `keys` array of the `variantGroup` definition:

```typescript
keys: ['viewerModelIngestion', 'viewerSimplifiedIngestion', 'viewerNewExperimentalIngestion'],
```

No other code changes needed — the toggle handler and template are fully data-driven.

---

### Hard reset if you get stuck

If a preset/override state hides navigation paths and you need to force-reset from the browser, run this in DevTools Console:

```javascript
localStorage.removeItem('fabui_feature_visibility_preview_external_mode');
localStorage.removeItem('fabui_feature_visibility_overrides');
localStorage.removeItem('fabui_feature_visibility_active_preset');
location.reload();
```

If you have edited preset definitions locally and want to clear those too, also run:

```javascript
localStorage.removeItem('fabui_feature_visibility_preset_definitions');
```

A banner is shown at the top of the app whenever any local override is active, so you always know when you're not in the default view.

### Localhost troubleshooting (`Error Code: -102`)

If `http://localhost:4201/settings` shows browser error `-102`, the dev server is usually down because Angular compile failed (not because feature visibility logic failed).

Use this sequence:

1. Check server output for compile errors:
   - unresolved imports like `@hcworkspace/fabui-design/shop-floor/feature`
   - unresolved imports like `@hcworkspace/fabui-design/shop-floor/data-access`
2. Ensure path aliases exist in `tsconfig.base.json`:
   - `@hcworkspace/fabui-design/shop-floor/feature` -> `libs/fabui-design/shop-floor/feature/src/index.ts`
   - `@hcworkspace/fabui-design/shop-floor/data-access` -> `libs/fabui-design/shop-floor/data-access/src/index.ts`
3. Restart cleanly:
   ```bash
   pkill -f "nx run fabui-design:serve" || true
   pkill -f "nx serve fabui-design" || true
   npx nx serve fabui-design --configuration=local
   ```
4. Confirm serve output includes:
   - `Local: http://localhost:4201/`

---

## Using isExternalMode() in services (behavior switch)

Feature visibility isn't only for templates. The same signal can be injected into NgRx effects and data services to switch _behavior_, not just appearance.

The most common case: a feature needs curated seed data for an external test, but uses live inference internally. Both implementations live in the same codebase; the signal decides which one runs:

```typescript
// In an NgRx effect
loadAssemblies$ = createEffect(() =>
  this.actions$.pipe(
    ofType(loadAssemblies),
    switchMap(
      () =>
        this.featureVisibility.isExternalMode()
          ? this.service.loadFromSeedRegistry() // external: curated, convincing
          : this.service.loadFromLiveInference() // internal: WIP approach
    )
  )
);
```

**The important constraint:** both implementations must be independent end-to-end (load → transform → dispatch). If they share state and write conflicting data to the same store slice, no flag will fix that — the implementations need to be separated first before you can switch between them cleanly.

### What this handles vs what it does not

| Situation                                                  | Handled?                                |
| ---------------------------------------------------------- | --------------------------------------- |
| Switching data source (seed vs live)                       | Yes                                     |
| Switching service behavior (gated TC projects vs all)      | Yes                                     |
| Hiding UI elements (panels, pages, nav)                    | Yes                                     |
| Two implementations that corrupt each other's shared state | No — needs code separation first        |
| Showing completely different apps to different users       | No — that's a different product problem |

---

## What gets gated

Three layers work together so there are no gaps:

| Layer                | How                                             | Example                                         |
| -------------------- | ----------------------------------------------- | ----------------------------------------------- |
| **Nav sidebar**      | Menu items for gated features are filtered out  | Viewer 3D disappears from the sidebar           |
| **Route guard**      | Direct URL access is blocked, redirects to home | Navigating to `/viewer-3d` redirects to `/home` |
| **In-page elements** | `@if` wrapper hides UI elements within pages    | A WIP panel inside Work Packages is hidden      |

All three layers update reactively — flipping the local override in Settings instantly shows or hides features without a page refresh.

## Full flag registry

The canonical registry is defined in `FeatureVisibilityService` (`FLAG_DEFS`) and currently contains 84 keys.

| Key                           | Default external | Controls                                                                  |
| ----------------------------- | ---------------- | ------------------------------------------------------------------------- |
| `viewer3d`                    | hidden           | Viewer routes (`/viewer-3d`, `/dev/viewer-3d`, `/bom-detached`)           |
| `shopFloor`                   | hidden           | Shop route (`/shop`)                                                      |
| `focus`                       | hidden           | Focus routes (`/focus`, `/shop-focus`) and WP focus entry points          |
| `uiComponentsDemo`            | hidden           | UI components demo route                                                  |
| `featureVisibilityControls`   | hidden           | Settings > Feature Visibility panel                                       |
| `homeIssuesWidget`            | hidden           | Home issues widget section                                                |
| `navbarNotifications`         | hidden           | Navbar notifications panel                                                |
| `projectCreate`               | hidden           | New Project button + `/projects/create`                                   |
| `projectCorsaViews`           | hidden           | Project details Corsa Views tab                                           |
| `projectFilesTab`             | hidden           | Project details Files tab                                                 |
| `projectActivityTab`          | hidden           | Project details Activity tab                                              |
| `projectSettingsIntegrations` | hidden           | Project settings Integrations section                                     |
| `workPackagesBoardView`       | hidden           | Work Packages board/prioritize mode                                       |
| `workPackagesReleaseToShop`   | hidden           | Release/Unrelease bulk actions + modal                                    |
| `workPackagesCreate`          | hidden           | New Work Package actions and create flow                                  |
| `workPackagesAdvancedFilters` | hidden           | Shop-specific filter facets (Workshop, Work Area, Released, Assignment)   |
| `settingsShopSetup`           | hidden           | Settings "Shop Setup" nav group                                           |
| `settingsUsersRoles`          | hidden           | Settings "Users & Roles" nav group                                        |
| `settingsAiConfig`            | hidden           | Settings "AI Configuration" nav group                                     |
| `settingsIntegrations`        | hidden           | Settings "System Integrations" nav group                                  |
| `settingsTagStorybook`        | hidden           | Settings "Tag Storybook" section                                          |
| `settingsDevPreferences`      | hidden           | Settings dev preference controls (mock data, extra projects, viewer mode) |
| `viewerBomTab`                | hidden           | Viewer BOM tab visibility                                                 |
| `viewerFiltersTab`            | hidden           | Viewer Filters tab visibility                                             |
| `viewerAppearanceTab`         | hidden           | Viewer Appearance tab visibility                                          |
| `viewerAssemblyCreate`        | hidden           | Assembly create actions in viewer                                         |
| `viewerWorkPackageCreate`     | hidden           | Work Package create actions in viewer                                     |
| `viewerModelIngestion`        | hidden           | Model ingestion/classification actions and modals                         |

## Preset examples

Use presets as **named local override bundles** in Settings:

- `internal-all`: everything on (default internal behavior)
- `customer-demo`: conservative demo profile; hide create/mutation paths (`projectCreate`, `workPackagesCreate`, viewer create flows)
- `may26-shareout`: focused shareout profile; keep core navigation visible, hide unfinished sub-features

Example `may26-shareout` values:

- on: `viewer3d`, `shopFloor`, `focus`, `projectCorsaViews`, `viewerProjectDataPanel`, `viewerAssembliesPanel`, `viewerWorkPackagesPanel`, `settingsShopSetup`
- off: `viewerModelIngestion`, `workPackagesReleaseToShop`, `workPackagesCreate`, `projectCreate`, `projectFilesTab`, `projectActivityTab`, `settingsUsersRoles`, `settingsAiConfig`, `settingsIntegrations`, `settingsTagStorybook`

---

## The flag registry stays small

The registry is not meant to be a permanent list of all features. It only contains features that are **actively in progress and not yet ready for external users**. Once a feature is promoted or removed, its registry entry should be deleted. At any given time the list should be 2–5 items at most.

---

## Governance rules

Keep the system clean so it doesn't rot into a "flag graveyard." These are deliberately lightweight — this is a prototype with a small team and infrequent deploys.

1. **Default is visible.** If a feature is not in `FLAG_DEFS`, it is treated as stable and shown everywhere. Most features never need an entry.
2. **Add a flag only when needed.** Only for WIP or experimental work that must be hidden from external users.
3. **Name flags by domain.** Short, specific keys (`workPackageNewFlow`, `shopFloorFocusV2`) — never `newFeature1`.
4. **Note owner + removal intent.** A one-line comment on each flag entry: `// owner: pablo / remove when WP redesign ships`. No formal tracking system needed.
5. **Promotion is deliberate.** Adding a flag to the production preset's visible set is a conscious decision, called out in the PR description. (For this team, that's Pablo's call — no formal signoff gate.)
6. **No permanent flags.** Once a feature is stable, delete the flag entry and remove the gated code paths / `@if` wrappers.
7. **Single switch boundary.** For behavior differences (e.g. seed vs live data), branch once at the service/effect entrypoint — never scatter `isExternalMode()` checks across many components.
8. **Local overrides are local only.** Per-feature toggles, preset selection, and external preview are for local testing only. They live in `localStorage` and never influence what actually deploys. A "Reset to environment defaults" button clears them.
9. **Review flags at shareout time.** When prepping an external deploy, review the registry and delete stale flags + dead code. Tie hygiene to the deploy cadence, not the calendar.

## Production / shareout deployment workflow

### How external visibility is determined

On `stg` and `prod` builds, the app runs in **external mode**. External visibility is driven by **a single designated preset**, defined in code:

```typescript
// feature-visibility.service.ts
export const DEV_PRESET_ID: FeatureVisibilityPresetId = 'developer-default';
export const PROD_PRESET_ID: FeatureVisibilityPresetId = 'may26-shareout';
```

Whatever flags the `PROD_PRESET_ID` preset marks as `true` are visible to external users. Whatever flags the `DEV_PRESET_ID` preset marks as `true` are visible on the dev deployment.

### When you're ready to deploy

1. **Verify locally:** Apply the target preset in Settings (or use "Preview As External User") and walk through the app to confirm the experience is correct.
2. **Generate the PR summary:** Run the script to get a markdown summary:
   ```bash
   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/feature-visibility-summary.ts
   ```
   Paste the output into your PR description under a **Feature Visibility** section.
3. **Sync your local May26 preset into code:**

   **Option A — One-click (recommended):** Start the companion server alongside your dev server:

   ```bash
   npx nx fv-watch fabui-design
   ```

   Then click **"Save Current Toggles To Preset"** in Settings. The UI auto-POSTs to the
   companion server, which rewrites `MAY26_VISIBLE_FLAGS` in `feature-visibility.service.ts`.
   If the companion server isn't running, the POST silently fails and you can use Option B instead.

   **Option B — One-shot CLI sync:**

   ```bash
   # reads from browser localStorage via Playwright (default URL: http://localhost:4201)
   npx nx fv-sync fabui-design
   ```

   **Option C — Manual fallback:**

   ```bash
   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-preset.ts --file /tmp/may26.json
   ```

4. **Change deployment assignments if needed:** Update `DEV_PRESET_ID` and/or `PROD_PRESET_ID` in `feature-visibility.service.ts`.
5. **Tag the PR for review:** Include `@Adrian` in the PR description so he knows which preset governs the deploy. The summary table makes it clear exactly what's visible and what's hidden.

### Adding a new shareout preset (example: `aug26-shareout`)

Use this when you want to prepare a new external profile without deleting `may26-shareout`.

1. Add the new preset ID to the `FeatureVisibilityPresetId` type.
2. Add the new preset object to `PRESETS` (with its `overrides`).
3. Keep existing presets (for example `may26-shareout`) unless intentionally retiring them.
4. Point `PROD_PRESET_ID` to the preset that should be live for the next shareout (and optionally update `DEV_PRESET_ID`).

Important:

- One preset is live per deployment target at a time: `DEV_PRESET_ID` (dev), `PROD_PRESET_ID` (external).
- If a helper script has hardcoded preset IDs, update it when adding a new preset ID (for example the known preset list in `apps/fabui-design/tools/feature-visibility-summary.ts`).

### PR description template

When your PR changes feature visibility (new flags, updated preset, or changed deployment preset IDs), include this section:

```markdown
## Feature Visibility

**Dev deployment preset:** `developer-default`  
**External deployment preset:** `may26-shareout`

**Visible features (N):** Viewer 3D, Shop Floor, Focus, ...
**Hidden features (M):** Project Create, Viewer Model Ingestion, ...

> Generated with `npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/feature-visibility-summary.ts`
```

And include an explicit handoff line for Adrian:

```markdown
@Adrian deploy with `PROD_PRESET_ID='aug26-shareout'` for this shareout.
```

### Changing what's deployed

| What you want                                      | What to change                                                                     |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Show/hide individual features in the next shareout | Update the visible-flags set (e.g. `MAY26_VISIBLE_FLAGS`) in the preset definition |
| Switch dev deployment profile                      | Change `DEV_PRESET_ID`                                                             |
| Switch external shareout profile                   | Change `PROD_PRESET_ID`                                                            |
| Create a new shareout profile                      | Add a new preset to `PRESETS`, build its overrides, update `PROD_PRESET_ID`        |

### Console summary (no script runner needed)

If you can't run the script, paste this into the browser DevTools console on a `dev` build:

```javascript
const svc = document.querySelector('fabui-layout')?.__ngContext__?.find((c) => c?.featureVisibility)?.featureVisibility;
if (svc) {
  const preset = svc.getPresets().find((p) => p.id === 'may26-shareout');
  const on = [],
    off = [];
  Object.entries(preset.overrides).forEach(([k, v]) => (v ? on : off).push(k));
  console.log('VISIBLE:', on.join(', '));
  console.log('HIDDEN:', off.join(', '));
}
```

## Pre-shareout checklist

Before Adrian triggers an external deploy, verify locally (via "Preview As External User"):

- [ ] `PROD_PRESET_ID` points to the correct preset for this shareout
- [ ] Nav, routes, and home tiles hide all non-visible features (no dead links)
- [ ] No unintended content is visible to external users
- [ ] The curated/seed data path works for the features under test
- [ ] No local overrides are left active (hit "Reset to environment defaults")
- [ ] PR description includes the feature visibility summary table

## Migration to Statsig

When Statsig backend access is available, the service can be updated to use real feature flags. Only the internal `resolve()` method in `FeatureVisibilityService` changes — the registry structure, guards, nav filtering, and templates stay identical.

```typescript
// Before
private resolve(key: FeatureFlagKey): boolean {
  // ... env-mode logic
}

// After
private resolve(key: FeatureFlagKey): boolean {
  return this.featureFlagsApi.getFlagStatus(`fabui_design_${key}`)();
}
```

---

## Where the code lives

| What                          | Location                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| Flag registry + service       | `libs/fabui-design/shared/util/src/lib/services/feature-visibility.service.ts`       |
| Env-mode helper               | `libs/fabui-design/shared/util/src/lib/helpers/environment-mode.helper.ts`           |
| Route guard                   | `apps/fabui-design/src/app/app.routes.ts`                                            |
| Nav filtering                 | `apps/fabui-design/src/app/module-services/navigation-state.service.ts`              |
| Settings UI                   | `libs/fabui-design/settings/feature/src/lib/settings.component.ts`                   |
| URL bootstrap (`fv-*` params) | `apps/fabui-design/src/app/app.module.ts` (`featureVisibilityUrlInitializerFactory`) |
| Preview banner                | `apps/fabui-design/src/app/layout/fabui-layout.component.ts`                         |
| Companion sync server         | `apps/fabui-design/tools/fv-sync-server.ts` (`npx nx fv-watch fabui-design`)         |
| One-shot sync (Playwright)    | `apps/fabui-design/tools/sync-may26-from-app.ts` (`npx nx fv-sync fabui-design`)     |
| Manual sync (JSON file)       | `apps/fabui-design/tools/sync-may26-preset.ts`                                       |
| Nx targets                    | `apps/fabui-design/project.json` → `fv-sync`, `fv-watch`                             |

---

## CI / Deployment

Builds are triggered automatically when commits land on `develop`.

| Resource                            | URL                                                                   |
| ----------------------------------- | --------------------------------------------------------------------- |
| Build history                       | https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/builds |
| fabui-design build plan             | https://bamboo.trimble.tools/browse/MEPPTF-FABUIDESIGN                |
| Trigger plan (routes affected apps) | https://bamboo.trimble.tools/browse/MEPPTF-V2PWTS-RAPP                |

**To verify a deploy landed on the dev site:**

1. Check the latest `MEPPTF-FABUIDESIGN` build is green
2. Open `dev-fabui-design.mepdevelopment.net` in an incognito window (avoids service worker cache)
3. Go to **Settings → Feature Visibility** → click a preset card — the **Deployment Preferences** section confirms the new build is live

---

## External Pilot via URL

Allows client-facing A/B testing by sharing preset configurations to **dev**, **stg**, and **prod** deployments (where full local overrides are normally blocked). External share URLs are **self-contained**: they carry encoded flag state (`fv-state`) rather than a preset ID, so they work even when the target deployment does not know about locally created presets.

### How it works

1. **Share menu** (internal/dev only): On each preset card, click the **link icon** to open a share menu with Local / Dev / Stg / Prod options.
2. **Copy for environment**:
   - **Local** — URL uses `fv-preset=<id>` (both sides share localStorage preset definitions).
   - **Dev / Stg / Prod** — URL uses `fv-state=<encoded flags>` (+ optional `fv-prefs`) so the target applies flags directly without looking up a preset ID.
3. **Share with clients**: When the user opens the URL on an external deployment, flag overrides are decoded and applied immediately.
4. **Persistence**: Overrides persist in `fabui_feature_visibility_overrides` across page refreshes. Preset-ID URLs still work as a fallback for hardcoded presets.

### Environment matrix

| Environment  | URL                                   | Share URL format             | Applies inline `fv-state`? |
| ------------ | ------------------------------------- | ---------------------------- | -------------------------- |
| Local        | `localhost:4200`                      | `fv-preset` or `fv-state`    | Yes                        |
| Dev-deployed | `dev-fabui-design.mepdevelopment.net` | `fv-state` (from share menu) | Yes                        |
| Staging      | `stg-fabui-design.mepdevelopment.net` | `fv-state`                   | Yes                        |
| Production   | `fabui-design.trimbleplatform.net`    | `fv-state`                   | Yes                        |

### URL parameters

| Param       | Purpose                                                                       |
| ----------- | ----------------------------------------------------------------------------- |
| `fv-preset` | Preset ID lookup (local sharing; external fallback for built-in presets)      |
| `fv-state`  | Base64url-encoded list of enabled flag keys (self-contained external sharing) |
| `fv-prefs`  | Base64url-encoded deployment preferences (mock/live, viewer mode, etc.)       |

### Key storage keys

| Key                                                 | Purpose                                                 |
| --------------------------------------------------- | ------------------------------------------------------- |
| `fabui_feature_visibility_overrides`                | Applied flag overrides (including from `fv-state` URLs) |
| `fabui_feature_visibility_external_preset_override` | Preset ID when applied via `fv-preset` on external      |

### Typical workflow

```
Developer (local)                              Client (dev/stg/prod)
─────────────────                              ────────────────────
1. Create or customize a preset
2. Click link icon → "Copy for Dev/Stg/Prod"
   (URL contains fv-state, not preset ID)
3. Share URL with client               ───────►  4. Opens URL
                                                  5. Flags applied from URL
                                                  6. Overrides persist across refreshes
```
