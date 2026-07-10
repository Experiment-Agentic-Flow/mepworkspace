import { hexToIfcGuid, ifcGuidToHex, isRevitUniqueId, revitUniqueIdToIfcGuid } from './revit-unique-id.helpers';

describe('revit-unique-id.helpers', () => {
  describe('isRevitUniqueId', () => {
    it('accepts the canonical <guid>-<8 hex> shape (case-insensitive)', () => {
      expect(isRevitUniqueId('be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f0361')).toBe(true);
      expect(isRevitUniqueId('BE4A15AA-BD18-4C0D-A9D1-5C6333A350C8-000F0361')).toBe(true);
    });

    it('rejects composite viewer ids, plain guids, and garbage', () => {
      expect(isRevitUniqueId('rsMneTzaHKY.trb-1980')).toBe(false); // numeric composite
      expect(isRevitUniqueId('rsMneTzaHKY.trb-2O2Fr$t4X7Zf8NOew3FLKI')).toBe(false); // guid composite
      expect(isRevitUniqueId('be4a15aa-bd18-4c0d-a9d1-5c6333a350c8')).toBe(false); // bare guid
      expect(isRevitUniqueId('be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f036')).toBe(false); // 7-hex suffix
      expect(isRevitUniqueId('')).toBe(false);
    });
  });

  describe('hexToIfcGuid / ifcGuidToHex', () => {
    it('encodes 128 bits MSB-first into 22 chars (first char 0-3)', () => {
      expect(hexToIfcGuid('00000000000000000000000000000000')).toBe('0000000000000000000000');
      expect(hexToIfcGuid('00000000000000000000000000000001')).toBe('0000000000000000000001');
      expect(hexToIfcGuid('0000000000000000000000000000003f')).toBe('000000000000000000000$');
      // 2^126 -> first char '1'; all-ones -> first char '3'
      expect(hexToIfcGuid('40000000000000000000000000000000')[0]).toBe('1');
      expect(hexToIfcGuid('ffffffffffffffffffffffffffffffff')[0]).toBe('3');
      expect(hexToIfcGuid('ffffffffffffffffffffffffffffffff')).toBe('3$$$$$$$$$$$$$$$$$$$$$');
    });

    it('round-trips arbitrary values', () => {
      const samples = [
        'be4a15aabd184c0da9d15c63000f0361',
        '4cd024f75dfa456aaaffd2606f0739f8',
        '00000000000000000000000000000000',
        'ffffffffffffffffffffffffffffffff',
      ];
      for (const hex of samples) {
        expect(ifcGuidToHex(hexToIfcGuid(hex))).toBe(hex);
      }
    });

    it('ifcGuidToHex rejects malformed input', () => {
      expect(ifcGuidToHex('short')).toBeNull();
      expect(ifcGuidToHex('!!!!!!!!!!!!!!!!!!!!!!')).toBeNull();
      // 22 max digits would exceed 128 bits (132-bit value)
      expect(ifcGuidToHex('$$$$$$$$$$$$$$$$$$$$$$')).toBeNull();
    });
  });

  describe('revitUniqueIdToIfcGuid', () => {
    it('derives the export id (episode guid low 32 bits replaced by the suffix) and encodes it', () => {
      // Episode hex: be4a15aabd184c0da9d15c6333a350c8, suffix 000f0361
      // Export hex : be4a15aabd184c0da9d15c63 + 000f0361
      const guid = revitUniqueIdToIfcGuid('be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f0361');
      expect(guid).toHaveLength(22);
      expect(ifcGuidToHex(guid as string)).toBe('be4a15aabd184c0da9d15c63000f0361');
    });

    it('is deterministic and distinguishes elements of the same document', () => {
      const a = revitUniqueIdToIfcGuid('3aefd7bf-69e7-4b43-8f23-b9837c57671c-00a26e90');
      const b = revitUniqueIdToIfcGuid('3aefd7bf-69e7-4b43-8f23-b9837c57671c-00a271f0');
      expect(a).toHaveLength(22);
      expect(a).not.toBe(b);
      expect(revitUniqueIdToIfcGuid('3aefd7bf-69e7-4b43-8f23-b9837c57671c-00a26e90')).toBe(a);
    });

    it('returns null for non-Revit ids (composite viewer ids pass through untouched upstream)', () => {
      expect(revitUniqueIdToIfcGuid('rsMneTzaHKY.trb-1980')).toBeNull();
      expect(revitUniqueIdToIfcGuid('fake-element-123')).toBeNull();
    });
  });
});
