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

import { EstimateItemCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { ToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { SpreadsheetRowCellCommandNames } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { EstimateCommandSpinnerController } from './estimate-command-spinner-controller';

export class EstimateCommands {

  constructor(
    public readonly viewState: ViewState,
    public readonly clipboard: SpreadsheetClipboard,
    public readonly undoRedoStack: UndoRedoStack,
    public readonly toolbarHelper: ToolbarHelper,
    public readonly commandRouter: CommandRouter)  {

  }

  refreshUndoRedoButtons(selection?: ViewSelection) {
    this.queryCommand(SpreadsheetRowCellCommandNames.Undo, true);
    this.queryCommand(SpreadsheetRowCellCommandNames.Undo, true);
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack);
  }

  spreadSheetSelectionChanged() {

    setTimeout(() => {
      this.queryCommand(SpreadsheetRowCellCommandNames.Delete, true);
      this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCut, true);
      this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCopy, true);
      this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardPaste, true);
      this.queryCommand(SpreadsheetRowCellCommandNames.Filldown, true);
      this.queryCommand(SpreadsheetRowCellCommandNames.ModifyCells, true);
      this.queryCommand(EstimateItemCommandNames.RepriceEstimateItem, true);
      this.queryCommand(EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements, true);
    }, 1);
  }

  spreadSheetClipboardChanged() {
    setTimeout(() => {
      this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardPaste, true);
    }, 1);
  }

  gridCommandKeyPressed(event: KeyboardEvent) {
    let command: string;

    if (event.key.length === 1) {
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

    if (command)
      this.executeCommand(command);
    else
      console.log("gridCommandKeyPressed - id not handled: " + event.key);
  }


  // This is a generic querier that also handles toolbar tooltip updates if refreshToolTip is not false
  // More refactoring must be done before this can be rolled out
  queryCommand(cmdName: string, reloadFromCommandState = false): boolean {
    const commandState = reloadFromCommandState ? new CommandState() : undefined;
    const canDo = this.commandRouter.query(cmdName, commandState);

    if (commandState) {
      commandState.isDisabled = !canDo; // should not actually bneed this, but in case someone is sloppy in a query handler
      this.toolbarHelper.updateFromCommandState(cmdName, commandState);
    }

    return canDo;
  }

  executeCommand(cmdName: string, arg?: unknown) {
    return this.commandRouter.execute(cmdName, arg);
  }

  onToolbarButton(buttonId: string, spinnerController: EstimateCommandSpinnerController | undefined) {
    let command: string;
    
    switch (buttonId) {
      case "refresh":
        command = SpreadsheetRowCellCommandNames.Refresh;
        break;
      case "addNew":
        command = SpreadsheetRowCellCommandNames.AddNew;
        break;      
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
      case "reprice":
        command = EstimateItemCommandNames.RepriceEstimateItem;  
        break;
      case "expandAllRows":
        command = SpreadsheetRowCellCommandNames.ExpandAllRows;
        break;
      case "collapseAllRows":
        command = SpreadsheetRowCellCommandNames.CollapseAllRows;
        break;
      case "expandRow":
        command = SpreadsheetRowCellCommandNames.ExpandRow;
        break;
      case "collapseRow":
        command = SpreadsheetRowCellCommandNames.CollapseRow;
        break;
      case "modifyCells":
        command = SpreadsheetRowCellCommandNames.ModifyCells;
        break;
      case "combineLikeItems":
        command = SpreadsheetRowCellCommandNames.CombineLikeItems;
        break;        
      case "updateEstimateItemsFromLinkedMeasurements":
        command = EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements;
        break;
      }
  
    if (command) {
      this.executeCommand(command, {
        spinnerController: spinnerController
      });
    } else {
      console.log("onToolbarButton - id not handled: " + buttonId);
    }
  } 
}