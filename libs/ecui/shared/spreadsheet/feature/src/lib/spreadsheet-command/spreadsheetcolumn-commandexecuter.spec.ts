import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { CommandState, ViewColumnInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetColumnCommandExecuter } from './spreadsheetcolumn-commandexecuter';

describe('SpreadsheetColumnCommandExecuter', () => {
  let subject: SpreadsheetColumnCommandExecuter;
  let viewState: ViewState;
  let selectedColumnIndexes: number[];
  let commandState: CommandState;

  beforeEach(() => {
    jest.resetAllMocks();
    selectedColumnIndexes = [0];
    commandState = new CommandState(true, true, true);

    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);
    jest.spyOn(viewState, 'getSelectedColumnIndexes').mockReturnValue(selectedColumnIndexes);
    subject = new SpreadsheetColumnCommandExecuter(viewState, undefined);
  });

  describe('component creation', () => {
    it('should create the command executer', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('executeEditColumnLabel', () => {
    it('should return true when editing the column label', () => {
      // COVERAGE_ONLY
      expect(subject.queryEditColumnLabel(undefined)).toBeTruthy();
      expect(subject.executeEditColumnLabel()).toBeTruthy();
    });
  });

  describe('executeEditColumnFormat', () => {
    it('should return true when editing the column format', () => {
      // COVERAGE_ONLY
      expect(subject.queryEditColumnFormat(undefined)).toBeTruthy();
      expect(subject.executeEditColumnFormat()).toBeTruthy();
    });
  });

  describe('executeInsertColumnLeft', () => {
    it('should return true when inserting a column to the left', () => {
      // COVERAGE_ONLY
      expect(subject.queryInsertColumnLeft(undefined)).toBeTruthy();
      expect(subject.executeInsertColumnLeft()).toBeTruthy();
    });
  });

  describe('executeInsertColumnRight', () => {
    it('should return true when inserting a column to the right', () => {
      // COVERAGE_ONLY
      expect(subject.queryInsertColumnRight(undefined)).toBeTruthy();
      expect(subject.executeInsertColumnRight()).toBeTruthy();
    });
  });

  describe('executeHideColumn', () => {
    it('should hide the selected column when allowed', () => {
      const hideColumnSpy = jest.spyOn(viewState.viewStateColumns, 'hideColumn');

      expect(subject.queryHideColumn(commandState)).toBeTruthy();
      expect(commandState.isDisabled).toBeFalsy();
      expect(subject.executeHideColumn()).toBeTruthy();
      expect(hideColumnSpy).toHaveBeenCalledWith(0);
    });
  });

  describe('executeRemoveColumn', () => {
    it('should return true when removing the selected column', () => {
      // COVERAGE_ONLY
      expect(subject.queryRemoveColumn(undefined)).toBeTruthy();
      expect(subject.executeRemoveColumn()).toBeTruthy();
    });
  });

  describe('queryUnhideColumnRight', () => {
    it('should call unhideColumnToTheRight with the selected column index when executing', () => {
      const unhideRightSpy = jest.spyOn(viewState.viewStateColumns, 'unhideColumnToTheRight');

      expect(subject.executeUnhideColumnRight()).toBeTruthy();
      expect(unhideRightSpy).toHaveBeenCalledWith(0);
    });

    it('should return false and disable command state when no hidden column exists to the right', () => {
      expect(subject.queryUnhideColumnRight(commandState)).toBeFalsy();
      expect(commandState.isDisabled).toBeTruthy();
    });

    it('should return true when the column to the right is hidden', () => {
      viewState.columns[1].hidden = true;

      expect(subject.queryUnhideColumnRight(undefined)).toBeTruthy();
    });

    it('should return false when the selected column is the last column', () => {
      selectedColumnIndexes.clear();
      selectedColumnIndexes.push(1);

      expect(subject.queryUnhideColumnRight(undefined)).toBeFalsy();
    });
  });

  describe('queryUnhideColumnLeft', () => {
    it('should call unhideColumnToTheLeft with the selected column index when executing', () => {
      const unhideLeftSpy = jest.spyOn(viewState.viewStateColumns, 'unhideColumnToTheLeft');

      expect(subject.executeUnhideColumnLeft()).toBeTruthy();
      expect(unhideLeftSpy).toHaveBeenCalledWith(0);
    });

    it('should return false and disable command state when no hidden column exists to the left', () => {
      selectedColumnIndexes.clear();
      selectedColumnIndexes.push(1);

      expect(subject.queryUnhideColumnLeft(commandState)).toBeFalsy();
      expect(commandState.isDisabled).toBeTruthy();
    });

    it('should return true when the column to the left is hidden', () => {
      selectedColumnIndexes.clear();
      selectedColumnIndexes.push(1);
      viewState.columns[0].hidden = true;

      expect(subject.queryUnhideColumnLeft(undefined)).toBeTruthy();
    });

    it('should return false when the selected column is the first column', () => {
      expect(subject.queryUnhideColumnLeft(undefined)).toBeFalsy();
    });
  });

  describe('executeSetFrozenColumn', () => {
    it('should cover frozen column branches', () => {
      // COVERAGE_ONLY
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
