import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { Variable } from "@hcworkspace/ecui/shared/formulas/model";
import { AssemblyMember, AssemblyMemberItem, AssemblyMemberItemSpecification } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { ItemLookupTableRow } from "./item-lookup-table-row";
import { ItemLookupTableVariableCell } from "./item-lookup-table-variable-cell";

export class ItemLookupTable {
  static typeId = "itemSpecTableTypeId";
  public typeId = ItemLookupTable.typeId;
  public id : string; // satisfy ViewRecParent
  public name : string; // satisfy ViewRecParent

  public itemId: string;
  public tableRows: ItemLookupTableRow[];
  public variables: Variable[];
  
  constructor() {
    this.id = "itemSpecTableId";
    this.name = ItemLookupTable.name;     
    this.tableRows = [];
    this.variables = [];    
  }

  public getAllChildren() {
    return this.tableRows;
  }

  public getFieldValue(fieldName: string): any {
    const value = FieldPath.getValueFromPropertyPath(this, fieldName);
    return value;
  }

  public same(itemSpecTableOther: ItemLookupTable): boolean {
    if (JSON.stringify(itemSpecTableOther.variables) !== JSON.stringify(this.variables)) {
      return false;
    }

    if (itemSpecTableOther.tableRows.length !== this.tableRows.length) {
      return false;
    }

    for (let ix = 0; ix < this.tableRows.length; ++ix) {
      if (!itemSpecTableOther.tableRows[ix].same(this.tableRows[ix])) {
        return false;
      }
    }

    return true;
  }

  public loadIntoAssemblyMember(
    assemblyMember: AssemblyMember
  ) {
    const itemLookupTable = this;

    assemblyMember.items = [];

    // for each row, convert the assigned cost library items to an AssemblyMemberItem to put into the AssemblyMember
    itemLookupTable.tableRows.forEach((row) => {
      const itemId = row.itemCell.itemId;
      if (itemId) {
        let item = new AssemblyMemberItem();
        item.itemId = itemId;
        item.specifications = [];

        row.variableCells.forEach((variableCell) => {
          const spec = new AssemblyMemberItemSpecification();
          spec.choiceCode = variableCell.choiceCode;
          spec.choiceName = variableCell.choiceName;
          spec.variableName = variableCell.variableName;
          item.specifications.push(spec);
        });
        
        assemblyMember.items.push(item);
      }
    });
  }

  public loadFromAssemblyMember(
    assemblyMember: AssemblyMember, 
    variables: Variable[], 
    costLibraryItems: { id: string, code: string, description: string }[]
  ) {
    const itemLookupTable = this;
    const allVariablesWithChoices = variables.filter((variable) => variable.choices?.length > 0);

    // load variables that have been assigned to this assemblyMember as specVars into the itemLookupTable
    itemLookupTable.variables = [];
    if (assemblyMember.lookupVariables) {
      assemblyMember.lookupVariables.forEach((variableName) => {
        const variable = allVariablesWithChoices.find((v) => v.name === variableName);
        if (variable) {
          itemLookupTable.variables.push(variable);      
        }
      });
    }

    // calculate the number of rows we will need given the variables that have been assigned
    let totalNumberOrRows = 0;
    if (itemLookupTable.variables.length) {
      totalNumberOrRows = 1;
      itemLookupTable.variables.forEach((variable) => {
        totalNumberOrRows *= variable.choices.length;
      });
    }

    // generate the rows
    itemLookupTable.tableRows = [];
    for (let ix = 0; ix < totalNumberOrRows; ++ix) {
      const row = new ItemLookupTableRow();
      itemLookupTable.variables.forEach((sv) => {
        const cell = new ItemLookupTableVariableCell();
        row.variableCells.push(cell);
      });
      
      itemLookupTable.tableRows.push(row);
    }

    // copy the variables, and reverse
    const specVariablesReversed = [...itemLookupTable.variables].reverse();

    // fill in the variable cells for each row
    let rowIndex = 0;
    let repeatcount = 1;
    specVariablesReversed.forEach((sv, svIndex) => {
      const cellIndex = specVariablesReversed.length-svIndex-1;
      rowIndex = 0;
      while (rowIndex < totalNumberOrRows) {
        sv.choices.forEach((svc) => {
          for (let ix = 0; ix < repeatcount; ++ix) {
            const row = itemLookupTable.tableRows[rowIndex];
            row.variableCells[cellIndex].variableName = sv.name;
            row.variableCells[cellIndex].choiceName = svc.name;
            row.variableCells[cellIndex].choiceCode = svc.code;
            ++rowIndex;
          }
        });
      }
      repeatcount *= sv.choices.length;
    });

    // go through the assembly member items and look up by specification variable and fill in the items for the row
    assemblyMember.items?.forEach((item) => {
      let rows: ItemLookupTableRow[] = [];
      if (item.specifications?.length) {
        rows = itemLookupTable.tableRows;
        item.specifications.forEach((spec) => {
          const rowsThatMatch: ItemLookupTableRow[] = [];
          rows.forEach((row) => {
            const matchingCell = row.variableCells.find((cell) => {
              return cell.variableName === spec.variableName && cell.choiceCode == spec.choiceCode;
            });

            if (matchingCell) {
              rowsThatMatch.push(row);
            }
          });
          
          // if there is more than one specification variable, we will loop through on the resticted set of rows
          rows = rowsThatMatch;
        });
      }

      rows.forEach((row) => {
        const costLibraryItem = costLibraryItems.find((costLibraryItem) => costLibraryItem.id === item.itemId);
        row.itemCell.itemId = item.itemId;
        if (costLibraryItem) {
          row.itemCell.code = costLibraryItem.code;
          row.itemCell.description = costLibraryItem.description;
        }
      });
    });
  }  
}
