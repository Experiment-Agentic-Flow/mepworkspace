import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { CommandState, ViewColumnInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetColumnCommandExecuter } from './spreadsheetcolumn-commandexecuter';

describe('SpreadsheetColumnCommandExecuter', () => {
  let subject: SpreadsheetColumnCommandExecuter;
  let viewState: ViewState;
  let selectedColumnIndexes: number[];
  let commandState: CommandState;

  beforeEach(() => {
    selectedColumnIndexes = [0];
    commandState = new CommandState(true, true, true);

    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);
    jest.spyOn(viewState, 'getSelectedColumnIndexes').mockReturnValue(selectedColumnIndexes);
    subject = new SpreadsheetColumnCommandExecuter(viewState, undefined);
  });

  describe('component creation', () => {
    it('should create the command executer', () => { // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('executeEditColumnLabel', () => {
    it('should return true when editing the column label', () => { // COVERAGE_ONLY
      expect(subject.queryEditColumnLabel(undefined)).toBeTruthy();
      expect(subject.executeEditColumnLabel()).toBeTruthy();
    });
  });

  describe('executeEditColumnFormat', () => {
    it('should return true when editing the column format', () => { // COVERAGE_ONLY
      expect(subject.queryEditColumnFormat(undefined)).toBeTruthy();
      expect(subject.executeEditColumnFormat()).toBeTruthy();
    });
  });

  describe('executeInsertColumnLeft', () => {
    it('should return true when inserting a column to the left', () => { // COVERAGE_ONLY
      expect(subject.queryInsertColumnLeft(undefined)).toBeTruthy();
      expect(subject.executeInsertColumnLeft()).toBeTruthy();
    });
  });

  describe('executeInsertColumnRight', () => {
    it('should return true when inserting a column to the right', () => { // COVERAGE_ONLY
      expect(subject.queryInsertColumnRight(undefined)).toBeTruthy();
      expect(subject.executeInsertColumnRight()).toBeTruthy();
    });
  });

  describe('executeHideColumn', () => {
    it('should hide the selected column when allowed', () => {
      expect(subject.queryHideColumn(commandState)).toBeTruthy();
      expect(commandState.isDisabled).toBeFalsy();
      expect(subject.executeHideColumn()).toBeTruthy();
    });
  });

  describe('executeRemoveColumn', () => {
    it('should return true when removing the selected column', () => { // COVERAGE_ONLY
      expect(subject.queryRemoveColumn(undefined)).toBeTruthy();
      expect(subject.executeRemoveColumn()).toBeTruthy();
    });
  });

  describe('queryUnhideColumnRight', () => {
    it('should reflect hidden columns to the right when querying unhide column right', () => {
      expect(subject.executeUnhideColumnRight()).toBeTruthy();

      expect(subject.queryUnhideColumnRight(commandState)).toBeFalsy();
      expect(commandState.isDisabled).toBeTruthy();

      viewState.columns[1].hidden = true;
      expect(subject.queryUnhideColumnRight(undefined)).toBeTruthy();

      selectedColumnIndexes.clear();
      selectedColumnIndexes.push(1);
      expect(subject.queryUnhideColumnRight(undefined)).toBeFalsy();
    });
  });

  describe('queryUnhideColumnLeft', () => {
    it('should reflect hidden columns to the left when querying unhide column left', () => {
      expect(subject.executeUnhideColumnLeft()).toBeTruthy();
      selectedColumnIndexes.clear();
      selectedColumnIndexes.push(1);
      expect(subject.queryUnhideColumnLeft(commandState)).toBeFalsy();
      expect(commandState.isDisabled).toBeTruthy();

      viewState.columns[0].hidden = true;
      expect(subject.queryUnhideColumnLeft(undefined)).toBeTruthy();

      selectedColumnIndexes.clear();
      selectedColumnIndexes.push(0);
      expect(subject.queryUnhideColumnLeft(undefined)).toBeFalsy();
    });
  });

  describe('executeSetFrozenColumn', () => {
    it('should cover frozen column branches', () => { // COVERAGE_ONLY
      selectedColumnIndexes.clear();
      selectedColumnIndexes.push(1);
      expect(subject.executeEditColumnLabel()).toBeTruthy();
      expect(subject.executeEditColumnFormat()).toBeTruthy();
      expect(subject.executeInsertColumnLeft()).toBeTruthy();
      expect(subject.executeInsertColumnRight()).toBeTruthy();
      expect(subject.executeRemoveColumn()).toBeTruthy();
      expect(subject.executeUnhideColumnLeft()).toBeTruthy();
      expect(subject.executeUnhideColumnRight()).toBeTruthy();
      subject.executeSetFrozenColumn();
      expect(subject.executeClearFrozenColumn()).toBeDefined();
    });
  });
});
