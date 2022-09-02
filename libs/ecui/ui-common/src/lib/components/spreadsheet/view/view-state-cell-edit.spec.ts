import { ViewState } from './view-state';
import { ViewStateCellEdit } from './view-state-cell-edit';
import { FlexGridUpdatableWrapper } from './flexgrid-updatable-wrapper';

import { ViewRec } from './view-rec';
import { ViewInfo, ViewColumnInfo } from './view-info';
import { DataType } from '@hcworkspace/ecui/utils-common';
import { TestBed } from '@angular/core/testing';

describe('ViewStateCellEdit', () => {
  let flexGridUpdatableWrapper: FlexGridUpdatableWrapper;
  let viewState: ViewState;
  let viewInfo: ViewInfo;
  let columnIsValid: ViewColumnInfo;
  let columnName: ViewColumnInfo;
  let columnQuantity: ViewColumnInfo;
  let columnCreatedOn: ViewColumnInfo;

  beforeEach(() => {
    columnName = new ViewColumnInfo('name', 'Name', DataType.String);
    columnQuantity = new ViewColumnInfo('quantity', 'Quantity', DataType.Number);
    columnIsValid = new ViewColumnInfo('isValid', 'Is Valid', DataType.Boolean);
    columnCreatedOn = new ViewColumnInfo('createdOn', 'Created On', DataType.Date);

    viewInfo = new ViewInfo('test', 'test', 'test', undefined, [columnName, columnQuantity, columnIsValid], [], []);
    viewState = new ViewState();
    viewState.viewStateCellEdit = new ViewStateCellEdit(viewState);
    viewState.setViewInfo(viewInfo);
    flexGridUpdatableWrapper = new FlexGridUpdatableWrapper(undefined, viewState);
  });

  it('should be created', () => {
    expect(viewState.viewStateCellEdit).toBeTruthy();
  });

  it('gridEditTextToFieldValue', () => {
    let result = viewState.viewStateCellEdit.gridEditTextToFieldValue(undefined, 'hello');
    expect(result).toBeFalsy();

    result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnName, 'hello');
    expect(result).toBe('hello');

    result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnName, undefined);
    expect(result).toBe('');

    result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnQuantity, '5');
    expect(result).toBe(5);

    result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnQuantity, undefined);
    expect(result).toBe(0);

    result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnIsValid, 'true');
    expect(result).toBe(true);

    result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnIsValid, undefined);
    expect(result).toBe(false);
    /* TODO: whjen we have formatting of dates
        let dateNow = new Date();
        result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnCreatedOn, dateNow.toString());
        console.log("date result:" + result);
        expect(result).toBe(dateNow);

        result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnCreatedOn, undefined);
        console.log("date result:" + result);
        expect(result).toBe(new Date(0));
        */
  });

  it('cellEditEnding', () => {
    const viewRec = { id: '', name: 'hello' };
    let result = viewState.viewStateCellEdit.cellEditEnding('', undefined, columnName);
    expect(result).toBeTruthy();

    result = viewState.viewStateCellEdit.cellEditEnding('', viewRec, undefined);
    expect(result).toBeTruthy();

    result = viewState.viewStateCellEdit.cellEditEnding('goodbye', viewRec as ViewRec, columnName);
    expect(viewRec.name).toBe('hello');
  });

  it('cellEditEnded', () => {
    const viewRec = { id: '', name: 'hello' };
    let result = viewState.viewStateCellEdit.cellEditEnded('', undefined, columnName);
    expect(result).toBeFalsy();

    result = viewState.viewStateCellEdit.cellEditEnded('', viewRec, undefined);
    expect(result).toBeFalsy();

    result = viewState.viewStateCellEdit.cellEditEnded('goodbye', viewRec as ViewRec, columnName);
    expect(viewRec.name).toBe('hello');
  });

  it('cellBeginningEdit', () => {
    const viewRec = { id: '', name: 'hello' };
    let result = viewState.viewStateCellEdit.cellBeginningEdit(undefined, columnName);
    expect(result).toBe(true);

    result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, undefined);
    expect(result).toBe(true);

    result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);
    // false is when the edit can proceed
    expect(result).toBe(false);

    columnName.readOnly = true;
    columnName.locked = false;
    columnName.nonEditable = false;
    result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);

    expect(result).toBe(true);

    columnName.readOnly = false;
    columnName.locked = true;
    columnName.nonEditable = false;
    result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);

    expect(result).toBe(true);

    columnName.readOnly = false;
    columnName.locked = false;
    columnName.nonEditable = true;
    result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);

    expect(result).toBe(true);
  });

  it('getGridEditText', () => {
    const dateNow = new Date();
    const viewRec = { id: '', name: 'hello', quantity: 0, isValid: false, createdOn: dateNow };
    let result = viewState.viewStateCellEdit.getGridEditText(undefined, columnName);
    expect(result).toBe('');

    result = viewState.viewStateCellEdit.getGridEditText(viewRec, undefined);
    expect(result).toBe('');

    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnName);
    expect(result).toBe('hello');

    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnQuantity);
    expect(result).toBe('0');

    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnQuantity, true);
    expect(result).toBe('');

    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnIsValid);
    let isFalse = result.toLowerCase() == 'false' || result.toLowerCase() == 'no';
    expect(isFalse).toBe(true);

    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnIsValid, true);
    expect(result).toBe('');

    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnCreatedOn);
    const dateParsed = Date.parse(result);

    //console.log("Date is:" + result);
    expect(new Date(dateParsed).toISOString()).toBe(new Date(dateNow).toISOString());

    viewRec.createdOn = new Date(0);
    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnCreatedOn, true);
    expect(result).toBe('');

    viewRec.createdOn = undefined;
    result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnCreatedOn, true);
    expect(result).toBe('');
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
