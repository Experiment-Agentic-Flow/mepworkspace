import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { ItemLookupTableRow } from "./item-lookup-table-row";
import { ItemLookupTableItemCell } from "./item-lookup-table-item-cell";

describe(ItemLookupTableItemCell.name, () => {
  let subject: ItemLookupTableItemCell;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new ItemLookupTableItemCell('itemid1', 'code', 'desc');
  });

  describe('create', () => {
    it('should execute constructor', () => {
      expect(subject.itemId).toBeDefined();
      expect(subject.code).toBeDefined();
      expect(subject.description).toBeDefined();
    });
  });

  describe('isItemCellFieldName', () => {
    it('should isItemCellFieldName', () => {
      expect(ItemLookupTableRow.isItemCellFieldName('123')).toBe(false);
      expect(ItemLookupTableRow.isItemCellFieldName(FieldPath.nameof<ItemLookupTableRow>('itemCell'))).toBe(true);
    });
  });

  describe('title', () => {
    it('should display title', () => {
      expect(subject.title).toBe(subject.code + ItemLookupTableItemCell.separator + subject.description);

      subject.code = '';
      expect(subject.title).toBe(subject.description);

      subject.code = 'code';
      subject.description = '';
      expect(subject.title).toBe(subject.code);

      subject.code = '';
      expect(subject.title).toBe('');
    });
  });
});
