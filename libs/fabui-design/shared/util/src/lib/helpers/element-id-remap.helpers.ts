/**
 * Element-id re-key helpers (viewer identity migration, FAB-611 §8.3).
 *
 * When the federated viewer teaches the host new legacy-numeric → GUID id
 * aliases, every holder of element ids (NgRx store, state-machine snapshots)
 * re-keys together so membership joins stay consistent. These small helpers
 * centralize the two operations that were otherwise duplicated across the
 * reducer and the viewer state machine.
 */

/** An old-id → new-id alias produced by the identity migration. */
export interface ElementIdAlias {
  from: string;
  to: string;
}

/** Build an old-id → new-id lookup from a list of aliases. */
export function buildElementIdAliasMap(aliases: readonly ElementIdAlias[]): Map<string, string> {
  return new Map(aliases.map(({ from, to }) => [from, to]));
}

/**
 * Re-key an id array via the alias map. Returns the SAME array reference when
 * nothing matched, so callers can skip downstream state writes.
 */
export function remapElementIdArray(ids: string[], aliasMap: ReadonlyMap<string, string>): string[] {
  return ids.some((id) => aliasMap.has(id)) ? ids.map((id) => aliasMap.get(id) ?? id) : ids;
}
