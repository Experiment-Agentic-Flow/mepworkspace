import { DataType } from '@mescius/wijmo';
import { DataEntryMode } from './data-entry-mode';
import { SimpleColumnInfo } from './simple-column-info';

describe('SimpleColumnInfo', () => {
  describe('constructor', () => {
    it('should set required fields and apply defaults when only required arguments are provided', () => {
      const column = new SimpleColumnInfo('myField', 'My Field', DataType.String);

      expect(column.fieldName).toBe('myField');
      expect(column.fieldDisplayName).toBe('My Field');
      expect(column.label).toBe('My Field');
      expect(column.dataType).toBe(DataType.String);
      expect(column.width).toBe(60);
      expect(column.align).toBe('left');
      expect(column.format).toBe('');
      expect(column.readOnly).toBe(false);
      expect(column.hidden).toBe(false);
      expect(column.nonEditable).toBe(false);
      expect(column.locked).toBe(false);
      expect(column.visible).toBe(true);
      expect(column.dataEntryMode).toBe(DataEntryMode.TextInput);
    });

    it('should default align to "right" and format to "V8:Z+" when dataType is Number and align is empty string', () => {
      const column = new SimpleColumnInfo('amount', 'Amount', DataType.Number, 60, '');

      expect(column.align).toBe('right');
      expect(column.format).toBe('V8:Z+');
    });

    it('should default format to "V8:Z+" when dataType is Number and format is not provided', () => {
      const column = new SimpleColumnInfo('qty', 'Qty', DataType.Number, 80, 'left');

      expect(column.format).toBe('V8:Z+');
      expect(column.align).toBe('left');
    });

    it('should use the provided format and override the Number default when format is supplied', () => {
      const column = new SimpleColumnInfo('qty', 'Qty', DataType.Number, 80, 'right', 'n2');

      expect(column.format).toBe('n2');
    });

    it('should use the provided align and override the Number default when align is supplied', () => {
      const column = new SimpleColumnInfo('amount', 'Amount', DataType.Number, 100, 'center');

      expect(column.align).toBe('center');
    });

    it('should set readOnly to true when explicitly passed as true', () => {
      const column = new SimpleColumnInfo('field', 'Field', DataType.String, 60, 'left', undefined, true);

      expect(column.readOnly).toBe(true);
    });

    it('should accept all optional arguments and store them correctly', () => {
      const column = new SimpleColumnInfo('code', 'Code', DataType.String, 120, 'right', '#,##0.00', true);

      expect(column.fieldName).toBe('code');
      expect(column.fieldDisplayName).toBe('Code');
      expect(column.label).toBe('Code');
      expect(column.dataType).toBe(DataType.String);
      expect(column.width).toBe(120);
      expect(column.align).toBe('right');
      expect(column.format).toBe('#,##0.00');
      expect(column.readOnly).toBe(true);
    });

    it('should default align to "left" for non-Number dataType when align is empty string', () => {
      const column = new SimpleColumnInfo('desc', 'Description', DataType.String, 200, '');

      expect(column.align).toBe('left');
    });
  });
});
