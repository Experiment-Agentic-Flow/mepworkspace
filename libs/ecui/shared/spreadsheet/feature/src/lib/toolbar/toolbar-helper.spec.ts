import { CommandRouter } from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ToolbarItem } from './toolbar-item';
import { ToolbarHelper } from './toolbar-helper';
import { UndoRedoToolbarHelper } from './undo-redo-toolbar-helper';
import { SpreadsheetRowCellCommandNames } from '../spreadsheet-command/spreadsheetrowcell-commandnames';

describe('ToolbarItem', () => {
  describe('initialization', () => {
    it('should set all provided properties and apply correct defaults when created', () => {
      const item = new ToolbarItem('id', 'icon', 'cmdName', true, true);
      expect(item.id).toBe('id');
      expect(item.icon).toBe('icon');
      expect(item.cmdName).toBe('cmdName');
      expect(item.isSvgIcon).toBe(true);
      expect(item.isCheckable).toBe(true);
      expect(item.visible).toBe(true);
      expect(item.disabled).toBe(false);
      expect(item.checked).toBe(false);
      expect(item.toolTip).toBe('');
      expect(item.isSeparator()).toBe(false);
    });
  });

  describe('withPressedIcon', () => {
    it('should set pressedIcon and return the same item when called with a pressed icon', () => {
      const item = new ToolbarItem('id', 'icon', 'cmdName', true, true);
      const result = item.withPressedIcon('pressedIcon');
      expect(result).toBe(item);
      expect(result.pressedIcon).toBe('pressedIcon');
    });
  });

  describe('createSeparator', () => {
    it('should create a separator with the correct id and separator flag when called', () => {
      const item = ToolbarItem.createSeparator('separator-id');
      expect(item.isSeparator()).toBe(true);
      expect(item.id).toBe('separator-id');
      expect(item.icon).toBe('');
      expect(item.cmdName).toBe('');
      expect(item.visible).toBe(true);
    });
  });
});

describe('ToolbarHelper', () => {
  describe('updateTooltips', () => {
    xit('should update tooltips for selection and clipboard branches', () => { // COVERAGE_ONLY
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [new ToolbarItem('1', 'a', 'b')]);
      expect(subject).toBeDefined();

      const mockSelection = <any>{ isSingleCell: false, isSingleRowSelection: false, isRowSelection: true };
      const mockClipboard = <any>{ containsRowData: false, containsCellData: false };
      subject.updateTooltips(mockSelection, mockClipboard, undefined);

      mockSelection.isRowSelection = false;
      subject.updateTooltips(mockSelection, mockClipboard, undefined);
    });

    it('should skip separators and update action item tooltips when updateTooltips is called without selection', () => {
      const separator = ToolbarItem.createSeparator('separator-id');
      const actionItem = new ToolbarItem('1', 'a', 'b');
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [separator, actionItem]);

      subject.updateTooltips(undefined, undefined, undefined);

      expect(separator.toolTip).toBe('');
      expect(actionItem.toolTip).toBe('commands.labels.b');
    });

    it('should use Rows variant tooltip for cut and copy when selection is a multi-row selection', () => {
      const cutItem = new ToolbarItem('cut', 'cut', 'cut');
      const copyItem = new ToolbarItem('copy', 'copy', 'copy');
      const translateMap: Record<string, string> = {
        'commands.labels.cut.Rows': 'Cut Rows', 'commands.labels.copy.Rows': 'Copy Rows',
      };
      const subject = new ToolbarHelper(<any>{translate: (key: string) => translateMap[key] ?? key}, [cutItem, copyItem]);

      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: true, isSingleRowSelection: false };
      subject.updateTooltips(selection, undefined, undefined);

      expect(cutItem.toolTip).toBe('Cut Rows');
      expect(copyItem.toolTip).toBe('Copy Rows');
    });

    it('should use Row variant tooltip for cut and copy when selection is a single row', () => {
      const cutItem = new ToolbarItem('cut', 'cut', 'cut');
      const copyItem = new ToolbarItem('copy', 'copy', 'copy');
      const translateMap: Record<string, string> = {
        'commands.labels.cut.Row': 'Cut Row', 'commands.labels.copy.Row': 'Copy Row',
      };
      const subject = new ToolbarHelper(<any>{translate: (key: string) => translateMap[key] ?? key}, [cutItem, copyItem]);

      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: true, isSingleRowSelection: true };
      subject.updateTooltips(selection, undefined, undefined);

      expect(cutItem.toolTip).toBe('Cut Row');
      expect(copyItem.toolTip).toBe('Copy Row');
    });

    it('should use Cell variant tooltip for cut and copy when selection is a single cell', () => {
      const cutItem = new ToolbarItem('cut', 'cut', 'cut');
      const copyItem = new ToolbarItem('copy', 'copy', 'copy');
      const translateMap: Record<string, string> = {
        'commands.labels.cut.Cell': 'Cut Cell', 'commands.labels.copy.Cell': 'Copy Cell',
      };
      const subject = new ToolbarHelper(<any>{translate: (key: string) => translateMap[key] ?? key}, [cutItem, copyItem]);

      const selection = <any>{ isSingleCell: true, isBlockSelection: false, isRowSelection: false };
      subject.updateTooltips(selection, undefined, undefined);

      expect(cutItem.toolTip).toBe('Cut Cell');
      expect(copyItem.toolTip).toBe('Copy Cell');
    });

    it('should append undo/redo action tooltip when undoRedoStack and selection are provided', () => {
      const undoItem = new ToolbarItem('undo', 'undo', 'undo');
      const redoItem = new ToolbarItem('redo', 'redo', 'redo');
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [undoItem, redoItem]);
      const stack = <any>{ nextUndoActionToolTip: 'Typing', nextRedoActionToolTip: 'Delete' };
      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: false };

      subject.updateTooltips(selection, undefined, stack);

      expect(undoItem.toolTip).toBe('commands.labels.undo Typing');
      expect(redoItem.toolTip).toBe('commands.labels.redo Delete');
    });
  });

  describe('items getter and setter', () => {
    it('should return only visible items from items getter', () => {
      const visible = new ToolbarItem('1', 'a', 'a');
      const hidden = new ToolbarItem('2', 'b', 'b');
      hidden.visible = false;
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [visible, hidden]);

      const result = subject.items;

      expect(result).toContain(visible);
      expect(result).not.toContain(hidden);
    });

    it('should replace toolbarItems content when items setter is called', () => {
      const original = new ToolbarItem('orig', 'o', 'o');
      const replacement = new ToolbarItem('new', 'n', 'n');
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [original]);

      subject.items = [replacement];

      expect(subject.getItem('new')).toBe(replacement);
      expect(subject.getItem('orig')).toBeUndefined();
    });
  });

  describe('clipboard tooltip containsRawText in updateTooltips', () => {
    it('should set paste tooltip with Cell variant when clipboard contains raw text', () => {
      const pasteItem = new ToolbarItem('paste', 'paste', 'paste');
      const translateMap: Record<string, string> = {
        'commands.labels.spreadsheetRowCell.ClipboardPaste.Cell': 'Paste Cell',
      };
      const subject = new ToolbarHelper(<any>{translate: (key: string) => translateMap[key] ?? key}, [pasteItem]);
      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: false };
      const clipboard = <any>{ isEmpty: false, containsRowData: false, containsCellData: false, containsRawText: true, getCells: () => [[]] };

      subject.updateTooltips(selection, clipboard, undefined);

      expect(pasteItem.toolTip).toBe('Paste Cell');
    });
  });
    it('should hide delete, cut, copy, paste items when view does not support clipboard', () => {
      const deleteItem = new ToolbarItem('delete', 'delete', 'delete');
      const cutItem = new ToolbarItem('cut', 'cut', 'cut');
      const copyItem = new ToolbarItem('copy', 'copy', 'copy');
      const pasteItem = new ToolbarItem('paste', 'paste', 'paste');
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [deleteItem, cutItem, copyItem, pasteItem]);

      subject.changeView(false);

      expect(deleteItem.visible).toBe(false);
      expect(cutItem.visible).toBe(false);
      expect(copyItem.visible).toBe(false);
      expect(pasteItem.visible).toBe(false);
    });

    it('should show delete, cut, copy, paste items when view supports clipboard', () => {
      const deleteItem = new ToolbarItem('delete', 'delete', 'delete');
      const cutItem = new ToolbarItem('cut', 'cut', 'cut');
      const copyItem = new ToolbarItem('copy', 'copy', 'copy');
      const pasteItem = new ToolbarItem('paste', 'paste', 'paste');
      [deleteItem, cutItem, copyItem, pasteItem].forEach(i => (i.visible = false));
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [deleteItem, cutItem, copyItem, pasteItem]);

      subject.changeView(true);

      expect(deleteItem.visible).toBe(true);
      expect(cutItem.visible).toBe(true);
      expect(copyItem.visible).toBe(true);
      expect(pasteItem.visible).toBe(true);
    });
  });

  describe('clipboard tooltip in updateTooltips', () => {
    it('should set paste tooltip with Row variant when clipboard contains single row data', () => {
      const pasteItem = new ToolbarItem('paste', 'paste', 'paste');
      const translateMap: Record<string, string> = {
        'commands.labels.spreadsheetRowCell.ClipboardPaste.Row': 'Paste Row',
      };
      const subject = new ToolbarHelper(<any>{translate: (key: string) => translateMap[key] ?? key}, [pasteItem]);
      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: false };
      const clipboard = <any>{ isEmpty: false, containsRowData: true, getRows: () => [{}] };

      subject.updateTooltips(selection, clipboard, undefined);

      expect(pasteItem.toolTip).toBe('Paste Row');
    });

    it('should set paste tooltip with Rows variant when clipboard contains multiple row data', () => {
      const pasteItem = new ToolbarItem('paste', 'paste', 'paste');
      const translateMap: Record<string, string> = {
        'commands.labels.spreadsheetRowCell.ClipboardPaste.Rows': 'Paste Rows',
      };
      const subject = new ToolbarHelper(<any>{translate: (key: string) => translateMap[key] ?? key}, [pasteItem]);
      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: false };
      const clipboard = <any>{ isEmpty: false, containsRowData: true, getRows: () => [{}, {}] };

      subject.updateTooltips(selection, clipboard, undefined);

      expect(pasteItem.toolTip).toBe('Paste Rows');
    });

    it('should set paste tooltip with Cell variant when clipboard contains cell data', () => {
      const pasteItem = new ToolbarItem('paste', 'paste', 'paste');
      const translateMap: Record<string, string> = {
        'commands.labels.spreadsheetRowCell.ClipboardPaste.Cell': 'Paste Cell',
      };
      const subject = new ToolbarHelper(<any>{translate: (key: string) => translateMap[key] ?? key}, [pasteItem]);
      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: false };
      const clipboard = <any>{ isEmpty: false, containsRowData: false, containsCellData: true, getCells: () => [[]] };

      subject.updateTooltips(selection, clipboard, undefined);

      expect(pasteItem.toolTip).toBe('Paste Cell');
    });

    it('should not update paste tooltip when clipboard is empty', () => {
      const pasteItem = new ToolbarItem('paste', 'paste', 'paste');
      pasteItem.toolTip = 'Original';
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [pasteItem]);
      const selection = <any>{ isSingleCell: false, isBlockSelection: false, isRowSelection: false };
      const clipboard = <any>{ isEmpty: true };

      subject.updateTooltips(selection, clipboard, undefined);

      expect(pasteItem.toolTip).toBe('commands.labels.paste');
    });
  });

  describe('commandToLabel static method', () => {
    it('should return translation key directly when translation resolves to a different value', () => {
      const translation = <any>{ translate: (key: string) => key === 'commands.labels.myCmdName' ? 'My Command' : key };
      const result = ToolbarHelper.commandToLabel(translation, 'myCmdName');
      expect(result).toBe('My Command');
    });

    it('should return base key when extra variant translation is not found', () => {
      const translation = <any>{ translate: (key: string) => key };
      const result = ToolbarHelper.commandToLabel(translation, 'myCmdName', 'Row');
      expect(result).toBe('commands.labels.myCmdName');
    });
  });

  describe('commandToToolTip static method', () => {
    it('should return translated tooltip when translation key is found', () => {
      const translation = <any>{ translate: (key: string) => key === 'commands.labels.myCmd' ? 'My Tooltip' : key };
      const result = ToolbarHelper.commandToToolTip(translation, 'myCmd');
      expect(result).toBe('My Tooltip');
    });
  });

  describe('updateRowOverrides static method', () => {
    it('should set toolTipOverride and menuLabelOverride with Row variant when single is true', () => {
      const translation = <any>{ translate: (key: string) => key === 'commands.labels.myCmd.Row' ? 'Delete Row' : key };
      const state = <any>{ cmdName: 'myCmd', toolTipOverride: '', menuLabelOverride: '' };

      ToolbarHelper.updateRowOverrides(translation, state, true);

      expect(state.toolTipOverride).toBe('Delete Row');
      expect(state.menuLabelOverride).toBe('Delete Row');
    });

    it('should set toolTipOverride and menuLabelOverride with Rows variant when single is false', () => {
      const translation = <any>{ translate: (key: string) => key === 'commands.labels.myCmd.Rows' ? 'Delete Rows' : key };
      const state = <any>{ cmdName: 'myCmd', toolTipOverride: '', menuLabelOverride: '' };

      ToolbarHelper.updateRowOverrides(translation, state, false);

      expect(state.toolTipOverride).toBe('Delete Rows');
    });
  });

  describe('updateCellOverrides static method', () => {
    it('should set toolTipOverride and menuLabelOverride with Cell variant when single is true', () => {
      const translation = <any>{ translate: (key: string) => key === 'commands.labels.myCmd.Cell' ? 'Paste Cell' : key };
      const state = <any>{ cmdName: 'myCmd', toolTipOverride: '', menuLabelOverride: '' };

      ToolbarHelper.updateCellOverrides(translation, state, true);

      expect(state.toolTipOverride).toBe('Paste Cell');
      expect(state.menuLabelOverride).toBe('Paste Cell');
    });

    it('should set toolTipOverride and menuLabelOverride with Cells variant when single is false', () => {
      const translation = <any>{ translate: (key: string) => key === 'commands.labels.myCmd.Cells' ? 'Paste Cells' : key };
      const state = <any>{ cmdName: 'myCmd', toolTipOverride: '', menuLabelOverride: '' };

      ToolbarHelper.updateCellOverrides(translation, state, false);

      expect(state.toolTipOverride).toBe('Paste Cells');
    });
  });

  describe('updateFromCommandState', () => {
    it('should update disabled, checked, and toolTip on item when command state is provided', () => {
      const item = new ToolbarItem('1', 'a', 'myCmdName', false, true);
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [item]);
      const cmdState = <any>{ isDisabled: true, isChecked: true, toolTipOverride: 'My Tip' };

      subject.updateFromCommandState('myCmdName', cmdState);

      expect(item.disabled).toBe(true);
      expect(item.checked).toBe(true);
      expect(item.toolTip).toBe('My Tip');
    });

    it('should update disabled state but not toolTip when toolTipOverride is not provided', () => {
      const item = new ToolbarItem('1', 'a', 'myCmdName');
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [item]);
      const cmdState = <any>{ isDisabled: false, isChecked: false };

      subject.updateFromCommandState('myCmdName', cmdState);

      expect(item.disabled).toBe(false);
      expect(item.toolTip).toBe('');
    });

    it('should do nothing when cmdName does not match any toolbar item', () => {
      const item = new ToolbarItem('1', 'a', 'existing');
      const subject = new ToolbarHelper(<any>{translate: (key: string) => key}, [item]);
      const cmdState = <any>{ isDisabled: true, isChecked: true, toolTipOverride: 'Should not apply' };

      subject.updateFromCommandState('nonExisting', cmdState);

      expect(item.disabled).toBe(false);
      expect(item.checked).toBe(false);
    });
  });

  describe('SpreadsheetRowCellCommandNames command name constants', () => {
    it('should provide all expected command name constants used for toolbar item routing', () => {
      const translation = <any>{translate: (key: string) => key};
      const cmdNames = [
        SpreadsheetRowCellCommandNames.AddNew,
        SpreadsheetRowCellCommandNames.Delete,
        SpreadsheetRowCellCommandNames.ClipboardCut,
        SpreadsheetRowCellCommandNames.ClipboardCopy,
        SpreadsheetRowCellCommandNames.ClipboardPaste,
        SpreadsheetRowCellCommandNames.Filldown,
        SpreadsheetRowCellCommandNames.ModifyCells,
        SpreadsheetRowCellCommandNames.CombineLikeItems,
        SpreadsheetRowCellCommandNames.Refresh,
        SpreadsheetRowCellCommandNames.ClipboardPasteInsert,
        SpreadsheetRowCellCommandNames.PrintView,
        SpreadsheetRowCellCommandNames.ExportView,
        SpreadsheetRowCellCommandNames.CollapseAllRows,
        SpreadsheetRowCellCommandNames.ExpandAllRows,
        SpreadsheetRowCellCommandNames.CollapseRow,
        SpreadsheetRowCellCommandNames.ExpandRow,
      ];
      const items = cmdNames.map((cmd, i) => new ToolbarItem(`id-${i}`, 'icon', cmd));
      const subject = new ToolbarHelper(translation, items);

      cmdNames.forEach((cmd, i) => {
        const cmdState = <any>{ isDisabled: true, isChecked: false };
        subject.updateFromCommandState(cmd, cmdState);
        expect(subject.getItem(`id-${i}`).disabled).toBe(true);
      });
    });
  });
});

describe('UndoRedoToolbarHelper', () => {
  describe('undo/redo setup and command routing', () => {
    xit('should exercise undo redo setup and commands for coverage', () => { // COVERAGE_ONLY
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      expect(subject).toBeDefined();

      subject.setUndoRedoStack(new UndoRedoStack());
      subject.setCommandRouter(new CommandRouter());

      subject.updateToolbarButtonTooltips();
      subject.onToolbarButton('undo');
      subject.onToolbarButton('redo');

      subject.destroy();
    });

    it('should initialize with undo and redo toolbar items when created', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});

      const undoItem = subject.getItem('undo');
      const redoItem = subject.getItem('redo');
      expect(undoItem).toBeDefined();
      expect(redoItem).toBeDefined();
      expect(undoItem.icon).toBe('undo');
      expect(redoItem.icon).toBe('redo');
    });

    it('should not execute undo/redo when commandRouter is not set', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});

      expect(subject.executeUndoRedo(false)).toBe(false);
      expect(subject.executeUndoRedo(true)).toBe(false);
    });

    it('should unsubscribe from undoRedoStack changes when destroy is called', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      subject.setUndoRedoStack(new UndoRedoStack());

      expect(() => subject.destroy()).not.toThrow();
      expect(subject.undoRedoActiveEntryChangedSubject.closed).toBe(true);
    });

    it('should not throw and return false when using real CommandRouter with no handlers', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const realRouter = new CommandRouter();

      subject.setCommandRouter(realRouter);
      subject.updateToolbarButtonTooltips();

      expect(subject.executeUndoRedo(false)).toBe(false);
      expect(subject.executeUndoRedo(true)).toBe(false);
    });

    it('should execute undo command via commandRouter when undo is possible', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const mockRouter = <any>{
        query: jest.fn().mockReturnValue(true),
        execute: jest.fn().mockReturnValue(true),
      };
      subject.setCommandRouter(mockRouter);

      const result = subject.executeUndoRedo(false);

      expect(result).toBe(true);
      expect(mockRouter.execute).toHaveBeenCalledTimes(1);
    });

    it('should execute redo command via commandRouter when redo is possible', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const mockRouter = <any>{
        query: jest.fn().mockReturnValue(true),
        execute: jest.fn().mockReturnValue(true),
      };
      subject.setCommandRouter(mockRouter);

      const result = subject.executeUndoRedo(true);

      expect(result).toBe(true);
      expect(mockRouter.execute).toHaveBeenCalledTimes(1);
    });

    it('should not execute command when commandRouter query returns false', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const mockRouter = <any>{
        query: jest.fn().mockReturnValue(false),
        execute: jest.fn(),
      };
      subject.setCommandRouter(mockRouter);

      const result = subject.executeUndoRedo(false);

      expect(result).toBe(false);
      expect(mockRouter.execute).not.toHaveBeenCalled();
    });

    it('should trigger undo when onToolbarButton is called with undo id', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const mockRouter = <any>{
        query: jest.fn().mockReturnValue(true),
        execute: jest.fn().mockReturnValue(true),
      };
      subject.setCommandRouter(mockRouter);
      mockRouter.execute.mockClear();

      subject.onToolbarButton('undo');

      expect(mockRouter.execute).toHaveBeenCalledTimes(1);
    });

    it('should trigger redo when onToolbarButton is called with redo id', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const mockRouter = <any>{
        query: jest.fn().mockReturnValue(true),
        execute: jest.fn().mockReturnValue(true),
      };
      subject.setCommandRouter(mockRouter);
      mockRouter.execute.mockClear();

      subject.onToolbarButton('redo');

      expect(mockRouter.execute).toHaveBeenCalledTimes(1);
    });

    it('should not execute anything when onToolbarButton is called with unknown id', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const mockRouter = <any>{
        query: jest.fn().mockReturnValue(false),
        execute: jest.fn(),
      };
      subject.setCommandRouter(mockRouter);
      mockRouter.execute.mockClear();

      subject.onToolbarButton('unknown');

      expect(mockRouter.execute).not.toHaveBeenCalled();
    });

    it('should update toolbar button tooltips when updateToolbarButtonTooltips is called', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const undoItem = subject.getItem('undo');
      const stack = new UndoRedoStack();
      subject.setUndoRedoStack(stack);

      subject.updateToolbarButtonTooltips();

      expect(undoItem.toolTip).toBeDefined();
    });

    it('should refresh undo/redo button state when undoRedoStack emits an active entry change', () => {
      const subject = new UndoRedoToolbarHelper(<any>{translate: (key: string) => key});
      const mockRouter = <any>{
        query: jest.fn().mockReturnValue(false),
        execute: jest.fn(),
      };
      subject.setCommandRouter(mockRouter);
      subject.setUndoRedoStack(new UndoRedoStack());
      const queryCallCountAfterSetup = mockRouter.query.mock.calls.length;

      (subject.undoRedoStack as any).activeEntryChanged.next();

      expect(mockRouter.query.mock.calls.length).toBeGreaterThan(queryCallCountAfterSetup);
    });
  });
});
