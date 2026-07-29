import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { ItemLookupTableRow } from './item-lookup-table-row';
import { ItemLookupTableItemCell } from './item-lookup-table-item-cell';
import { ItemLookupTableVariableCell } from './item-lookup-table-variable-cell';

describe(ItemLookupTableRow.name, () => {
  let subject: ItemLookupTableRow;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new ItemLookupTableRow();
  });

  describe('create', () => {
    it('should execute constructor', () => {
      expect(subject.id).toBeDefined();
      expect(subject.itemCell).toBeDefined();
      expect(subject.variableCells).toEqual([]);
    });
  });

  describe('isItemCellFieldName', () => {
    it('should isItemCellFieldName', () => {
      expect(ItemLookupTableRow.isItemCellFieldName('123')).toBe(false);
      expect(ItemLookupTableRow.isItemCellFieldName(FieldPath.nameof<ItemLookupTableRow>('itemCell'))).toBe(true);
    });
  });

  describe('getTitle', () => {
    it('should display title', () => {
      expect(subject.getTitle()).toBe('');

      subject.itemCell.code = 'code';
      expect(subject.getTitle()).toBe('code');

      subject.itemCell.description = 'descrip';
      expect(subject.getTitle()).toBe('code - descrip');

      subject.itemCell.code = '';
      expect(subject.getTitle()).toBe('descrip');
    });
  });

  describe('getFieldValue', () => {
    it('should getFieldValue', () => {
      expect(subject.getFieldValue(FieldPath.nameof<ItemLookupTableRow>('id'))).toBe(subject.id);
    });
  });

  describe('getFieldValue', () => {
    it('should getFieldValue', () => {
      subject.id = 'id_abc';
      expect(subject.getFieldValue('id')).toBe('id_abc');
    });
  });

  describe('setFieldValue', () => {
    it('should setFieldValue', () => {
      subject.setFieldValue('id', 'id_abc');
      expect(subject.id).toBe('id_abc');
    });
  });

  describe('copyFieldValue', () => {
    it('should copyFieldValue', () => {
      let row = new ItemLookupTableRow();
      subject.id = 'orig_id';
      row.id = 'copy_id';
      subject.copyFieldValue(row, 'id');
      expect(subject.id).toBe('copy_id');
    });

    it('should not copyFieldValue if source is undefined', () => {
      let row = new ItemLookupTableRow();
      subject.id = 'orig_id';
      row.id = undefined;
      subject.copyFieldValue(row, 'id');
      expect(subject.id).toBe('orig_id');
    });

    it('should copyFieldValue on itemCell should create new cell', () => {
      let row = new ItemLookupTableRow();
      row.itemCell = new ItemLookupTableItemCell('123', 'abc', 'desc');
      subject.copyFieldValue(row, FieldPath.nameof<ItemLookupTableRow>('itemCell'));
      expect(subject.itemCell).not.toBe(row.itemCell);
      expect(subject.itemCell).toEqual(expect.objectContaining(row.itemCell));
    });
  });

  describe('fieldChangeAllowed', () => {
    it('should fieldChangeAllowed', () => {
      expect(subject.fieldChangeAllowed('id', ChangeMethod.Edit)).toBe(false);
      expect(subject.fieldChangeAllowed(FieldPath.nameof<ItemLookupTableRow>('itemCell'), ChangeMethod.Edit)).toBe(
        true
      );
    });
  });

  describe('createTrackableChange', () => {
    it('should fieldChangeAllowed', () => {
      const oldCell = new ItemLookupTableItemCell('123', 'abc', 'xyz');
      const newCell = new ItemLookupTableItemCell('123_2', 'abc_2', 'xyz_2');
      const trackableChange = subject.createTrackableChange(
        FieldPath.nameof<ItemLookupTableRow>('itemCell'),
        oldCell,
        newCell
      );

      expect(trackableChange.changeType).toBe(ChangeType.Update);
      expect(trackableChange.idOfRow).toBe(subject.id);
      expect(trackableChange.idOfRecord).toBe(subject.id);
      expect(trackableChange.typeIdOfRecord).toBe(ItemLookupTableRow.typeId);
    });
  });

  describe('same', () => {
    it('should compare using same when same', () => {
      let row = new ItemLookupTableRow();

      expect(subject.same(row)).toBe(true);
    });

    it('should compare using same when diff by itemCell', () => {
      let row = new ItemLookupTableRow();

      const cell = new ItemLookupTableItemCell('123', 'abc', 'xyz');
      subject.itemCell = cell;

      const cell2 = new ItemLookupTableItemCell('123_2', 'abc2', 'xyz');
      row.itemCell = cell2;

      expect(subject.same(row)).toBe(false);
    });

    it('should compare using same when diff by variableCells', () => {
      let row = new ItemLookupTableRow();

      const cell = new ItemLookupTableVariableCell();
      cell.variableName = 'v1';
      subject.variableCells = [cell];

      const cell2 = new ItemLookupTableVariableCell();
      cell2.variableName = 'v2';
      row.variableCells = [cell2];

      expect(subject.same(row)).toBe(false);
    });
  });
});
