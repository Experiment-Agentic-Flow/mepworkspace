# Feature Visibility

> **Status:** Implemented  
> **Date:** 2026-06-17  
> **Context:** [Branch Strategy Problem Definition](./branch-strategy-problem-definition.md)

---

## Before you start any feature work

Two questions. Ten seconds. Answer these before writing any code or prompting for a new feature.

**1. Will external users see this in the next shareout?**

| Answer | What to do |
|---|---|
| Yes | Build normally. No flags, no registry entry. |
| No / not sure yet | Add a registry entry (`external: false`). Wrap new UI in `@if`. Switch service behavior if needed. |

**2. Am I touching something external users already rely on?**

| Answer | What to do |
|---|---|
| No — this is a new addition | Wrap just the new part. Existing feature is untouched. |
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

Features are controlled by a registry in `FeatureVisibilityService`. If a feature isn't in the registry, it's always visible. If it is in the registry, its visibility on external builds is determined by the **designated production preset** (`EXTERNAL_PRESET_ID`).

```
Not in registry                           → visible everywhere (default)
In registry, preset says true             → visible on external builds
In registry, preset says false            → hidden on external builds (dev/local only)
```

---

## Environment modes

The service derives a mode from `environment.type`, which is baked into every build:

| `environment.type` | Mode | Features shown |
|---|---|---|
| `dev` | Internal | Everything |
| `prod-local` | Internal | Everything |
| `stg` | External | Stable features only |
| `prod` | External | Stable features only |

The external site (`fabui-design.trimbleplatform.net`) uses the `prod` build. The internal dev site (`dev-fabui-design.mepdevelopment.net`) uses the `dev` build. No pipeline changes are needed — the mode is determined entirely by which environment file gets baked in at build time.

---

## Day-to-day workflow

### Building a feature that IS ready for external users

**Do nothing.** Build it normally. It will appear on both the internal dev site and the external site. No flag, no registry entry, no guard needed.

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

That's it. On the internal dev site and locally, the feature is fully visible. On the external site it is hidden — no nav item, no route access, no dead links.

### Promoting a feature to external users

When the feature is ready for external users, add its key to the production preset's visible set. For example, to include it in `may26-shareout`:

```typescript
const MAY26_VISIBLE_FLAGS = new Set<FeatureFlagKey>([
  // ... existing flags ...
  'myNewFeature',  // ← add here
]);
```

Or if the feature is permanently stable and you don't need to ever gate it again, remove the registry entry and the `@if` / route guard entirely.

### Previewing what external users see (locally)

Open **Settings > Feature Visibility** (visible only on internal builds). Flip **"Preview External Mode"** on. Everything with `external: false` vanishes — exactly what an external user would see. Flip it off to return to normal.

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

Important: visibility presets control **what is shown**. Dev/demo preferences (mock data source, extra mock projects, 3D viewer mode) are separate behavior switches and are persisted independently.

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

---

## Using isExternalMode() in services (behavior switch)

Feature visibility isn't only for templates. The same signal can be injected into NgRx effects and data services to switch *behavior*, not just appearance.

The most common case: a feature needs curated seed data for an external test, but uses live inference internally. Both implementations live in the same codebase; the signal decides which one runs:

```typescript
// In an NgRx effect
loadAssemblies$ = createEffect(() =>
  this.actions$.pipe(
    ofType(loadAssemblies),
    switchMap(() =>
      this.featureVisibility.isExternalMode()
        ? this.service.loadFromSeedRegistry()   // external: curated, convincing
        : this.service.loadFromLiveInference()  // internal: WIP approach
    )
  )
);
```

**The important constraint:** both implementations must be independent end-to-end (load → transform → dispatch). If they share state and write conflicting data to the same store slice, no flag will fix that — the implementations need to be separated first before you can switch between them cleanly.

### What this handles vs what it does not

| Situation | Handled? |
|---|---|
| Switching data source (seed vs live) | Yes |
| Switching service behavior (gated TC projects vs all) | Yes |
| Hiding UI elements (panels, pages, nav) | Yes |
| Two implementations that corrupt each other's shared state | No — needs code separation first |
| Showing completely different apps to different users | No — that's a different product problem |

---

## What gets gated

Three layers work together so there are no gaps:

| Layer | How | Example |
|---|---|---|
| **Nav sidebar** | Menu items for gated features are filtered out | Viewer 3D disappears from the sidebar |
| **Route guard** | Direct URL access is blocked, redirects to home | Navigating to `/viewer-3d` redirects to `/home` |
| **In-page elements** | `@if` wrapper hides UI elements within pages | A WIP panel inside Work Packages is hidden |

All three layers update reactively — flipping the local override in Settings instantly shows or hides features without a page refresh.

## Full flag registry

The canonical registry is defined in `FeatureVisibilityService` (`FLAG_DEFS`) and currently contains 84 keys.

| Key | Default external | Controls |
|---|---|---|
| `viewer3d` | hidden | Viewer routes (`/viewer-3d`, `/dev/viewer-3d`, `/bom-detached`) |
| `shopFloor` | hidden | Shop route (`/shop`) |
| `focus` | hidden | Focus routes (`/focus`, `/shop-focus`) and WP focus entry points |
| `uiComponentsDemo` | hidden | UI components demo route |
| `featureVisibilityControls` | hidden | Settings > Feature Visibility panel |
| `homeIssuesWidget` | hidden | Home issues widget section |
| `navbarNotifications` | hidden | Navbar notifications panel |
| `projectCreate` | hidden | New Project button + `/projects/create` |
| `projectCorsaViews` | hidden | Project details Corsa Views tab |
| `projectFilesTab` | hidden | Project details Files tab |
| `projectActivityTab` | hidden | Project details Activity tab |
| `projectSettingsIntegrations` | hidden | Project settings Integrations section |
| `workPackagesBoardView` | hidden | Work Packages board/prioritize mode |
| `workPackagesReleaseToShop` | hidden | Release/Unrelease bulk actions + modal |
| `workPackagesCreate` | hidden | New Work Package actions and create flow |
| `workPackagesAdvancedFilters` | hidden | Shop-specific filter facets (Workshop, Work Area, Released, Assignment) |
| `settingsShopSetup` | hidden | Settings "Shop Setup" nav group |
| `settingsUsersRoles` | hidden | Settings "Users & Roles" nav group |
| `settingsAiConfig` | hidden | Settings "AI Configuration" nav group |
| `settingsIntegrations` | hidden | Settings "System Integrations" nav group |
| `settingsTagStorybook` | hidden | Settings "Tag Storybook" section |
| `settingsDevPreferences` | hidden | Settings dev preference controls (mock data, extra projects, viewer mode) |
| `viewerBomTab` | hidden | Viewer BOM tab visibility |
| `viewerFiltersTab` | hidden | Viewer Filters tab visibility |
| `viewerAppearanceTab` | hidden | Viewer Appearance tab visibility |
| `viewerAssemblyCreate` | hidden | Assembly create actions in viewer |
| `viewerWorkPackageCreate` | hidden | Work Package create actions in viewer |
| `viewerModelIngestion` | hidden | Model ingestion/classification actions and modals |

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
8. **Local overrides are local only.** The per-feature toggles and Preview External Mode are for local testing. They live in `localStorage` and never influence what actually deploys. A "Reset to environment defaults" button clears them.
9. **Review flags at shareout time.** When prepping an external deploy, review the registry and delete stale flags + dead code. Tie hygiene to the deploy cadence, not the calendar.

## Production / shareout deployment workflow

### How external visibility is determined

On `stg` and `prod` builds, the app runs in **external mode**. External visibility is driven by **a single designated preset**, defined in code:

```typescript
// feature-visibility.service.ts
export const EXTERNAL_PRESET_ID: FeatureVisibilityPresetId = 'may26-shareout';
```

Whatever flags the `may26-shareout` preset marks as `true` are visible to external users. Everything else is hidden. This replaces the old per-flag `external` field — the preset is the single source of truth.

### When you're ready to deploy

1. **Verify locally:** Apply the target preset in Settings (or enable "Preview External Mode") and walk through the app to confirm the experience is correct.
2. **Generate the PR summary:** Run the script to get a markdown summary:
   ```bash
   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/feature-visibility-summary.ts
   ```
   Paste the output into your PR description under a **Feature Visibility** section.
3. **Sync your local May26 preset into code automatically:**
   ```bash
   # default URL: http://localhost:4200
   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-from-app.ts

   # optional: target another running app URL
   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-from-app.ts --url https://dev-fabui-design.mepdevelopment.net
   ```
   This reads `fabui_feature_visibility_preset_definitions` from browser `localStorage` and rewrites
   `MAY26_VISIBLE_FLAGS` in `feature-visibility.service.ts`.
   
   If needed, the manual fallback still exists:
   ```bash
   npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/sync-may26-preset.ts --file /tmp/may26.json
   ```
4. **Change the active external preset if needed:** If you need to deploy a different profile, update `EXTERNAL_PRESET_ID` in `feature-visibility.service.ts` to point to the new preset.
5. **Tag the PR for review:** Include `@Adrian` in the PR description so he knows which preset governs the deploy. The summary table makes it clear exactly what's visible and what's hidden.

### Adding a new shareout preset (example: `aug26-shareout`)

Use this when you want to prepare a new external profile without deleting `may26-shareout`.

1. Add the new preset ID to the `FeatureVisibilityPresetId` type.
2. Add the new preset object to `PRESETS` (with its `overrides`).
3. Keep existing presets (for example `may26-shareout`) unless intentionally retiring them.
4. Point `EXTERNAL_PRESET_ID` to the preset that should be live for the next shareout.

Important:
- Only one preset is live on external deployments at a time: the one selected by `EXTERNAL_PRESET_ID`.
- If a helper script has hardcoded preset IDs, update it when adding a new preset ID (for example the known preset list in `apps/fabui-design/tools/feature-visibility-summary.ts`).

### PR description template

When your PR changes feature visibility (new flags, updated preset, or changed `EXTERNAL_PRESET_ID`), include this section:

```markdown
## Feature Visibility

**Active external preset:** `may26-shareout`

**Visible features (N):** Viewer 3D, Shop Floor, Focus, ...
**Hidden features (M):** Project Create, Viewer Model Ingestion, ...

> Generated with `npx tsx --tsconfig apps/fabui-design/tools/tsconfig.tools.json apps/fabui-design/tools/feature-visibility-summary.ts`
```

And include an explicit handoff line for Adrian:

```markdown
@Adrian deploy with `EXTERNAL_PRESET_ID='aug26-shareout'` for this shareout.
```

### Changing what's deployed

| What you want | What to change |
|---|---|
| Show/hide individual features in the next shareout | Update the visible-flags set (e.g. `MAY26_VISIBLE_FLAGS`) in the preset definition |
| Switch to a completely different feature profile | Change `EXTERNAL_PRESET_ID` to point to a different preset |
| Create a new shareout profile | Add a new preset to `PRESETS`, build its overrides, update `EXTERNAL_PRESET_ID` |

### Console summary (no script runner needed)

If you can't run the script, paste this into the browser DevTools console on a `dev` build:

```javascript
const svc = document.querySelector('fabui-layout')?.__ngContext__
  ?.find(c => c?.featureVisibility)?.featureVisibility;
if (svc) {
  const preset = svc.getPresets().find(p => p.id === 'may26-shareout');
  const on = [], off = [];
  Object.entries(preset.overrides).forEach(([k,v]) => (v ? on : off).push(k));
  console.log('VISIBLE:', on.join(', '));
  console.log('HIDDEN:', off.join(', '));
}
```

## Pre-shareout checklist

Before Adrian triggers an external deploy, verify (locally, via Preview External Mode):

- [ ] `EXTERNAL_PRESET_ID` points to the correct preset for this shareout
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

| What | Location |
|---|---|
| Flag registry + service | `libs/fabui-design/shared/util/src/lib/services/feature-visibility.service.ts` |
| Env-mode helper | `libs/fabui-design/shared/util/src/lib/helpers/environment-mode.helper.ts` |
| Route guard | `apps/fabui-design/src/app/app.routes.ts` |
| Nav filtering | `apps/fabui-design/src/app/module-services/navigation-state.service.ts` |
| Settings UI | `libs/fabui-design/settings/feature/src/lib/settings.component.ts` |
| Preview banner | `apps/fabui-design/src/app/layout/fabui-layout.component.ts` |
