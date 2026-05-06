import { TranslocoService } from '@jsverse/transloco';
import {
  CommandRouter,
  KeyboardEventKey,
  ViewColumnInfo,
  ViewState
} from '@hcworkspace/ecui/ui-common';
import {
  FindCommandNames,
  SpreadsheetClipboard
} from '@hcworkspace/ecui/ui-common';
import { EstimateItemCommandNames, ToolbarItem } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { ToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { EstimateCommands } from './estimate-commands';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';

describe('EstimateCommands', () => {
  let subject: EstimateCommands;
  let translation = { translate: (key) => {
    return key;
  } } as TranslocoService;
  let viewState: ViewState;
  let clipboard: SpreadsheetClipboard;
  let toolbarHelper: ToolbarHelper = new ToolbarHelper(translation);
  let commandRouter: CommandRouter = new CommandRouter();
  let undoRedoStack: UndoRedoStack;

  beforeEach(() => {
    clipboard = new SpreadsheetClipboard();
    undoRedoStack = new UndoRedoStack();

    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    subject = new EstimateCommands(viewState, clipboard, undoRedoStack, toolbarHelper, commandRouter);
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('gridCommandKeyPressed', () => {
    it('should execute mapped commands when keyboard shortcuts are pressed', () => {
      let all: {keyboardkey: string, shiftKey: boolean, command: string}[] = [
        { keyboardkey: 'C', shiftKey: false, command: SpreadsheetRowCellCommandNames.ClipboardCopy },
        { keyboardkey: 'V', shiftKey: false, command: SpreadsheetRowCellCommandNames.ClipboardPaste },
        { keyboardkey: 'X', shiftKey: false, command: SpreadsheetRowCellCommandNames.ClipboardCut },
        { keyboardkey: 'D', shiftKey: false, command: SpreadsheetRowCellCommandNames.Filldown },
        { keyboardkey: 'Z', shiftKey: false, command: SpreadsheetRowCellCommandNames.Undo },
        { keyboardkey: 'Y', shiftKey: false, command: SpreadsheetRowCellCommandNames.Redo },
        { keyboardkey: 'F', shiftKey: false, command: FindCommandNames.ToggleFind },
        { keyboardkey: KeyboardEventKey.F3, shiftKey: false, command: FindCommandNames.FindNext },
        { keyboardkey: KeyboardEventKey.F3, shiftKey: true, command: FindCommandNames.FindPrevious },
        { keyboardkey: KeyboardEventKey.Delete, shiftKey: false, command: SpreadsheetRowCellCommandNames.Delete },
      ];

      let spy = spyOn(subject.commandRouter, 'execute');

      spyOn(subject.commandRouter, 'query').and.returnValue(true);
      all.forEach((spydataEntry) => {
        let event = { key: spydataEntry.keyboardkey, shiftKey: spydataEntry.shiftKey, preventDefault: () => {} } as KeyboardEvent;
        subject.gridCommandKeyPressed(event);
        expect(spy).toHaveBeenCalledWith(spydataEntry.command, undefined);
        spy.calls.reset();
      })

    });
  });

  describe('onToolbarButton', () => {
    it('should execute mapped commands when toolbar buttons are clicked', () => {
      let all: {buttonId: string, command: string}[] = [
        { buttonId: 'refresh', command: SpreadsheetRowCellCommandNames.Refresh },
        { buttonId: 'addNew', command: SpreadsheetRowCellCommandNames.AddNew },
        { buttonId: 'cut', command: SpreadsheetRowCellCommandNames.ClipboardCut },
        { buttonId: 'copy', command: SpreadsheetRowCellCommandNames.ClipboardCopy },
        { buttonId: 'paste', command: SpreadsheetRowCellCommandNames.ClipboardPaste },
        { buttonId: 'delete', command: SpreadsheetRowCellCommandNames.Delete },
        { buttonId: 'filldown', command: SpreadsheetRowCellCommandNames.Filldown },
        { buttonId: 'modifyCells', command: SpreadsheetRowCellCommandNames.ModifyCells },
        { buttonId: 'combineLikeItems', command: SpreadsheetRowCellCommandNames.CombineLikeItems },
        { buttonId: 'undo', command: SpreadsheetRowCellCommandNames.Undo },
        { buttonId: 'redo', command: SpreadsheetRowCellCommandNames.Redo },
        { buttonId: 'reprice', command: EstimateItemCommandNames.RepriceEstimateItem },
        { buttonId: 'updateEstimateItemsFromLinkedMeasurements', command: EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements },
        { buttonId: 'expandAllRows', command: SpreadsheetRowCellCommandNames.ExpandAllRows },
        { buttonId: 'collapseAllRows', command: SpreadsheetRowCellCommandNames.CollapseAllRows },
        { buttonId: 'expandRow', command: SpreadsheetRowCellCommandNames.ExpandRow },
        { buttonId: 'collapseRow', command: SpreadsheetRowCellCommandNames.CollapseRow },
      ];

      spyOnProperty(subject.toolbarHelper, 'items').and.returnValue([new ToolbarItem('combineLikeItems', 'icon', SpreadsheetRowCellCommandNames.CombineLikeItems, false, true)]);

      let spy = spyOn(subject.commandRouter, 'execute');
      all.forEach((spydataEntry) => {
        subject.onToolbarButton(spydataEntry.buttonId, undefined);
        expect(spy).toHaveBeenCalledWith(spydataEntry.command, { spinnerController: undefined });
        spy.calls.reset();
      })
    });
  });
});
