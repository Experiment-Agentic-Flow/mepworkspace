import { TranslocoService } from '@jsverse/transloco';
import { CommandRouter, KeyboardEventKey, ViewColumnInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { FindCommandNames, SpreadsheetClipboard } from '@hcworkspace/ecui/ui-common';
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
    new ToolbarItem('redo', '', SpreadsheetRowCellCommandNames.Redo),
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
      let all: {
        keyboardkey: string;
        ctrlKey: boolean;
        shiftKey: boolean;
        command: string;
        expectsPreventDefault: boolean;
      }[] = [
        {
          keyboardkey: 'C',
          ctrlKey: true,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.ClipboardCopy,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'V',
          ctrlKey: true,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.ClipboardPaste,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'X',
          ctrlKey: true,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.ClipboardCut,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'D',
          ctrlKey: true,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Filldown,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'Z',
          ctrlKey: true,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Undo,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'Y',
          ctrlKey: true,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Redo,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: 'F',
          ctrlKey: true,
          shiftKey: false,
          command: FindCommandNames.ToggleFind,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: KeyboardEventKey.F3,
          ctrlKey: false,
          shiftKey: false,
          command: FindCommandNames.FindNext,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: KeyboardEventKey.F3,
          ctrlKey: false,
          shiftKey: true,
          command: FindCommandNames.FindPrevious,
          expectsPreventDefault: true,
        },
        {
          keyboardkey: KeyboardEventKey.Delete,
          ctrlKey: false,
          shiftKey: false,
          command: SpreadsheetRowCellCommandNames.Delete,
          expectsPreventDefault: false,
        },
        {
          keyboardkey: KeyboardEventKey.Backspace,
          ctrlKey: false,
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
          ctrlKey: entry.ctrlKey,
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
      jest.spyOn(subject.toolbarHelper, 'items', 'get').mockReturnValue(allToolbarItems);

      let spy = jest.spyOn(subject.commandRouter, 'execute');
      allToolbarItems.forEach((spydataEntry) => {
        subject.onToolbarButton(spydataEntry.id);
        expect(spy).toHaveBeenCalledWith(spydataEntry.cmdName, undefined);
        spy.mockClear();
      });
    });

    it('should not execute any command for an unknown toolbar button id', () => {
      const spy = jest.spyOn(subject.commandRouter, 'execute');
      subject.onToolbarButton('not-a-real-button');
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('gridCommandKeyPressed with an unmapped key', () => {
    it('should not execute any command for a single character key that is not a shortcut', () => {
      const spy = jest.spyOn(subject.commandRouter, 'execute');
      const event = { key: 'A', ctrlKey: true, shiftKey: false, preventDefault: jest.fn() } as unknown as KeyboardEvent;
      subject.gridCommandKeyPressed(event);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should ignore a mapped letter key when no Ctrl/Cmd modifier is held', () => {
      const spy = jest.spyOn(subject.commandRouter, 'execute');
      const preventDefaultSpy = jest.fn();
      const event = {
        key: 'c',
        ctrlKey: false,
        metaKey: false,
        shiftKey: false,
        preventDefault: preventDefaultSpy,
      } as unknown as KeyboardEvent;
      subject.gridCommandKeyPressed(event);
      expect(spy).not.toHaveBeenCalled();
      expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should execute a mapped letter command when the Cmd (metaKey) modifier is held', () => {
      const spy = jest.spyOn(subject.commandRouter, 'execute');
      const preventDefaultSpy = jest.fn();
      const event = {
        key: 'c',
        ctrlKey: false,
        metaKey: true,
        shiftKey: false,
        preventDefault: preventDefaultSpy,
      } as unknown as KeyboardEvent;
      subject.gridCommandKeyPressed(event);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.ClipboardCopy, undefined);
      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should not execute any command for a multi-character key that is not Delete or F3', () => {
      const spy = jest.spyOn(subject.commandRouter, 'execute');
      const event = { key: 'ArrowUp', shiftKey: false, preventDefault: jest.fn() } as unknown as KeyboardEvent;
      subject.gridCommandKeyPressed(event);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('queryCommand', () => {
    it('should not touch the toolbar when reloadFromCommandState is false (default)', () => {
      const updateSpy = jest.spyOn(subject.toolbarHelper, 'updateFromCommandState');
      subject.queryCommand(SpreadsheetRowCellCommandNames.Undo);
      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('should update the toolbar from command state when reloadFromCommandState is true', () => {
      const updateSpy = jest.spyOn(subject.toolbarHelper, 'updateFromCommandState');
      subject.queryCommand(SpreadsheetRowCellCommandNames.Undo, true);
      expect(updateSpy).toHaveBeenCalled();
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

    it('should notify synchronously on spreadSheetSelectionChanged', () => {
      const notify = jest.fn();
      const subjectWithNotify = new ItemLookupTableCommands(
        viewState,
        clipboard,
        undoRedoStack,
        toolbarHelper,
        commandRouter,
        notify
      );

      subjectWithNotify.spreadSheetSelectionChanged();

      expect(notify).toHaveBeenCalledTimes(1);
    });

    it('should notify synchronously on spreadSheetClipboardChanged', () => {
      const notify = jest.fn();
      const subjectWithNotify = new ItemLookupTableCommands(
        viewState,
        clipboard,
        undoRedoStack,
        toolbarHelper,
        commandRouter,
        notify
      );

      subjectWithNotify.spreadSheetClipboardChanged();

      expect(notify).toHaveBeenCalledTimes(1);
    });

    it('should notify synchronously on refreshUndoRedoButtons', () => {
      jest.useRealTimers();
      const notify = jest.fn();
      const subjectWithNotify = new ItemLookupTableCommands(
        viewState,
        clipboard,
        undoRedoStack,
        toolbarHelper,
        commandRouter,
        notify
      );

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
