import { Pass, PassType, PassValue } from './pass';

describe('Pass', () => {
  describe('clone', () => {
    it('should preserve all properties when cloning a pass with full data', () => {
      const original = new Pass(PassType.Add, 1);
      original.formulaId = 'formula-123';
      original.remark = 'remark';
      original.values = [new PassValue('Length', 'ft', 10, 'length-name', 'drawing-1', 'annotation-1')];
      original.result = new PassValue('', 'sqft', 25, undefined, 'drawing-2', 'annotation-2');

      const clone = Pass.clone(original);

      expect(clone).not.toBe(original);
      expect(clone.type).toBe(PassType.Add);
      expect(clone.passNumber).toBe(1);
      expect(clone.formulaId).toBe('formula-123');
      expect(clone.remark).toBe('remark');
      expect(clone.values).toEqual(original.values);
      expect(clone.values).not.toBe(original.values);
      expect(clone.values[0]).not.toBe(original.values[0]);
      expect(clone.values[0].name).toBe('Length');
      expect(clone.values[0].unit).toBe('ft');
      expect(clone.values[0].value).toBe(10);
      expect(clone.values[0].valueName).toBe('length-name');
      expect(clone.values[0].drawingId).toBe('drawing-1');
      expect(clone.values[0].annotationId).toBe('annotation-1');
      expect(clone.result).toEqual(original.result);
      expect(clone.result).not.toBe(original.result);
      expect(clone.result.unit).toBe('sqft');
      expect(clone.result.value).toBe(25);
      expect(clone.result.drawingId).toBe('drawing-2');
      expect(clone.result.annotationId).toBe('annotation-2');
    });

    it('should clone pass with empty formulaId when formulaId is empty string', () => {
      const original = new Pass(PassType.Update, 2);
      original.formulaId = '';
      original.values = [new PassValue('Width', 'ft', 3)];

      const clone = Pass.clone(original);

      expect(clone).not.toBe(original);
      expect(clone.type).toBe(PassType.Update);
      expect(clone.passNumber).toBe(2);
      expect(clone.formulaId).toBe('');
      expect(clone.remark).toBe('');
      expect(clone.values).not.toBe(original.values);
      expect(clone.values).toHaveLength(1);
      expect(clone.values[0].name).toBe('Width');
      expect(clone.values[0].unit).toBe('ft');
      expect(clone.values[0].value).toBe(3);
      expect(clone.result.value).toBe(0);
      expect(clone.result.unit).toBe('');
    });
  });
});
