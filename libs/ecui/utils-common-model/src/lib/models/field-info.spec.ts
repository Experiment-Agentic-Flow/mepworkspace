import { ValueToText } from './value-to-text';
import { FieldInfo } from './field-info';
import { DataType } from '@mescius/wijmo';

describe('FieldInfo', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('constructor', () => {
    it('should initialize all provided field properties when constructed with explicit values', () => {
      const fieldInfo = new FieldInfo('total', 'Total', DataType.Number, 'left', 99, 'N2');

      expect(fieldInfo.fieldName).toBe('total');
      expect(fieldInfo.fieldDisplayName).toBe('Total');
      expect(fieldInfo.dataType).toBe(DataType.Number);
      expect(fieldInfo.align).toBe('left');
      expect(fieldInfo.width).toBe(99);
      expect(fieldInfo.format).toBe('N2');
      expect(fieldInfo.readOnly).toBe(false);
      expect(fieldInfo.nonEditable).toBe(false);
    });

    it('should apply numeric defaults for align, width, and format when dataType is Number and none are provided', () => {
      const fieldInfo = new FieldInfo('amount', 'Amount', DataType.Number);

      expect(fieldInfo.align).toBe('right');
      expect(fieldInfo.width).toBe(100);
      expect(fieldInfo.format).toBe('N');
    });

    it('should apply string defaults for align, width, and format when dataType is String and none are provided', () => {
      const fieldInfo = new FieldInfo('name', 'Name', DataType.String);

      expect(fieldInfo.align).toBe('left');
      expect(fieldInfo.width).toBe(200);
      expect(fieldInfo.format).toBe('');
    });

    it('should set readOnly to true when readOnly argument is true', () => {
      const fieldInfo = new FieldInfo('total', 'Total', DataType.Number, undefined, undefined, undefined, true);

      expect(fieldInfo.readOnly).toBe(true);
    });

    it('should default readOnly to false when not provided', () => {
      const fieldInfo = new FieldInfo('total', 'Total', DataType.Number);

      expect(fieldInfo.readOnly).toBe(false);
    });
  });

  describe('clone', () => {
    it('should return a new FieldInfo instance with all properties copied when cloning a field', () => {
      const original = new FieldInfo('total', 'Total', DataType.Number, 'right', 120, 'N2', true);
      original.nonEditable = true;

      const cloned = FieldInfo.clone(original);

      expect(cloned).not.toBe(original);
      expect(cloned.fieldName).toBe('total');
      expect(cloned.fieldDisplayName).toBe('Total');
      expect(cloned.dataType).toBe(DataType.Number);
      expect(cloned.align).toBe('right');
      expect(cloned.width).toBe(120);
      expect(cloned.format).toBe('N2');
      expect(cloned.readOnly).toBe(true);
      expect(cloned.nonEditable).toBe(true);
    });

    it('should deep copy valueToTextMap entries when the original has a valueToTextMap', () => {
      const original = new FieldInfo('status', 'Status', DataType.Number);
      original.valueToTextMap = [
        new ValueToText(1, 'Active', 'key.active'),
        new ValueToText(0, 'Inactive', 'key.inactive'),
      ];

      const cloned = FieldInfo.clone(original);

      expect(cloned.valueToTextMap).not.toBe(original.valueToTextMap);
      expect(cloned.valueToTextMap).toHaveLength(2);
      expect(cloned.valueToTextMap[0]).not.toBe(original.valueToTextMap[0]);
      expect(cloned.valueToTextMap[0].value).toBe(1);
      expect(cloned.valueToTextMap[0].text).toBe('Active');
      expect(cloned.valueToTextMap[0].translationKey).toBe('key.active');
      expect(cloned.valueToTextMap[1].value).toBe(0);
      expect(cloned.valueToTextMap[1].text).toBe('Inactive');
    });

    it('should not set valueToTextMap when the original has none', () => {
      const original = new FieldInfo('name', 'Name', DataType.String);

      const cloned = FieldInfo.clone(original);

      expect(cloned.valueToTextMap).toBeUndefined();
    });
  });
});

describe('ValueToText', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('lookupValueText', () => {
    it('should return the matching text when a value exists in the entries', () => {
      const entries = [new ValueToText('active', 'Active'), new ValueToText('inactive', 'Inactive')];

      expect(ValueToText.lookupValueText(entries, 'active')).toBe('Active');
      expect(ValueToText.lookupValueText(entries, 'inactive')).toBe('Inactive');
    });

    it('should return the fallback text when no match is found and an entry with undefined value exists', () => {
      const fallback = new ValueToText(undefined, 'Unknown');
      const entries = [new ValueToText('active', 'Active'), fallback];

      expect(ValueToText.lookupValueText(entries, 'missing')).toBe('Unknown');
    });

    it('should return undefined when no match is found and no fallback entry exists', () => {
      const entries = [new ValueToText('active', 'Active')];

      expect(ValueToText.lookupValueText(entries, 'missing')).toBeUndefined();
    });

    it('should store value, text, and optional translationKey when constructed', () => {
      const vtt = new ValueToText('val', 'Label', 'translation.key');

      expect(vtt.value).toBe('val');
      expect(vtt.text).toBe('Label');
      expect(vtt.translationKey).toBe('translation.key');
    });
  });
});
