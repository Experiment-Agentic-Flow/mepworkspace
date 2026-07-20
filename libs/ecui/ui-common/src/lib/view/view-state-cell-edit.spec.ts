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
    jest.resetAllMocks();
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
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(viewState.viewStateCellEdit).toBeTruthy();
    });
  });

  describe('gridEditTextToFieldValue', () => {
    it('should return undefined when column is undefined', () => {
      const result = viewState.viewStateCellEdit.gridEditTextToFieldValue(undefined, 'hello');
      expect(result).toBeUndefined();
    });

    it('should return string value when column is String type and value is provided', () => {
      const result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnName, 'hello');
      expect(result).toBe('hello');
    });

    it('should return empty string when column is String type and value is undefined', () => {
      const result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnName, undefined);
      expect(result).toBe('');
    });

    it('should parse numeric string to number when column is Number type', () => {
      const result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnQuantity, '5');
      expect(result).toBe(5);
    });

    it('should return 0 when column is Number type and value is undefined', () => {
      const result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnQuantity, undefined);
      expect(result).toBe(0);
    });

    it('should return true when column is Boolean type and value is "true"', () => {
      const result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnIsValid, 'true');
      expect(result).toBe(true);
    });

    it('should return false when column is Boolean type and value is undefined', () => {
      const result = viewState.viewStateCellEdit.gridEditTextToFieldValue(columnIsValid, undefined);
      expect(result).toBe(false);
    });
  });

  describe('cellEditEnding', () => {
    it('should cancel edit when viewRec is undefined', () => {
      const result = viewState.viewStateCellEdit.cellEditEnding('', undefined, columnName);
      expect(result).toBe(true);
    });

    it('should cancel edit when column is undefined', () => {
      const viewRec = { id: '', name: 'hello' };
      const result = viewState.viewStateCellEdit.cellEditEnding('', viewRec, undefined);
      expect(result).toBe(true);
    });

    it('should cancel edit when edit text is not parseable for the column data type', () => {
      const viewRec = { id: '', quantity: 0 };
      const result = viewState.viewStateCellEdit.cellEditEnding('not-a-number', viewRec as ViewRec, columnQuantity);
      expect(result).toBe(true);
    });

    it('should allow edit to proceed and not directly mutate viewRec when edit text is valid', () => {
      const viewRec = { id: '', name: 'hello' };
      const result = viewState.viewStateCellEdit.cellEditEnding('goodbye', viewRec as ViewRec, columnName);
      expect(result).toBe(false);
      expect(viewRec.name).toBe('hello');
    });
  });

  describe('cellEditEnded', () => {
    it('should return false when viewRec is undefined', () => {
      const result = viewState.viewStateCellEdit.cellEditEnded('', undefined, columnName);
      expect(result).toBe(false);
    });

    it('should return false when column is undefined', () => {
      const viewRec = { id: '', name: 'hello' };
      const result = viewState.viewStateCellEdit.cellEditEnded('', viewRec, undefined);
      expect(result).toBe(false);
    });

    it('should return false when edit text is not parseable for the column data type', () => {
      const viewRec = { id: '', quantity: 0 };
      const result = viewState.viewStateCellEdit.cellEditEnded('not-a-number', viewRec as ViewRec, columnQuantity);
      expect(result).toBe(false);
    });

    it('should not directly mutate viewRec when applying a valid edit', () => {
      const viewRec = { id: '', name: 'hello' };
      viewState.viewStateCellEdit.cellEditEnded('goodbye', viewRec as ViewRec, columnName);
      expect(viewRec.name).toBe('hello');
    });
  });

  describe('cellBeginningEdit', () => {
    it('should prevent edit when viewRec is undefined', () => {
      const result = viewState.viewStateCellEdit.cellBeginningEdit(undefined, columnName);
      expect(result).toBe(true);
    });

    it('should prevent edit when column is undefined', () => {
      const viewRec = { id: '', name: 'hello' };
      const result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, undefined);
      expect(result).toBe(true);
    });

    it('should allow edit when viewRec and column are valid and editable', () => {
      const viewRec = { id: '', name: 'hello' };
      const result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);
      expect(result).toBe(false);
    });

    it('should prevent edit when column is readOnly', () => {
      const viewRec = { id: '', name: 'hello' };
      columnName.readOnly = true;
      const result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);
      expect(result).toBe(true);
    });

    it('should prevent edit when column is locked', () => {
      const viewRec = { id: '', name: 'hello' };
      columnName.locked = true;
      const result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);
      expect(result).toBe(true);
    });

    it('should prevent edit when column is nonEditable', () => {
      const viewRec = { id: '', name: 'hello' };
      columnName.nonEditable = true;
      const result = viewState.viewStateCellEdit.cellBeginningEdit(viewRec, columnName);
      expect(result).toBe(true);
    });
  });

  describe('getGridEditText', () => {
    it('should return empty string when viewRec is undefined', () => {
      const result = viewState.viewStateCellEdit.getGridEditText(undefined, columnName);
      expect(result).toBe('');
    });

    it('should return empty string when column is undefined', () => {
      const viewRec = { id: '', name: 'hello' };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, undefined);
      expect(result).toBe('');
    });

    it('should return string field value when column is String type', () => {
      const viewRec = { id: '', name: 'hello' };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnName);
      expect(result).toBe('hello');
    });

    it('should return number as string when column is Number type', () => {
      const viewRec = { id: '', quantity: 0 };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnQuantity);
      expect(result).toBe('0');
    });

    it('should return empty string when column is Number type and value is 0 with blankIfDefault', () => {
      const viewRec = { id: '', quantity: 0 };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnQuantity, true);
      expect(result).toBe('');
    });

    it('should return formatted text representing false when column is Boolean type and value is false', () => {
      const viewRec = { id: '', isValid: false };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnIsValid);
      const isFalseText = result.toLowerCase() === 'false' || result.toLowerCase() === 'no';
      expect(isFalseText).toBe(true);
    });

    it('should return empty string when column is Boolean type and value is false with blankIfDefault', () => {
      const viewRec = { id: '', isValid: false };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnIsValid, true);
      expect(result).toBe('');
    });

    it('should return ISO date string when column is Date type and value is a valid date', () => {
      const dateNow = new Date();
      const viewRec = { id: '', createdOn: dateNow };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnCreatedOn);
      const dateParsed = Date.parse(result);
      expect(new Date(dateParsed).toISOString()).toBe(dateNow.toISOString());
    });

    it('should return empty string when column is Date type and date is epoch with blankIfDefault', () => {
      const viewRec = { id: '', createdOn: new Date(0) };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnCreatedOn, true);
      expect(result).toBe('');
    });

    it('should return empty string when column is Date type and date is undefined with blankIfDefault', () => {
      const viewRec = { id: '', createdOn: undefined };
      const result = viewState.viewStateCellEdit.getGridEditText(viewRec as ViewRec, columnCreatedOn, true);
      expect(result).toBe('');
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
