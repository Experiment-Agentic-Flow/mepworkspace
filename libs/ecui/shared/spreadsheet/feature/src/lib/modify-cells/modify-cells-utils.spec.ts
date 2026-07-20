import { ModifyCellsUtils } from './modify-cells-utils';
import { ModifyCellsOperation } from './modify-cells-state';

describe('ModifyCellsUtils', () => {
  describe('getModifiedNumberValue', () => {
    it('should return the operation value when operation is Replace', () => {
      const result = ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.Replace, 10, 20);
      expect(result).toBe(10);
    });

    it('should return the sum of old value and operation value when operation is AddValue', () => {
      const result = ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.AddValue, 10, 20);
      expect(result).toBe(30);
    });

    it('should return the product of old value and operation value when operation is MultiplyBy', () => {
      const result = ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.MultiplyBy, 10, 20);
      expect(result).toBe(200);
    });

    it('should return old value increased by percentage when operation is AddPercentage', () => {
      const result = ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.AddPercentage, 10, 20);
      expect(result).toBe(22);
    });

    it('should return undefined when operation is not a number operation', () => {
      const result = ModifyCellsUtils.getModifiedNumberValue(
        ModifyCellsOperation.PrefixText as unknown as ModifyCellsOperation,
        10,
        20
      );
      expect(result).toBeUndefined();
    });

    it('should return zero when multiplying by zero', () => {
      const result = ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.MultiplyBy, 0, 20);
      expect(result).toBe(0);
    });

    it('should return old value unchanged when adding zero percentage', () => {
      const result = ModifyCellsUtils.getModifiedNumberValue(ModifyCellsOperation.AddPercentage, 0, 20);
      expect(result).toBe(20);
    });
  });

  describe('getModifiedStringValue', () => {
    it('should return the operation value when operation is Replace', () => {
      const result = ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.Replace, 'replace', 'oldvalue');
      expect(result).toBe('replace');
    });

    it('should append the operation value to old value when operation is PostfixText', () => {
      const result = ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.PostfixText, 'postfix', 'oldvalue');
      expect(result).toBe('oldvaluepostfix');
    });

    it('should prepend the operation value to old value when operation is PrefixText', () => {
      const result = ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.PrefixText, 'prefix', 'oldvalue');
      expect(result).toBe('prefixoldvalue');
    });

    it('should return undefined when operation is not a string operation', () => {
      const result = ModifyCellsUtils.getModifiedStringValue(
        ModifyCellsOperation.AddValue as unknown as ModifyCellsOperation,
        'val',
        'oldvalue'
      );
      expect(result).toBeUndefined();
    });

    it('should return empty string as postfix when operation value is empty string', () => {
      const result = ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.PostfixText, '', 'oldvalue');
      expect(result).toBe('oldvalue');
    });

    it('should return empty string as prefix when operation value is empty string', () => {
      const result = ModifyCellsUtils.getModifiedStringValue(ModifyCellsOperation.PrefixText, '', 'oldvalue');
      expect(result).toBe('oldvalue');
    });
  });
});
