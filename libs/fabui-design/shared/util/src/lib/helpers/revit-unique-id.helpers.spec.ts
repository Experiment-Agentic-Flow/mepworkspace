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
    it('derives the export id (episode guid low 32 bits XOR element id) and encodes it', () => {
      // Episode hex: be4a15aabd184c0da9d15c6333a350c8, element id 000f0361
      // Export hex : be4a15aabd184c0da9d15c63 + (33a350c8 ^ 000f0361 = 33ac53a9)
      const guid = revitUniqueIdToIfcGuid('be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f0361');
      expect(guid).toHaveLength(22);
      expect(ifcGuidToHex(guid as string)).toBe('be4a15aabd184c0da9d15c6333ac53a9');
    });

    it('matches LIVE-VERIFIED viewer GUIDs (sampled from a loaded TRB model, FAB-563)', () => {
      // Ground truth captured via the bomLink derivation diagnostic: each pair is
      // an entity's "Element Unique ID" property and its ACTUAL viewer GUID.
      const vectors: Array<[uniqueId: string, ifcGuid: string]> = [
        ['c3cb7a17-a1f1-4ec2-b61b-75209fa47499-0025503e', '33oteNeV5EmhORTI2VWIId'],
        ['60ed2d8c-3943-4e8a-a334-fd947d5d9a5a-00255160', '1WxIsCEKDEYgCq$PHzUCiw'],
        ['60ed2d8c-3943-4e8a-a334-fd947d5d9a5a-002551bb', '1WxIsCEKDEYgCq$PHzUClX'],
        ['92e22fcf-8585-4110-8ae6-3599490b554d-00880174', '2IuY$FXOL148hcDPb9WrGv'],
        ['92e22fcf-8585-4110-8ae6-3599490b554d-00880175', '2IuY$FXOL148hcDPb9WrGu'],
      ];
      for (const [uniqueId, expected] of vectors) {
        expect(revitUniqueIdToIfcGuid(uniqueId)).toBe(expected);
      }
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
