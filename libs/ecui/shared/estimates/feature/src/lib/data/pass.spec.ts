import { Pass, PassType, PassValue } from './pass';

describe('Pass', () => {
  describe('clone', () => {
    it('should preserve formulaId when cloning a pass', () => {
      const original = new Pass(PassType.Add, 1);
      original.formulaId = 'formula-123';
      original.remark = 'remark';
      original.values = [new PassValue('Length', 'ft', 10, 'length-name', 'drawing-1', 'annotation-1')];
      original.result = new PassValue('', 'sqft', 25, undefined, 'drawing-2', 'annotation-2');

      const clone = Pass.clone(original);

      expect(clone).not.toBe(original);
      expect(clone.formulaId).toBe('formula-123');
      expect(clone.remark).toBe('remark');
      expect(clone.values).toEqual(original.values);
      expect(clone.values).not.toBe(original.values);
      expect(clone.result).toEqual(original.result);
      expect(clone.result).not.toBe(original.result);
    });

    it('should allow an empty formulaId when cloning', () => {
      const original = new Pass(PassType.Update, 2);
      original.formulaId = '';
      original.values = [new PassValue('Width', 'ft', 3)];

      const clone = Pass.clone(original);

      expect(clone.formulaId).toBe('');
      expect(clone.values[0].name).toBe('Width');
      expect(clone.result.value).toBe(0);
    });
  });
});
