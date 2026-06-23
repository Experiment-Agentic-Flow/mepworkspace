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
import { ToolbarHelper, ToolbarItem } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { ItemLookupTableCommands } from './item-lookup-table-commands';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';

describe('ItemLookupTableCommands', () => {
  let subject: ItemLookupTableCommands;
  let translation: TranslocoService;
  let viewState: ViewState;
  let clipboard: SpreadsheetClipboard;
  let toolbarHelper: ToolbarHelper;
  let commandRouter: CommandRouter;
  let undoRedoStack: UndoRedoStack;
  let allToolbarItems: ToolbarItem[] = [
    new ToolbarItem('cut', '', SpreadsheetRowCellCommandNames.ClipboardCut),
    new ToolbarItem('copy', '', SpreadsheetRowCellCommandNames.ClipboardCopy),
    new ToolbarItem('paste', '', SpreadsheetRowCellCommandNames.ClipboardPaste),
    new ToolbarItem('delete', '', SpreadsheetRowCellCommandNames.Delete),
    new ToolbarItem('filldown', '', SpreadsheetRowCellCommandNames.Filldown),
    new ToolbarItem('undo', '', SpreadsheetRowCellCommandNames.Undo),
    new ToolbarItem('redo', '', SpreadsheetRowCellCommandNames.Redo)
  ];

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

    subject = new ItemLookupTableCommands(viewState, clipboard, undoRedoStack, toolbarHelper, commandRouter);
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(subject).toBeDefined();
    });
  });

  describe('gridCommandKeyPressed', () => {
    it('should execute mapped commands when keyboard shortcuts are pressed', () => {
      let all: {keyboardkey: string, shiftKey: boolean, command: string, expectsPreventDefault: boolean}[] = [
        { keyboardkey: 'C', shiftKey: false, command: SpreadsheetRowCellCommandNames.ClipboardCopy, expectsPreventDefault: true },
        { keyboardkey: 'V', shiftKey: false, command: SpreadsheetRowCellCommandNames.ClipboardPaste, expectsPreventDefault: true },
        { keyboardkey: 'X', shiftKey: false, command: SpreadsheetRowCellCommandNames.ClipboardCut, expectsPreventDefault: true },
        { keyboardkey: 'D', shiftKey: false, command: SpreadsheetRowCellCommandNames.Filldown, expectsPreventDefault: true },
        { keyboardkey: 'Z', shiftKey: false, command: SpreadsheetRowCellCommandNames.Undo, expectsPreventDefault: true },
        { keyboardkey: 'Y', shiftKey: false, command: SpreadsheetRowCellCommandNames.Redo, expectsPreventDefault: true },
        { keyboardkey: 'F', shiftKey: false, command: FindCommandNames.ToggleFind, expectsPreventDefault: true },
        { keyboardkey: KeyboardEventKey.F3, shiftKey: false, command: FindCommandNames.FindNext, expectsPreventDefault: true },
        { keyboardkey: KeyboardEventKey.F3, shiftKey: true, command: FindCommandNames.FindPrevious, expectsPreventDefault: true },
        { keyboardkey: KeyboardEventKey.Delete, shiftKey: false, command: SpreadsheetRowCellCommandNames.Delete, expectsPreventDefault: false },
      ];

      let spy = jest.spyOn(subject.commandRouter, 'execute');

      all.forEach((entry) => {
        const preventDefaultSpy = jest.fn();
        let event = { key: entry.keyboardkey, shiftKey: entry.shiftKey, preventDefault: preventDefaultSpy } as unknown as KeyboardEvent;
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
      jest.spyOn(subject.toolbarHelper, 'items', 'get').mockReturnValue(allToolbarItems);

      let spy = jest.spyOn(subject.commandRouter, 'execute');
      allToolbarItems.forEach((spydataEntry) => {
        subject.onToolbarButton(spydataEntry.id);
        expect(spy).toHaveBeenCalledWith(spydataEntry.cmdName, undefined);
        spy.mockClear();
      })
    });
  });

  describe('spreadSheetSelectionChanged', () => {
    it('should do queries on spreadSheetSelectionChanged', () => {

      let spy = jest.spyOn(subject, 'queryCommand');

      jest.useFakeTimers();

      subject.spreadSheetSelectionChanged();

      jest.runAllTimers();

      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.Delete, true);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.ClipboardCut, true);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.ClipboardCopy, true);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.ClipboardPaste, true);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.Filldown, true);
    });
  });

  describe('spreadSheetClipboardChanged', () => {
    it('should do queries on spreadSheetClipboardChanged', () => {

      let spy = jest.spyOn(subject, 'queryCommand');

      jest.useFakeTimers();

      subject.spreadSheetClipboardChanged();

      jest.runAllTimers();

      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.ClipboardCut, true);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.ClipboardCopy, true);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.ClipboardPaste, true);
    });
  });

  describe('notifyToolbarChanged callback (OnPush host support)', () => {
    afterEach(() => jest.useRealTimers());

    it('should notify only after the spreadSheetSelectionChanged timer fires', () => {
      const notify = jest.fn();
      const subjectWithNotify = new ItemLookupTableCommands(
        viewState, clipboard, undoRedoStack, toolbarHelper, commandRouter, notify);

      jest.useFakeTimers();
      subjectWithNotify.spreadSheetSelectionChanged();
      expect(notify).not.toHaveBeenCalled();

      jest.runAllTimers();
      expect(notify).toHaveBeenCalledTimes(1);
    });

    it('should notify only after the spreadSheetClipboardChanged timer fires', () => {
      const notify = jest.fn();
      const subjectWithNotify = new ItemLookupTableCommands(
        viewState, clipboard, undoRedoStack, toolbarHelper, commandRouter, notify);

      jest.useFakeTimers();
      subjectWithNotify.spreadSheetClipboardChanged();
      expect(notify).not.toHaveBeenCalled();

      jest.runAllTimers();
      expect(notify).toHaveBeenCalledTimes(1);
    });

    it('should notify synchronously on refreshUndoRedoButtons', () => {
      jest.useRealTimers();
      const notify = jest.fn();
      const subjectWithNotify = new ItemLookupTableCommands(
        viewState, clipboard, undoRedoStack, toolbarHelper, commandRouter, notify);

      subjectWithNotify.refreshUndoRedoButtons();

      expect(notify).toHaveBeenCalledTimes(1);
    });

    it('should default to a no-op when no callback is supplied', () => {
      jest.useFakeTimers();

      expect(() => {
        subject.spreadSheetSelectionChanged();
        subject.spreadSheetClipboardChanged();
        jest.runAllTimers();
        subject.refreshUndoRedoButtons();
      }).not.toThrow();
    });
  });
});
