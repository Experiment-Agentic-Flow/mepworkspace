import { TranslocoService } from '@jsverse/transloco';
import { CommandRouter, CommandState } from '@hcworkspace/ecui/ui-common';
import { UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { Subscription } from 'rxjs';
import { SpreadsheetRowCellCommandNames } from '../spreadsheet-command/spreadsheetrowcell-commandnames';
import { ToolbarHelper } from './toolbar-helper';
import { ToolbarItem } from './toolbar-item';

export class UndoRedoToolbarHelper extends ToolbarHelper {
  //toolbarHelper: ToolbarHelper;
  undoRedoStack: UndoRedoStack;
  commandRouter: CommandRouter;
  undoRedoActiveEntryChangedSubject: Subscription;

  constructor(
    public translation: TranslocoService,
    items: ToolbarItem[] = []
  ) {
    super(translation, items);
    this.toolbarItems.clear();
    this.toolbarItems.push(new ToolbarItem('undo', 'undo', SpreadsheetRowCellCommandNames.Undo));
    this.toolbarItems.push(new ToolbarItem('redo', 'redo', SpreadsheetRowCellCommandNames.Redo));
  }

  destroy() {
    if (this.undoRedoActiveEntryChangedSubject) {
      this.undoRedoActiveEntryChangedSubject.unsubscribe();
    }
  }

  setUndoRedoStack(undoRedoStack: UndoRedoStack) {
    this.undoRedoStack = undoRedoStack;
    if (undoRedoStack) {
      this.undoRedoActiveEntryChangedSubject = this.undoRedoStack.activeEntryChanged.subscribe(() =>
        this.refreshUndoRedoButtons()
      );
    }
  }

  setCommandRouter(commandRouter: CommandRouter) {
    this.commandRouter = commandRouter;
    this.refreshUndoRedoButtons();
  }

  private refreshUndoRedoButtons() {
    this.queryUndoRedo(false);
    this.queryUndoRedo(true);
    this.updateToolbarButtonTooltips();
  }

  onToolbarButton(buttonId: string) {
    switch (buttonId) {
      case 'undo':
        this.executeUndoRedo(false);
        break;
      case 'redo':
        this.executeUndoRedo(true);
        break;
    }
  }

  executeUndoRedo(redo: boolean) {
    let executed = false;
    if (this.commandRouter && this.queryUndoRedo(redo)) {
      executed = this.commandRouter.execute(
        redo ? SpreadsheetRowCellCommandNames.Redo : SpreadsheetRowCellCommandNames.Undo
      );
    }

    return executed;
  }

  queryUndoRedo(redo: boolean): boolean {
    const cmdName = redo ? SpreadsheetRowCellCommandNames.Redo : SpreadsheetRowCellCommandNames.Undo;
    const commandState = new CommandState();
    const canDo = this.commandRouter ? this.commandRouter.query(cmdName, commandState) : false;

    if (commandState) {
      commandState.isDisabled = !canDo; // should not actually bneed this, but in case someone is sloppy in a query handler
      this.updateFromCommandState(cmdName, commandState);
    }

    return canDo;
  }

  updateToolbarButtonTooltips() {
    this.updateTooltips(undefined, undefined, this.undoRedoStack);
  }
}
