import { ItemLookupTableVariableCell } from './item-lookup-table-variable-cell';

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

  describe('getTitle', () => {
    it('should display title', () => {
      subject.setChoiceCode(0);
      expect(subject.getTitle()).toBe('0');

      subject.setChoiceCode(123);
      expect(subject.getTitle()).toBe('123');

      subject.choiceName = 'cn';
      expect(subject.getTitle()).toBe('123 - cn');
    });

    it('should display only the choice name when there is no choice code text', () => {
      const cell = new ItemLookupTableVariableCell();
      // A cell whose formatted code text is blank should fall back to the choice name only.
      (cell as any).choiceCodeText = '';
      cell.choiceName = 'only-name';
      expect(cell.getTitle()).toBe('only-name');
    });
  });
});
