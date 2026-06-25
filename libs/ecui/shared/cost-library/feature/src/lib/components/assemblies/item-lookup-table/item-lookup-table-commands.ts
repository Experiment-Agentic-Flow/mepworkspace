import {
  CommandRouter,
  CommandState,
  KeyboardEventKey,
  ViewSelection,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import {
  FindCommandNames,
  SpreadsheetClipboard
} from '@hcworkspace/ecui/ui-common';
import {
  UndoRedoStack,
} from '@hcworkspace/ecui/utils-common';

import { ToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';

export class ItemLookupTableCommands {
  constructor(
    public readonly viewState: ViewState,
    public readonly clipboard: SpreadsheetClipboard,
    public readonly undoRedoStack: UndoRedoStack,
    public readonly toolbarHelper: ToolbarHelper,
    public readonly commandRouter: CommandRouter,
    // Lets an OnPush host re-check after toolbar state is mutated from the
    // deferred (setTimeout) callbacks below. Defaults to a no-op for callers
    // that drive change detection themselves.
    private readonly notifyToolbarChanged: () => void = () => {}) {
  }

  refreshUndoRedoButtons(selection?: ViewSelection) {
    this.queryCommand(SpreadsheetRowCellCommandNames.Undo, true);
    this.queryCommand(SpreadsheetRowCellCommandNames.Redo, true);
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack);
    this.notifyToolbarChanged();
  }

  // Selection/clipboard state is already committed by the time the spreadsheet
  // emits its change events (SpreadsheetComponent.selectionChanged / clipboardChanged),
  // so the toolbar command state can be refreshed synchronously. Change detection is
  // covered by notifyToolbarChanged() and the caller's markForCheck(); no setTimeout needed.
  spreadSheetSelectionChanged() {
    const states = {
      delete: this.queryCommand(SpreadsheetRowCellCommandNames.Delete, true),
      cut: this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCut, true),
      copy: this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCopy, true),
      paste: this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardPaste, true),
      filldown: this.queryCommand(SpreadsheetRowCellCommandNames.Filldown, true),
    };
    console.debug("[ItemLookupTableCommands] spreadSheetSelectionChanged -> toolbar enabled state", states);
    this.notifyToolbarChanged();
  }

  spreadSheetClipboardChanged() {
    const states = {
      paste: this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardPaste, true),
      copy: this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCopy, true),
      cut: this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCut, true),
    };
    console.debug("[ItemLookupTableCommands] spreadSheetClipboardChanged -> toolbar enabled state", states);
    this.notifyToolbarChanged();
  }

  gridCommandKeyPressed(event: KeyboardEvent) {
    let command: string;

    if (event.key.length === 1) {
      // Single-letter commands (Copy/Paste/Cut/Filldown/Undo/Redo/Find) are
      // Ctrl/Cmd chords. Guard locally so correctness does not depend on the
      // caller only emitting letter keys while a modifier is held; otherwise a
      // bare "c"/"v"/"d"/etc. keystroke would hijack typing.
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }

      const keyCharacter = event.key.toUpperCase();
      switch (keyCharacter) {
        case "C":
          event.preventDefault();
          command = SpreadsheetRowCellCommandNames.ClipboardCopy;
          break;

        case "V":
          event.preventDefault();
          command = SpreadsheetRowCellCommandNames.ClipboardPaste;
          break;

        case "X":
          event.preventDefault();
          command = SpreadsheetRowCellCommandNames.ClipboardCut;
          break;

        case "D":
          event.preventDefault();
          command = SpreadsheetRowCellCommandNames.Filldown;
          break;

        case "Z":
          event.preventDefault();
          command = SpreadsheetRowCellCommandNames.Undo;
          break;

        case "Y":
          event.preventDefault();
          command = SpreadsheetRowCellCommandNames.Redo;
          break;

        case "F":
          event.preventDefault();
          command = FindCommandNames.ToggleFind;
          break;
      }
    } else {
      switch (event.key) {
        // Both Backspace and Delete can be used to clear a cell
        case KeyboardEventKey.Backspace:
        case KeyboardEventKey.Delete:
          command = SpreadsheetRowCellCommandNames.Delete;
          break;
        case KeyboardEventKey.F3:
          event.preventDefault();
          if (event.shiftKey) {
            command = FindCommandNames.FindPrevious;
          } else {
            command = FindCommandNames.FindNext;
          }
          break;
      }
    }

    if (command) {
      this.executeCommand(command);
    } 
  }

  // This is a generic querier that also handles toolbar tooltip updates if refreshToolTip is not false
  // More refactoring must be done before this can be rolled out
  queryCommand(cmdName: string, reloadFromCommandState = false): boolean {
    const commandState = reloadFromCommandState ? new CommandState() : undefined;
    const canDo = this.commandRouter.query(cmdName, commandState);

    if (commandState) {
      commandState.isDisabled = !canDo; // should not actually need this, but in case someone is sloppy in a query handler
      this.toolbarHelper.updateFromCommandState(cmdName, commandState);
    }

    return canDo;
  }

  executeCommand(cmdName: string, arg?: unknown) {
    return this.commandRouter.execute(cmdName, arg);
  }

  onToolbarButton(buttonId: string) {
    let command: string;

    switch (buttonId) {
      case "delete":
        command = SpreadsheetRowCellCommandNames.Delete;
        break;
      case "cut":
        command = SpreadsheetRowCellCommandNames.ClipboardCut;
        break;
      case "copy":
        command = SpreadsheetRowCellCommandNames.ClipboardCopy;
        break;
      case "paste":
        command = SpreadsheetRowCellCommandNames.ClipboardPaste;
        break;
      case "undo":
        command = SpreadsheetRowCellCommandNames.Undo;
        break;
      case "redo":
        command = SpreadsheetRowCellCommandNames.Redo;
        break;
      case "filldown":
        command = SpreadsheetRowCellCommandNames.Filldown;
        break;
    }

    if (command) {
      this.executeCommand(command);
    }
  }
}