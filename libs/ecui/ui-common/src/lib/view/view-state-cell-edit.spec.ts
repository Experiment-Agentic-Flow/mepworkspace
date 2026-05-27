import { ViewState } from './view-state';
import { ViewStateCellEdit } from './view-state-cell-edit';
import { FlexGridUpdatableWrapper } from './flexgrid-updatable-wrapper';

import { ViewRec } from './view-rec.interface';
import { ViewInfo } from './view-info';
import { ViewColumnInfo } from './view-column-info';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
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

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(viewState.viewStateCellEdit).toBeTruthy();
    });
  });

  describe('gridEditTextToFieldValue', () => {
    it('should convert input text to field values based on data type', () => {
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
    });
  });

  describe('cellEditEnding', () => {
    it('should cancel edit when viewRec or column is missing, and not modify the record on malformed input', () => {
      const viewRec = { id: '', name: 'hello' };
      let result = viewState.viewStateCellEdit.cellEditEnding('', undefined, columnName);
      expect(result).toBeTruthy();

      result = viewState.viewStateCellEdit.cellEditEnding('', viewRec, undefined);
      expect(result).toBeTruthy();

      result = viewState.viewStateCellEdit.cellEditEnding('goodbye', viewRec as ViewRec, columnName);
      expect(viewRec.name).toBe('hello');
    });
  });

  describe('cellEditEnded', () => {
    it('should return false for missing args and not apply undefined edits', () => {
      const viewRec = { id: '', name: 'hello' };
      let result = viewState.viewStateCellEdit.cellEditEnded('', undefined, columnName);
      expect(result).toBeFalsy();

      result = viewState.viewStateCellEdit.cellEditEnded('', viewRec, undefined);
      expect(result).toBeFalsy();

      result = viewState.viewStateCellEdit.cellEditEnded('goodbye', viewRec as ViewRec, columnName);
      expect(viewRec.name).toBe('hello');
    });
  });

  describe('cellBeginningEdit', () => {
    it('should prevent edit when viewRec or column are missing and allow otherwise', () => {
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
  });

  describe('getGridEditText', () => {
    it('should return appropriate edit text for each data type and blankIfDefault behavior', () => {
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
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
