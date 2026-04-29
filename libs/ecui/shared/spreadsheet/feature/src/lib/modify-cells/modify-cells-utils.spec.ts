import { ModifyCellsUtils } from './modify-cells-utils';
import { ModifyCellsOperation } from './modify-cells-model';

describe('ModifyCellsUtils', () => {
  describe('getModifiedNumberValue', () => {
    it('should getModifiedNumberValue', () => {
      expect(ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.Replace, 10, 20)).toBe(10);
      expect(ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.AddValue, 10, 20)).toBe(30);
      expect(ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.MultiplyBy, 10, 20)).toBe(200);
      expect(ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.AddPercentage, 10, 20)).toBe(22);
    });
  });

  describe('getModifiedStringValue', () => {
    it('should getModifiedStringValue', () => {
      expect(ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.Replace, 'replace', 'oldvalue')).toBe('replace');
      expect(ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.PostfixText, 'postfix', 'oldvalue')).toBe('oldvaluepostfix');
      expect(ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.PrefixText, 'prefix', 'oldvalue')).toBe('prefixoldvalue');
    });
  });
});
