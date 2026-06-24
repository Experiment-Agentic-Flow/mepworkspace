import { ItemLookupTableVariableCell } from "./item-lookup-table-variable-cell";

describe(ItemLookupTableVariableCell.name, () => {
  let subject: ItemLookupTableVariableCell;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new ItemLookupTableVariableCell();
  });

  describe('create', () => {
    it('should execute constructor', () => {
      expect(subject.variableName).toBeUndefined();
      expect(subject.choiceName).toBeUndefined();
    });
  });

  describe('isTitleFieldName', () => {
    it('should isTitleFieldName', () => {
      expect(ItemLookupTableVariableCell.isTitleFieldName('123')).toBe(false);
      expect(ItemLookupTableVariableCell.isTitleFieldName('title')).toBe(true);
    });
  });

  describe('title', () => {
    it('should display title', () => {
      subject.choiceCode = 0;
      expect(subject.title).toBe('0');

      subject.choiceCode = 123;
      expect(subject.title).toBe('123');

      subject.choiceName = 'cn';
      expect(subject.title).toBe('123' + ItemLookupTableVariableCell.separator + 'cn');
    });

    it('should display only the choice name when there is no choice code text', () => {
      const cell = new ItemLookupTableVariableCell();
      // A cell whose formatted code text is blank should fall back to the choice name only.
      (cell as any).choiceCodeText = '';
      cell.choiceName = 'only-name';
      expect(cell.title).toBe('only-name');
    });
  });
});
