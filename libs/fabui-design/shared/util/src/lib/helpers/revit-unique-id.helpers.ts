/**
 * Revit "Element Unique ID" → IFC GlobalId derivation (FAB-563 review item A1).
 *
 * BOM rows carry Revit UniqueIds (`<episode guid>-<8 hex chars>`, e.g.
 * `be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f0361`). The federated 3D viewer
 * identifies entities by IFC GlobalId. Revit's own IFC export derives the
 * GlobalId mechanically from the UniqueId (the `ExportUtils.GetExportId`
 * algorithm), so the mapping needs NO model scan:
 *
 *   1. The UniqueId suffix is the Revit element id in hex.
 *   2. The "export id" GUID is the episode guid with its low 32 bits XORed
 *      with that element id.
 *   3. The IFC GlobalId is the export id encoded as 22 characters of the IFC
 *      base64 alphabet (128 bits, most-significant first, so the first
 *      character is always 0-3).
 *
 * Verified live (FAB-563) against TRB models: sampled entities' "Element
 * Unique ID" properties derive to their actual viewer GUIDs.
 */

const IFC_GUID_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';

/** `<8-4-4-4-12 hex guid>-<8 hex>` — the Revit Element Unique ID shape. */
const REVIT_UNIQUE_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]{8}$/i;

export function isRevitUniqueId(value: string): boolean {
  return REVIT_UNIQUE_ID_RE.test(value);
}

/**
 * Derive the IFC GlobalId for a Revit Element Unique ID.
 * Returns `null` when the input is not a well-formed Revit UniqueId.
 */
export function revitUniqueIdToIfcGuid(uniqueId: string): string | null {
  if (!isRevitUniqueId(uniqueId)) return null;

  const episodeHex = uniqueId.slice(0, 36).replace(/-/g, '').toLowerCase(); // 32 hex chars
  const suffixHex = uniqueId.slice(37).toLowerCase(); // 8 hex chars (the element id)
  // Export id = episode guid with its low 32 bits XORed with the element id.
  const exportLow = (parseInt(episodeHex.slice(24), 16) ^ parseInt(suffixHex, 16)) >>> 0;
  const exportHex = episodeHex.slice(0, 24) + exportLow.toString(16).padStart(8, '0');

  return hexToIfcGuid(exportHex);
}

/** Encode 32 hex chars (128 bits) as a 22-char IFC GlobalId. */
export function hexToIfcGuid(hex32: string): string {
  let n = BigInt(`0x${hex32}`);
  const chars = new Array<string>(22);
  for (let i = 21; i >= 0; i--) {
    chars[i] = IFC_GUID_ALPHABET[Number(n % 64n)];
    n /= 64n;
  }
  return chars.join('');
}

/**
 * Decode a 22-char IFC GlobalId back to 32 hex chars (128 bits).
 * Returns `null` for malformed input. Provided for round-trip verification
 * and diagnostics.
 */
export function ifcGuidToHex(ifcGuid: string): string | null {
  if (ifcGuid.length !== 22) return null;
  let n = 0n;
  for (const char of ifcGuid) {
    const digit = IFC_GUID_ALPHABET.indexOf(char);
    if (digit < 0) return null;
    n = n * 64n + BigInt(digit);
  }
  // 22 base64 digits can encode up to 132 bits; a valid GlobalId fits in 128.
  if (n >= 1n << 128n) return null;
  return n.toString(16).padStart(32, '0');
}
