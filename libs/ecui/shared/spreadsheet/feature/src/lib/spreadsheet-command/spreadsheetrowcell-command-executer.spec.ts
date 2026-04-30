import { CommandState } from '@hcworkspace/ecui/ui-common';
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

  describe('component creation', () => {
    it('should create the command executer', () => { // COVERAGE_ONLY
      subject = new TestSpreadsheetCommandExecuter('testItems', undefined);
      expect(subject).toBeDefined();
      // Just for coverage
      expect(SpreadsheetRowCellCommandNames.Refresh).toBeDefined();
      expect(SpreadsheetColumnCommandNames.UnhideColumnRight).toBeDefined();
    });
  });
});
