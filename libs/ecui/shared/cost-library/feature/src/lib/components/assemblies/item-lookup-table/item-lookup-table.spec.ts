import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import {
  AssemblyMember,
  AssemblyMemberItem,
  AssemblyMemberItemSpecification,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ItemLookupTable } from './item-lookup-table';
import { ItemLookupTableRow } from './item-lookup-table-row';
import { ItemLookupTableItemCell } from './item-lookup-table-item-cell';
import { ItemLookupTableVariableCell } from './item-lookup-table-variable-cell';

describe(ItemLookupTable.name, () => {
  let subject: ItemLookupTable;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new ItemLookupTable();
  });

  describe('create', () => {
    it('should execute constructor', () => {
      expect(subject.id).toBeDefined();
      expect(subject.name).toBe(ItemLookupTable.name);
      expect(subject.tableRows).toEqual([]);
      expect(subject.variables).toEqual([]);
    });
  });

  describe('getAllChildren', () => {
    it('should getAllChildren', () => {
      expect(subject.getAllChildren()).toBe(subject.tableRows);
    });
  });

  describe('getFieldValue', () => {
    it('should getFieldValue', () => {
      expect(subject.getFieldValue('name')).toBe(ItemLookupTable.name);
    });
  });

  describe('same', () => {
    it('should compare using same when same', () => {
      let table = new ItemLookupTable();

      expect(subject.same(table)).toBe(true);
    });

    it('should compare using same when diff by rows', () => {
      let table = new ItemLookupTable();

      const row = new ItemLookupTableRow();
      subject.tableRows = [row];

      expect(subject.same(table)).toBe(false);
    });

    it('should compare using same when diff by row contents', () => {
      let table = new ItemLookupTable();

      const row = new ItemLookupTableRow();
      row.itemCell = new ItemLookupTableItemCell('123', 'abc', 'xyz');
      subject.tableRows = [row];

      const row2 = new ItemLookupTableRow();
      row2.itemCell = new ItemLookupTableItemCell('123', 'abc', 'xyz2');
      table.tableRows = [row2];

      expect(subject.same(table)).toBe(false);
    });

    it('should compare using same when diff by variables', () => {
      let table = new ItemLookupTable();

      const variable = new Variable('id');
      subject.variables = [variable];

      const variable2 = new Variable('id2');
      table.variables = [variable2];

      expect(subject.same(table)).toBe(false);
    });
  });

  describe('loadFromAssemblyMember', () => {
    const variable1 = new Variable('id1', 'twoChoices', 'ft', [
      { code: 11, name: 'one 1' } as VariableChoice,
      { code: 12, name: 'one 2' } as VariableChoice,
    ]);
    const variable2 = new Variable('id2', 'threeChoices', 'ft', [
      { code: 21, name: 'two 1' } as VariableChoice,
      { code: 22, name: 'two 2' } as VariableChoice,
      { code: 23, name: 'two 3' } as VariableChoice,
    ]);
    const variable3 = new Variable('id3', 'zeroChoices', 'ft');
    const variables = [variable1, variable2, variable3];
    const costLibraryItem = { id: 'itemId1', code: 'abc', description: 'descr' };

    it('should build the table rows based on the two variables in the lookupVariables of the assembly member', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = ['twoChoices', 'threeChoices'];
      const itemLookupTable = new ItemLookupTable();
      itemLookupTable.loadFromAssemblyMember(assemblyMember, variables, [costLibraryItem]);
      expect(itemLookupTable.variables.length).toBe(2);
      expect(itemLookupTable.variables[0]).toBe(variable1);
      expect(itemLookupTable.variables[1]).toBe(variable2);
      expect(itemLookupTable.tableRows.length).toBe(6);
      itemLookupTable.tableRows.forEach((row) => {
        expect(row.variableCells.length).toBe(2);
      });
    });

    xit('should build zero rows when there are zero lookupVariables of the assembly member', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = [];
      const itemLookupTable = new ItemLookupTable();
      itemLookupTable.loadFromAssemblyMember(assemblyMember, variables, [costLibraryItem]);
      expect(itemLookupTable.variables.length).toBe(0);
      expect(itemLookupTable.tableRows.length).toBe(0);
    });

    it('should build the table rows based on the two variables in the lookupVariables of the assembly member', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = [variable1.name, variable2.name];

      const spec1 = new AssemblyMemberItemSpecification(
        variable1.name,
        variable1.choices[0].code,
        variable1.choices[0].name
      );
      const spec2 = new AssemblyMemberItemSpecification(
        variable2.name,
        variable2.choices[0].code,
        variable2.choices[0].name
      );

      const item1 = new AssemblyMemberItem();
      item1.id = 'assymemid1';
      item1.itemId = 'itemId1';
      item1.specifications = [spec1, spec2];
      assemblyMember.items = [item1];

      const itemLookupTable = new ItemLookupTable();
      itemLookupTable.loadFromAssemblyMember(assemblyMember, variables, [costLibraryItem]);
      expect(itemLookupTable.variables.length).toBe(2);
      expect(itemLookupTable.variables[0]).toBe(variable1);
      expect(itemLookupTable.variables[1]).toBe(variable2);
      expect(itemLookupTable.tableRows.length).toBe(6);
      itemLookupTable.tableRows.forEach((row) => {
        expect(row.variableCells.length).toBe(2);
      });

      expect(itemLookupTable.tableRows[0].itemCell.itemId).toEqual('itemId1');
      expect(itemLookupTable.tableRows[0].variableCells[0].variableName).toBe(variable1.name);
      expect(itemLookupTable.tableRows[0].variableCells[0].getChoiceCode()).toBe(variable1.choices[0].code);
      expect(itemLookupTable.tableRows[0].variableCells[0].choiceName).toBe(variable1.choices[0].name);
      expect(itemLookupTable.tableRows[0].variableCells[1].variableName).toBe(variable2.name);
      expect(itemLookupTable.tableRows[0].variableCells[1].getChoiceCode()).toBe(variable2.choices[0].code);
      expect(itemLookupTable.tableRows[0].variableCells[1].choiceName).toBe(variable2.choices[0].name);
    });

    const variableWithChoices = new Variable('id1', 'twoChoices', 'ft', [
      { code: 11, name: 'one 1' } as VariableChoice,
      { code: 12, name: 'one 2' } as VariableChoice,
    ]);
    const variableNoChoices = new Variable('id3', 'zeroChoices', 'ft');

    it('should produce no variables or rows when the member has no lookupVariables', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = undefined as any;

      const table = new ItemLookupTable();
      table.loadFromAssemblyMember(assemblyMember, [variableWithChoices], []);

      expect(table.variables.length).toBe(0);
      expect(table.tableRows.length).toBe(0);
    });

    it('should ignore lookupVariable names that do not match any variable with choices', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = ['twoChoices', 'doesNotExist'];

      const table = new ItemLookupTable();
      table.loadFromAssemblyMember(assemblyMember, [variableWithChoices, variableNoChoices], []);

      expect(table.variables.length).toBe(1);
      expect(table.variables[0]).toBe(variableWithChoices);
      expect(table.tableRows.length).toBe(2);
    });

    it('should set the row itemId but leave code/description empty when no matching cost library item exists', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = ['twoChoices'];

      const spec = new AssemblyMemberItemSpecification('twoChoices', 11, 'one 1');
      const item = new AssemblyMemberItem();
      item.itemId = 'unknownItemId';
      item.specifications = [spec];
      assemblyMember.items = [item];

      const table = new ItemLookupTable();
      // costLibraryItems does NOT contain "unknownItemId"
      table.loadFromAssemblyMember(
        assemblyMember,
        [variableWithChoices],
        [{ id: 'other', code: 'c', description: 'd' }]
      );

      const matchedRow = table.tableRows.find((r) => r.itemCell.itemId === 'unknownItemId');
      expect(matchedRow).toBeDefined();
      expect(matchedRow!.itemCell.code).toBe('');
      expect(matchedRow!.itemCell.description).toBe('');
    });

    it('should not assign an item to any row when the item has no specifications', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = ['twoChoices'];

      const item = new AssemblyMemberItem();
      item.itemId = 'itemNoSpecs';
      item.specifications = [];
      assemblyMember.items = [item];

      const table = new ItemLookupTable();
      table.loadFromAssemblyMember(
        assemblyMember,
        [variableWithChoices],
        [{ id: 'itemNoSpecs', code: 'c', description: 'd' }]
      );

      expect(table.tableRows.every((r) => r.itemCell.itemId !== 'itemNoSpecs')).toBe(true);
    });
  });

  describe('loadIntoAssemblyMember', () => {
    const assemblyMember = new AssemblyMember();
    const itemLookupTableRow1 = new ItemLookupTableRow();
    const itemLookupTableRow2 = new ItemLookupTableRow();
    const variableCell1 = new ItemLookupTableVariableCell();
    const variableCell2 = new ItemLookupTableVariableCell();

    variableCell1.variableName = 'name1';
    variableCell1.setChoiceCode(1);
    variableCell1.choiceName = 'one';

    variableCell2.variableName = 'name2';
    variableCell2.setChoiceCode(2);
    variableCell2.choiceName = 'two';

    itemLookupTableRow1.itemCell.itemId = '123';
    itemLookupTableRow1.variableCells = [variableCell1];
    itemLookupTableRow2.itemCell.itemId = '456';
    itemLookupTableRow2.variableCells = [variableCell2];

    it('should loadIntoAssemblyMember', () => {
      const itemLookupTable = new ItemLookupTable();
      itemLookupTable.tableRows = [itemLookupTableRow1, itemLookupTableRow2];
      itemLookupTable.loadIntoAssemblyMember(assemblyMember);
      expect(assemblyMember.items.length).toBe(2);
      expect(assemblyMember.items[0].itemId).toBe('123');
      expect(assemblyMember.items[0].specifications.length).toBe(1);
      expect(assemblyMember.items[0].specifications[0].variableName).toBe('name1');
      expect(assemblyMember.items[0].specifications[0].choiceCode).toBe(1);
      expect(assemblyMember.items[0].specifications[0].choiceName).toBe('one');

      expect(assemblyMember.items[1].itemId).toBe('456');
      expect(assemblyMember.items[1].specifications.length).toBe(1);
      expect(assemblyMember.items[1].specifications[0].variableName).toBe('name2');
      expect(assemblyMember.items[1].specifications[0].choiceCode).toBe(2);
      expect(assemblyMember.items[1].specifications[0].choiceName).toBe('two');
    });

    it('should skip rows whose itemCell has no itemId', () => {
      const rowWithItem = new ItemLookupTableRow();
      rowWithItem.itemCell.itemId = 'has-id';
      const vc1 = new ItemLookupTableVariableCell();
      vc1.setChoiceCode(1);
      vc1.choiceName = 'one';
      vc1.variableName = 'name1';
      rowWithItem.variableCells = [vc1];
      const rowWithoutItem = new ItemLookupTableRow();
      rowWithoutItem.itemCell.itemId = '';
      const vc2 = new ItemLookupTableVariableCell();
      vc2.setChoiceCode(2);
      vc2.choiceName = 'two';
      vc2.variableName = 'name2';
      rowWithoutItem.variableCells = [vc2];

      const table = new ItemLookupTable();
      table.tableRows = [rowWithItem, rowWithoutItem];

      const assemblyMember = new AssemblyMember();
      table.loadIntoAssemblyMember(assemblyMember);

      expect(assemblyMember.items.length).toBe(1);
      expect(assemblyMember.items[0].itemId).toBe('has-id');
    });

    it('should skip rows whose itemCell has an itemId but no variable cells (orphaned after all variables removed)', () => {
      const orphanRow = new ItemLookupTableRow();
      orphanRow.itemCell.itemId = 'orphan-id';
      orphanRow.variableCells = [];

      const table = new ItemLookupTable();
      table.tableRows = [orphanRow];

      const assemblyMember = new AssemblyMember();
      table.loadIntoAssemblyMember(assemblyMember);

      expect(assemblyMember.items.length).toBe(0);
    });
  });

  describe('same()', () => {
    it('should return false (not throw) when the other table has fewer variables', () => {
      subject.variables = [new Variable('id1', 'A'), new Variable('id2', 'B')];

      const other = new ItemLookupTable();
      other.variables = [new Variable('id1', 'A')];

      expect(() => subject.same(other)).not.toThrow();
      expect(subject.same(other)).toBe(false);
    });

    it('should return true when variables and rows are all equal', () => {
      const makeVar = () => new Variable('id1', 'A', 'ft', [{ code: 1, name: 'one' } as VariableChoice]);
      const makeRow = () => {
        const r = new ItemLookupTableRow();
        r.itemCell = new ItemLookupTableItemCell('123', 'abc', 'xyz');
        const vc = new ItemLookupTableVariableCell();
        vc.setChoiceCode(1);
        vc.choiceName = 'one';
        vc.variableName = 'A';
        r.variableCells = [vc];
        return r;
      };

      subject.variables = [makeVar()];
      subject.tableRows = [makeRow()];

      const other = new ItemLookupTable();
      other.variables = [makeVar()];
      other.tableRows = [makeRow()];

      expect(subject.same(other)).toBe(true);
    });

    it('should return false when a row differs although variables are equal', () => {
      const makeVar = () => new Variable('id1', 'A', 'ft', [{ code: 1, name: 'one' } as VariableChoice]);
      subject.variables = [makeVar()];
      subject.tableRows = [new ItemLookupTableRow()];
      subject.tableRows[0].itemCell = new ItemLookupTableItemCell('1', 'a', 'b');

      const other = new ItemLookupTable();
      other.variables = [makeVar()];
      other.tableRows = [new ItemLookupTableRow()];
      other.tableRows[0].itemCell = new ItemLookupTableItemCell('1', 'a', 'DIFFERENT');

      expect(subject.same(other)).toBe(false);
    });
  });
});
