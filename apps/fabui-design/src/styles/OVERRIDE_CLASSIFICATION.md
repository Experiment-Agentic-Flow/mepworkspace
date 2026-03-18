# FAB UI Style Override Classification

This file classifies overrides in the global style layer and sets a clear owner:

- **Global**: `apps/fabui-design/src/styles.scss` and globally imported partials.
- **Shared mixin**: reusable opt-in styles imported by component SCSS.
- **Component-local**: styles owned by a specific feature/component file.

## File-by-file decisions

### `apps/fabui-design/src/styles/_global-variables.scss`

- **Decision:** Keep
- **Owner:** Global
- **Rationale:** This is the token source for theme-aware colors, elevation, layout constants, and z-index values consumed broadly via `--fab-*`.

### `apps/fabui-design/src/styles/_page-header.scss`

- **Decision:** Keep
- **Owner:** Shared mixin
- **Rationale:** Widely reused and stable abstraction for consistent page title/subtitle/action spacing.

### `apps/fabui-design/src/styles/_modal-form-alignment.scss`

- **Decision:** Simplify
- **Owner:** Shared mixin
- **Rationale:** Still useful for modal-specific alignment and checkbox/radio label styling through `::part(label)`, but many generic full-width rules are already globalized in `styles.scss`.

### `apps/fabui-design/src/styles/_dx-datebox-theme.scss`

- **Decision:** Simplify
- **Owner:** Shared mixin (component-opt-in via `::ng-deep`)
- **Rationale:** Needed for DevExtreme DateBox rendering and state parity with Modus, but current implementation includes duplicated broad reset patterns and blanket descendant selectors.

### `apps/fabui-design/src/styles/_dx-calendar-overrides.scss`

- **Decision:** Keep (as popup owner) + simplify over time
- **Owner:** Global
- **Rationale:** Calendar popup styling should be single-owner and app-wide. Keep this file as the popup/global calendar owner; avoid parallel popup ownership inside DateBox mixins.

### `apps/fabui-design/src/styles/_mixins.scss`

- **Decision:** Keep
- **Owner:** Shared mixin library
- **Rationale:** Establishes reusable token-based patterns. Use as canonical home for shared utility mixins and avoid duplicate equivalents in standalone partials.

### `apps/fabui-design/src/styles/_disabled-state.scss`

- **Decision:** Remove
- **Owner:** N/A (duplicate primitive)
- **Rationale:** Duplicate `disabled-state` mixin already exists in `_mixins.scss`; file is not currently imported/used in app code.

### `apps/fabui-design/src/styles/variables.scss`

- **Decision:** Keep as compatibility shim (repurpose)
- **Owner:** Shared compatibility layer
- **Rationale:** Not actively imported today, but can remain as a stable legacy Sass entrypoint forwarding Trimble core tokens for backward compatibility.

### `apps/fabui-design/src/styles.scss`

- **Decision:** Keep, with strict responsibility boundaries
- **Owner:** Global
- **Rationale:** Correct location for cross-app defaults (fonts, icon setup, navbar/sidenav behavior, form-control full-width defaults). Do not move component-specific behavior here.

## Consolidation rules applied

- Calendar popup styling has a **single global owner**: `_dx-calendar-overrides.scss`.
- DateBox field behavior stays in shared mixins: `_dx-datebox-theme.scss`.
- Modal alignment mixins only carry rules that are not already guaranteed by global defaults.
- Duplicate primitives are removed in favor of one canonical mixin source.
