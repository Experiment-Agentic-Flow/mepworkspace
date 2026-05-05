import { ValueToText } from './value-to-text';
import { FieldInfo } from './field-info';
import { DataType } from '@mescius/wijmo';

describe('FieldInfo', () => {
  beforeEach(() => {});

  describe('constructor', () => {
    it('should initialize field properties when constructed', () => {
      let fieldInfo = new FieldInfo('total', 'Total', DataType.Number, 'left', 99, '');

      expect(fieldInfo).toBeTruthy();

      // check argument order
      expect(fieldInfo.fieldName).toBe('total');
      expect(fieldInfo.fieldDisplayName).toBe('Total');
      expect(fieldInfo.dataType).toBe(DataType.Number);
      expect(fieldInfo.align).toBe('left');
      expect(fieldInfo.width).toBe(99);

      fieldInfo = new FieldInfo('total', 'Total', DataType.Number, undefined, undefined, undefined, true);
      expect(fieldInfo.readOnly).toBeTruthy();

      expect(FieldInfo.clone(fieldInfo)).toBeDefined();
    });
  });
});

describe('ValueToText', () => {
  beforeEach(() => {});

  describe('lookupValueText', () => {
    it('should return matching text when value exists', () => {
      let vtt = new ValueToText('value', 'text');

      expect(vtt).toBeTruthy();

      expect(ValueToText.lookupValueText([vtt], 'value')).toBeTruthy();
    });
  });
});
