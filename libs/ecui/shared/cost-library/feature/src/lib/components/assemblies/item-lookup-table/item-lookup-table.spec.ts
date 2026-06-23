import { Variable, VariableChoice } from "@hcworkspace/ecui/shared/formulas/model";
import { AssemblyMember, AssemblyMemberItem, AssemblyMemberItemSpecification } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { ItemLookupTable } from "./item-lookup-table";
import { ItemLookupTableRow } from "./item-lookup-table-row";
import { ItemLookupTableItemCell } from "./item-lookup-table-item-cell";
import { ItemLookupTableVariableCell } from "./item-lookup-table-variable-cell";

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
      subject.variables = [variable]

      const variable2 = new Variable('id2');
      table.variables = [variable2]

      expect(subject.same(table)).toBe(false);
    });
  });

  describe('loadFromAssemblyMember', () => {
    const variable1 = new Variable("id1", "twoChoices", "ft", [new VariableChoice(), new VariableChoice()]);
    const variable2 = new Variable("id2", "threeChoices", "ft", [new VariableChoice(), new VariableChoice(), new VariableChoice()]);
    const variable3 = new Variable("id3", "zeroChoices", "ft");
    const variables = [variable1, variable2, variable3];
    const costLibraryItem = { id: "itemId1", code: "abc", description: "descr"};
    variable1.choices[0].code = 11;
    variable1.choices[0].name = "one 1";
    variable1.choices[1].code = 12;
    variable1.choices[1].name = "one 2";

    variable2.choices[0].code = 21;
    variable2.choices[0].name = "two 1";
    variable2.choices[1].code = 22;
    variable2.choices[1].name = "two 2";
    variable2.choices[2].code = 23;
    variable2.choices[2].name = "two 3";

    it('should build the table rows based on the two variables in the lookupVariables of the assembly member', () => {
      const assemblyMember = new AssemblyMember();
      assemblyMember.lookupVariables = ["twoChoices", "threeChoices"];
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

      const spec1 = new AssemblyMemberItemSpecification(variable1.name, variable1.choices[0].code, variable1.choices[0].name)
      const spec2 = new AssemblyMemberItemSpecification(variable2.name, variable2.choices[0].code, variable2.choices[0].name)

      const item1 = new AssemblyMemberItem();
      item1.id = "assymemid1";
      item1.itemId = "itemId1";
      item1.specifications = [ spec1, spec2];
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

      expect(itemLookupTable.tableRows[0].itemCell.itemId).toEqual("itemId1");
      expect(itemLookupTable.tableRows[0].variableCells[0].variableName).toBe(variable1.name);
      expect(itemLookupTable.tableRows[0].variableCells[0].choiceCode).toBe(variable1.choices[0].code);
      expect(itemLookupTable.tableRows[0].variableCells[0].choiceName).toBe(variable1.choices[0].name);
      expect(itemLookupTable.tableRows[0].variableCells[1].variableName).toBe(variable2.name);
      expect(itemLookupTable.tableRows[0].variableCells[1].choiceCode).toBe(variable2.choices[0].code);
      expect(itemLookupTable.tableRows[0].variableCells[1].choiceName).toBe(variable2.choices[0].name); 
    });
  });

  describe('loadIntoAssemblyMember', () => {
    const assemblyMember = new AssemblyMember();
    const itemLookupTableRow1 = new ItemLookupTableRow();
    const itemLookupTableRow2 = new ItemLookupTableRow();
    const variableCell1 = new ItemLookupTableVariableCell();
    const variableCell2 = new ItemLookupTableVariableCell();

    variableCell1.variableName = "name1"
    variableCell1.choiceCode = 1;
    variableCell1.choiceName = "one";

    variableCell2.variableName = "name2"
    variableCell2.choiceCode = 2;
    variableCell2.choiceName = "two";

    itemLookupTableRow1.itemCell.itemId = "123"
    itemLookupTableRow1.variableCells = [variableCell1];
    itemLookupTableRow2.itemCell.itemId = "456"
    itemLookupTableRow2.variableCells = [variableCell2];

    it('should loadIntoAssemblyMember', () => {
      const itemLookupTable = new ItemLookupTable();
      itemLookupTable.tableRows = [itemLookupTableRow1, itemLookupTableRow2];
      itemLookupTable.loadIntoAssemblyMember(assemblyMember);
      expect(assemblyMember.items.length).toBe(2);
      expect(assemblyMember.items[0].itemId).toBe("123");
      expect(assemblyMember.items[0].specifications.length).toBe(1);
      expect(assemblyMember.items[0].specifications[0].variableName).toBe("name1");
      expect(assemblyMember.items[0].specifications[0].choiceCode).toBe(1);
      expect(assemblyMember.items[0].specifications[0].choiceName).toBe("one");

      expect(assemblyMember.items[1].itemId).toBe("456");
      expect(assemblyMember.items[1].specifications.length).toBe(1);
      expect(assemblyMember.items[1].specifications[0].variableName).toBe("name2");
      expect(assemblyMember.items[1].specifications[0].choiceCode).toBe(2);
      expect(assemblyMember.items[1].specifications[0].choiceName).toBe("two");
    });
  });
});
