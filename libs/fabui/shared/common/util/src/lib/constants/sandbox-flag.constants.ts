/**
 * Prototype-visibility replacement (FabUI porting effort).
 *
 * The fabui-design prototype used a bespoke `feature-visibility.service` +
 * `feature-visibility-groups` (~130 dev-time keys, localStorage overrides, presets, share URLs)
 * to hide unfinished prototype UI from stakeholders inside the standalone design app. That whole
 * mechanism is intentionally NOT ported: in production `fabui` the equivalent intent — "prototype
 * surfaces must be unreachable by customers" — is served by ONE real feature flag plus the
 * flag-gated `/<domain>/preview` routes (see `sandboxFlagGuard`).
 *
 * `FABUI_Sandbox` is declared as a real flag in `@hcworkspace/shared/feature-flags/model`
 * (`IFeatureToggle` / `FeatureToggleData` / `initialFeatureData`), following the `Corsa_Sandbox`
 * precedent. This constant is the SINGLE source of truth for the key name so every surface (the
 * route guard, and any injected-port that conditionally renders prototype UI) references the same
 * string instead of a scattered literal.
 *
 * Boundary note: reading the flag stays in the app/route layer (the guard injects
 * `FeatureFlagsFacade`). A `scope:sandbox` page may only observe it through an injected port/token,
 * never by importing `@hcworkspace/shared/feature-flags/data-access` directly.
 */
export const FABUI_SANDBOX_FLAG = 'FABUI_Sandbox' as const;
