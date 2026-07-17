import { CommandState, CommandRouter } from '@hcworkspace/ecui/ui-common';
import { CommandExecuter } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetRowCellCommandExecuter } from './spreadsheetrowcell-command-executer';
import { SpreadsheetRowCellCommandNames } from './spreadsheetrowcell-commandnames';
import { SpreadsheetColumnCommandNames } from './spreadsheetcolumn-commandnames';

export class TestSpreadsheetCommandExecuter extends SpreadsheetRowCellCommandExecuter {
  constructor(commandPrefix: string, commandNames: Object) {
    super(commandPrefix, commandNames);
  }

  // They might not be if ViewState can be refactored
  queryHideColumn(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeHideColumn(arg?: any): boolean {
    return false;
  }
  queryUnhideColumnLeft(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeUnhideColumnLeft(arg?: any): boolean {
    return false;
  }
  queryUnhideColumnRight(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeUnhideColumnRight(arg?: any): boolean {
    return false;
  }
  queryRemoveColumn(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeRemoveColumn(arg?: any): boolean {
    return false;
  }

  queryClipboardCut(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeClipboardCut(arg?: any): boolean {
    return false;
  }
  queryClipboardCopy(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeClipboardCopy(arg?: any): boolean {
    return false;
  }
  queryClipboardPaste(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeClipboardPaste(arg?: any): boolean {
    return false;
  }
  queryDelete(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeDelete(arg?: any): boolean {
    return false;
  }
  queryClipboardPasteInsert(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeClipboardPasteInsert(arg?: any): boolean {
    return false;
  }
  queryFilldown(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeFilldown(arg?: any): boolean {
    return false;
  }
  queryModifyCells(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeModifyCells(arg?: any): boolean {
    return false;
  }
  queryCombineLikeItems(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeCombineLikeItems(arg?: any): boolean {
    return false;
  }
  queryRefresh(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeRefresh(arg?: any): boolean {
    return false;
  }
  queryCollapseAll(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeCollapseAll(arg?: any): boolean {
    return false;
  }
  queryExpandAll(state: CommandState, arg?: any): boolean {
    return false;
  }
  executeExpandAll(arg?: any): boolean {
    return false;
  }

  // queryRepriceEstimateItem(arg?: any): boolean { return false; }
  // executeRepriceEstimateItem(arg?: any): boolean { return false; }
  // queryRepriceCostLibraryItem(arg?: any): boolean {return false; }
  // executeRepriceCostLibraryItem(arg?: any): boolean {return false; }
}

describe('TestSpreadsheetCommandExecuter', () => {
  let subject: TestSpreadsheetCommandExecuter;

  beforeEach(() => {
    jest.resetAllMocks();
    subject = new TestSpreadsheetCommandExecuter('testItems', undefined);
  });

  describe('component creation', () => {
    it('should create the command executer', () => {
      // COVERAGE_ONLY
      subject = new TestSpreadsheetCommandExecuter('testItems', undefined);
      expect(subject).toBeDefined();
      // Just for coverage
      expect(SpreadsheetRowCellCommandNames.Refresh).toBeDefined();
      expect(SpreadsheetColumnCommandNames.UnhideColumnRight).toBeDefined();
    });
  });

  describe('constructor', () => {
    it('should set commandPrefix correctly when constructed', () => {
      const executer = new TestSpreadsheetCommandExecuter('myPrefix', undefined);
      expect(executer.commandPrefix).toBe('myPrefix');
    });

    it('should create an empty commandNameMap when commandNames is undefined', () => {
      const executer = new TestSpreadsheetCommandExecuter('testItems', undefined);
      expect(executer.commandNameMap).toBeDefined();
      expect(executer.commandNameMap.length).toBe(0);
    });

    it('should initialize commandRouter as falsy when constructed', () => {
      const executer = new TestSpreadsheetCommandExecuter('testItems', undefined);
      expect(executer.commandRouter).toBeFalsy();
    });
  });

  describe('commandStateChanged', () => {
    it('should call notifyListeners with the commandPrefix when commandRouter is set', () => {
      const mockRouter = { notifyListeners: jest.fn() } as unknown as CommandRouter;
      subject.commandRouter = mockRouter;

      subject.commandStateChanged();

      expect(mockRouter.notifyListeners).toHaveBeenCalledWith('testItems');
      expect(mockRouter.notifyListeners).toHaveBeenCalledTimes(1);
    });

    it('should not throw when commandRouter is null', () => {
      subject.commandRouter = null;

      expect(() => subject.commandStateChanged()).not.toThrow();
    });
  });

  describe('execute methods', () => {
    it('should return false from all execute methods', () => {
      expect(subject.executeHideColumn()).toBe(false);
      expect(subject.executeUnhideColumnLeft()).toBe(false);
      expect(subject.executeUnhideColumnRight()).toBe(false);
      expect(subject.executeRemoveColumn()).toBe(false);
      expect(subject.executeClipboardCut()).toBe(false);
      expect(subject.executeClipboardCopy()).toBe(false);
      expect(subject.executeClipboardPaste()).toBe(false);
      expect(subject.executeDelete()).toBe(false);
      expect(subject.executeClipboardPasteInsert()).toBe(false);
      expect(subject.executeFilldown()).toBe(false);
      expect(subject.executeModifyCells()).toBe(false);
      expect(subject.executeCombineLikeItems()).toBe(false);
      expect(subject.executeRefresh()).toBe(false);
      expect(subject.executeCollapseAll()).toBe(false);
      expect(subject.executeExpandAll()).toBe(false);
    });
  });

  describe('query methods', () => {
    it('should return false from all query methods when given a CommandState', () => {
      const state = new CommandState(false, false, false);

      expect(subject.queryHideColumn(state)).toBe(false);
      expect(subject.queryUnhideColumnLeft(state)).toBe(false);
      expect(subject.queryUnhideColumnRight(state)).toBe(false);
      expect(subject.queryRemoveColumn(state)).toBe(false);
      expect(subject.queryClipboardCut(state)).toBe(false);
      expect(subject.queryClipboardCopy(state)).toBe(false);
      expect(subject.queryClipboardPaste(state)).toBe(false);
      expect(subject.queryDelete(state)).toBe(false);
      expect(subject.queryClipboardPasteInsert(state)).toBe(false);
      expect(subject.queryFilldown(state)).toBe(false);
      expect(subject.queryModifyCells(state)).toBe(false);
      expect(subject.queryCombineLikeItems(state)).toBe(false);
      expect(subject.queryRefresh(state)).toBe(false);
      expect(subject.queryCollapseAll(state)).toBe(false);
      expect(subject.queryExpandAll(state)).toBe(false);
    });

    it('should not mutate the CommandState when all query methods return false', () => {
      const state = new CommandState(false, false, false);

      subject.queryHideColumn(state);
      subject.queryClipboardCut(state);
      subject.queryRefresh(state);

      expect(state.isDisabled).toBe(false);
      expect(state.isChecked).toBe(false);
      expect(state.isHidden).toBe(false);
    });
  });
});
