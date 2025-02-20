import { NewRowConfig } from './new-row.config';
import { NewRowModel } from './new-row.model';

describe('NewRowModel', () => {
  it('New Row Config and Model- create and initialize', () => {
    const newRow = new NewRowConfig();
    const newRowModel = new NewRowModel({ id: '1', inserted: false });
    // tslint:disable-next-line: no-unused-expression
    newRowModel.rowIndex;
    expect(newRowModel).toBeDefined();

    newRowModel.initalizeNewRow(true);
    newRowModel.columnInfo = { 0: undefined };
    newRowModel.reset();

    newRowModel.columnInfo = {
      0: { isRequired: true, hasPassedRequiredValidation: true },
      1: { isRequired: true, hasPassedRequiredValidation: false },
      2: { isRequired: false, hasPassedRequiredValidation: false }
    };
    newRowModel.reset();
    expect(newRowModel.areAllRequiredFieldsValid).toBeFalsy();

    newRowModel.columnInfo = {
      0: { isRequired: true, hasPassedRequiredValidation: true }
    };
    expect(newRowModel.areAllRequiredFieldsValid).toBeTruthy();
  });
});
