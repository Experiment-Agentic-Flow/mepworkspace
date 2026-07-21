import { TranslocoService } from '@jsverse/transloco';
import { CommandRouter, KeyboardEventKey, ViewColumnInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { FindCommandNames, SpreadsheetClipboard } from '@hcworkspace/ecui/ui-common';
import { EstimateItemCommandNames, ToolbarItem } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { ToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { EstimateCommands } from './estimate-commands';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';

describe('EstimateCommands', () => {
  let subject: EstimateCommands;
  let translation: TranslocoService;
  let viewState: ViewState;
  let clipboard: SpreadsheetClipboard;
  let toolbarHelper: ToolbarHelper;
  let commandRouter: CommandRouter;
  let undoRedoStack: UndoRedoStack;

  beforeEach(() => {
    translation = { translate: (key) => key } as TranslocoService;
    toolbarHelper = new ToolbarHelper(translation);
    commandRouter = new CommandRouter();
    clipboard = new SpreadsheetClipboard();
    undoRedoStack = new UndoRedoStack();

    viewState = new ViewState();
    viewState.columns[0] = new ViewColumnInfo('', '', DataType.Boolean);
    viewState.columns[0].hidden = true;
    viewState.columns[1] = new ViewColumnInfo('', '', DataType.Boolean);

    subject = new EstimateCommands(viewState, clipboard, undoRedoStack, toolbarHelper, commandRouter);
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(subject).toBeDefined();
    });
  });

  describe('gridCommandKeyPressed', () => {
    it('should execute mapped commands when keyboard shortcuts are pressed', () => {
      let all: { keyboardkey: string; shiftKey: boolean; command: string; expectsPreventDefault: boolean }[] = [
        {
          keyboardkey: 'C',
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.ClipboardCopy,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'V',
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.ClipboardPaste,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'X',
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.ClipboardCut,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'D',
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Filldown,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'Z',
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Undo,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'Y',
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Redo,
          expectsPreventDefault: true,
        },
        { keyboardkey: 'F', shiftKey: false, command: FindCommandNames.ToggleFind, expectsPreventDefault: true },
        {
          keyboardkey: KeyboardEventKey.F3,
          shiftKey: false,
          command: FindCommandNames.FindNext,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: KeyboardEventKey.F3,
          shiftKey: true,
          command: FindCommandNames.FindPrevious,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: KeyboardEventKey.Delete,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Delete,
          expectsPreventDefault: false,
        },
      ];

      let spy = jest.spyOn(subject.commandRouter, 'execute');

      all.forEach((entry) => {
        const preventDefaultSpy = jest.fn();
        let event = {
          key: entry.keyboardkey,
          shiftKey: entry.shiftKey,
          preventDefault: preventDefaultSpy,
        } as unknown as KeyboardEvent;
        subject.gridCommandKeyPressed(event);
        expect(spy).toHaveBeenCalledWith(entry.command, undefined);
        if (entry.expectsPreventDefault) {
          expect(preventDefaultSpy).toHaveBeenCalled();
        } else {
          expect(preventDefaultSpy).not.toHaveBeenCalled();
        }
        spy.mockClear();
      });
    });
  });

  describe('onToolbarButton', () => {
    it('should execute mapped commands when toolbar buttons are clicked', () => {
      let all: { buttonId: string; command: string }[] = [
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
        {
          buttonId: 'updateEstimateItemsFromLinkedMeasurements',
          command: EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements,
        },
        { buttonId: 'expandAllRows', command: SpreadsheetRowCellCommandNames.ExpandAllRows },
        { buttonId: 'collapseAllRows', command: SpreadsheetRowCellCommandNames.CollapseAllRows },
        { buttonId: 'expandRow', command: SpreadsheetRowCellCommandNames.ExpandRow },
        { buttonId: 'collapseRow', command: SpreadsheetRowCellCommandNames.CollapseRow },
      ];

      jest
        .spyOn(subject.toolbarHelper, 'items', 'get')
        .mockReturnValue([
          new ToolbarItem('combineLikeItems', 'icon', SpreadsheetRowCellCommandNames.CombineLikeItems, false, true),
        ]);

      let spy = jest.spyOn(subject.commandRouter, 'execute');
      all.forEach((spydataEntry) => {
        subject.onToolbarButton(spydataEntry.buttonId, undefined);
        expect(spy).toHaveBeenCalledWith(spydataEntry.command, { spinnerController: undefined });
        spy.mockClear();
      });
    });
  });
});
