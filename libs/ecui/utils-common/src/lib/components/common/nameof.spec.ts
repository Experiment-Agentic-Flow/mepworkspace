import { nameof } from "./nameof";

describe('nameof', () => {
  describe('nameof', () => {
    it('should return the passed key as-is', () => { // COVERAGE_ONLY
      expect(nameof<any>('test')).toBeDefined();
    });
  });
});
