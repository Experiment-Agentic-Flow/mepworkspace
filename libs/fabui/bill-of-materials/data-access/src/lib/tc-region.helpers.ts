/**
 * Maps a Corsa project's Trimble Connect region value onto the region code the
 * fab-3d-viewer contract's `initialize()` expects.
 *
 * WHY THIS EXISTS: the Corsa project/model API reports the TC region in its own
 * vocabulary (e.g. `northAmerica`), but the remote resolves the region by matching
 * against TC's own values - the short code (`'us' | 'eu' | 'ap' | 'ap-au'`) or the
 * location string (`'UsEast'`, `'Europe'`, ...). A raw `northAmerica` matches
 * NEITHER, so the remote can't resolve a region and data loading fails. (The old
 * fabui-design viewer sidestepped this by hardcoding `'us'` everywhere.)
 *
 * The map covers the known Corsa region values; short codes pass through unchanged
 * so a value that is already contract-shaped is safe to feed in. Unknown values
 * fall back to `'us'` (the historical default) with a warning so the gap is visible
 * and easy to extend.
 */

/** TC region short codes accepted by the viewer contract's `initialize()`. */
export type TcRegionCode = 'us' | 'eu' | 'ap' | 'ap-au';

const DEFAULT_TC_REGION: TcRegionCode = 'us';

/** Corsa region vocabulary (and legacy aliases) -> TC contract region code. */
const CORSA_REGION_TO_TC: Readonly<Record<string, TcRegionCode>> = {
  northamerica: 'us',
  na: 'us',
  us: 'us',
  europe: 'eu',
  eu: 'eu',
  asiapacific: 'ap',
  ap: 'ap',
  australia: 'ap-au',
  'ap-au': 'ap-au',
};

/**
 * Translate a Corsa TC region value to a contract region code. Case-insensitive.
 * Returns `'us'` (with a console warning) for null/empty/unrecognized input so the
 * viewer still initializes rather than silently failing to resolve a region.
 */
export function corsaRegionToTcRegion(region: string | null | undefined): TcRegionCode {
  const normalized = region?.trim().toLowerCase();
  if (!normalized) {
    console.warn('[Viewer3D] no TC region supplied; defaulting to', DEFAULT_TC_REGION);
    return DEFAULT_TC_REGION;
  }
  const code = CORSA_REGION_TO_TC[normalized];
  if (!code) {
    console.warn(
      `[Viewer3D] unrecognized TC region "${region}"; defaulting to ${DEFAULT_TC_REGION}. ` +
        'Add it to CORSA_REGION_TO_TC in tc-region.helpers.ts.'
    );
    return DEFAULT_TC_REGION;
  }
  return code;
}
