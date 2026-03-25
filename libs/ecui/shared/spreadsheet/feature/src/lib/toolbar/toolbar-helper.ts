import { signal } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { CommandRouter, CommandState, FindCommandNames, ViewSelection } from "@hcworkspace/ecui/ui-common";
import { UndoRedoStack } from "@hcworkspace/ecui/utils-common";
import { Subscription } from "rxjs";
import { SpreadsheetClipboard } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetRowCellCommandNames } from "../spreadsheet-command/spreadsheetrowcell-commandnames";

export class ToolbarItem {
  visible: boolean = true;
  disabled: boolean = false;
  checked: boolean = false;
  toolTip: string = "";
  readonly isSeparator = signal(false);
  pressedIcon: string;
  constructor(
    public id: string, 
    public icon: string, 
    public cmdName: string, 
    public isSvgIcon = false,
    public isCheckable = false) {
  }

  static createSeparator(id: string): ToolbarItem {
    const toolbarItem = new ToolbarItem(id, '', '');
    toolbarItem.isSeparator.set(true);
    return toolbarItem;
  }

  withPressedIcon(pressedIcon: string): ToolbarItem {
    this.pressedIcon = pressedIcon;
    return this;
  }
}

export class ToolbarHelper {
  protected readonly toolbarItems: ToolbarItem[];
  readonly findItems: ToolbarItem[];
  readonly findItem: ToolbarItem;

  findTextInputPlaceHolder: string;

  get items() { return this.toolbarItems.filter(it => it.visible) }
  set items(elems: ToolbarItem[]) { this.toolbarItems.clear(); elems.forEach(elem => this.toolbarItems.push(elem)); }

  constructor(public translation: TranslocoService, items: ToolbarItem[] = []) {

    this.toolbarItems = items;

    this.findItem = new ToolbarItem('find', 'search', FindCommandNames.ToggleFind);
    this.findItem.toolTip = ToolbarHelper.commandToToolTip(this.translation, this.findItem.cmdName);
    this.findTextInputPlaceHolder = this.translation.translate("commands.placeholders.find.FindTextInput");

    this.findItems = [
      new ToolbarItem('findNext', 'chevron_down', FindCommandNames.FindNext),
      new ToolbarItem('findPrevious', 'chevron_up', FindCommandNames.FindPrevious),
      new ToolbarItem('matchCase', 'matchcase.svg', FindCommandNames.MatchCase, true),
      new ToolbarItem('matchWholeWord', 'matchwholeword.svg', FindCommandNames.MatchWholeWord, true),
    ];

  }

  changeView(viewSupportsClipboard: boolean) {
    ['delete', 'cut', 'copy', 'paste'].forEach(id => this.getItem(id).visible = viewSupportsClipboard);
  }

  updateTooltips(selection: ViewSelection, clipboard: SpreadsheetClipboard, undoRedoStack: UndoRedoStack) {
      this.findItem.toolTip = ToolbarHelper.commandToToolTip(this.translation, this.findItem.cmdName);
      this.findTextInputPlaceHolder = this.translation.translate("commands.placeholders.find.FindTextInput");

      this.toolbarItems.forEach(item => {
        if (item.isSeparator()) {
          return;
        }

        item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName);
      });
      
      if (!selection) {
          return;
      }

      if (selection) {
          const selectionCommands = ['cut', 'copy'];
          selectionCommands.forEach(id => {
              const item = this.getItem(id);
              if (item) {
                if (selection.isSingleCell || selection.isBlockSelection) {
                    item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName, (selection.isSingleCell ? "Cell" : "Cells"));
                } else if (selection.isRowSelection) {
                    item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName, (selection.isSingleRowSelection ? "Row" : "Rows"));
                }
              }
          });
      }

      if (undoRedoStack) {
          const undoRedoCommands = ['undo', 'redo'];
          undoRedoCommands.forEach(id => {
              const redo = id == "redo";
              const item = this.getItem(id);
              if (item) {
                const tip = redo ? undoRedoStack.nextRedoActionToolTip : undoRedoStack.nextUndoActionToolTip;
                item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName) + " " + tip;
              }
          });
      }

      if (clipboard && ! clipboard.isEmpty) {
          let id = "paste";
          let cmdName = "spreadsheetRowCell.ClipboardPaste";
          const item = this.getItem(id);
          if (item) {
            if (clipboard.containsRowData) {
                const clipRows = clipboard.getRows();
                item.toolTip = ToolbarHelper.commandToToolTip(this.translation, cmdName, (clipRows.length == 1 ? "Row" :"Rows"));      
            } else if (clipboard.containsCellData || clipboard.containsRawText) {
                const clipCells = clipboard.getCells();
                item.toolTip = ToolbarHelper.commandToToolTip(this.translation, cmdName, "Cell");      
            }
          }
      }
  }

  public getItem(id: string) {
    return this.toolbarItems.find(it => it.id === id);
  }

  private getItemByCmdName(cmdName: string) {
    return this.toolbarItems.find(it => it.cmdName === cmdName);
  }

  updateFromCommandState(cmdName: string, cmdState: CommandState) {
    const item = this.getItemByCmdName(cmdName);
    if (item) {
      if (cmdState.toolTipOverride)
        item.toolTip = cmdState.toolTipOverride;

      item.disabled = cmdState.isDisabled;
      // TODO
      //item.visible = ! cmdState.isHidden;
      
      if (item.isCheckable) {
        item.checked = cmdState.isChecked;
      }
    }
  }
  /* Uncomment if needed
  updateTooltip(cmdName: string, toolTip: string) {
    const item = this.getItemByCmdName(cmdName);
    if (item) {
      item.toolTip = toolTip;
    }
  }*/

  static commandToLabel(translation: TranslocoService, cmdName: string, extra?: string): string {
    let tkey = "commands.labels." + cmdName;
    if (extra)
      tkey += "." + extra;

    let translated = translation.translate(tkey);
    let found = translated && translated != tkey;
    if ( ! found && extra) {
      tkey = "commands.labels." + cmdName;
      translated = translation.translate(tkey);
    }

    return translated;
  }

  static commandToToolTip(translation: TranslocoService, cmdName: string, extra?: string): string {
    let tkey = "commands.labels." + cmdName;
    if (extra)
      tkey += "." + extra;

    let translated = translation.translate(tkey);
    let found = translated && translated != tkey;
    if ( ! found && extra) {
      tkey = "commands.labels." + cmdName;
      translated = translation.translate(tkey);
    }

    found = translated && translated != tkey;
    if ( ! found) {
      translated = this.commandToLabel(translation, cmdName, extra);
    }

    return translated;
  }

  static updateRowOverrides(translation: TranslocoService, state: CommandState, single: boolean) {
    const extra = single ? "Row" : "Rows";
    state.toolTipOverride = ToolbarHelper.commandToToolTip(translation, state.cmdName, extra);
    state.menuLabelOverride = ToolbarHelper.commandToLabel(translation, state.cmdName, extra);
  }

  static updateCellOverrides(translation: TranslocoService, state: CommandState, single: boolean) {
    const extra = single ? "Cell" : "Cells";
    state.toolTipOverride = ToolbarHelper.commandToToolTip(translation, state.cmdName, extra);
    state.menuLabelOverride = ToolbarHelper.commandToLabel(translation, state.cmdName, extra);
  }

  }

export class UndoRedoToolbarHelper extends ToolbarHelper {

    //toolbarHelper: ToolbarHelper;
    undoRedoStack: UndoRedoStack;
    commandRouter: CommandRouter;
    undoRedoActiveEntryChangedSubject: Subscription;

    constructor(public translation: TranslocoService, items: ToolbarItem[] = []) {
        super(translation, items);
        this.toolbarItems.clear();
        this.toolbarItems.push(new ToolbarItem('undo', 'undo', SpreadsheetRowCellCommandNames.Undo));
        this.toolbarItems.push(new ToolbarItem('redo', 'redo', SpreadsheetRowCellCommandNames.Redo));        
    }

    destroy() {
      if (this.undoRedoActiveEntryChangedSubject)
          this.undoRedoActiveEntryChangedSubject.unsubscribe();
    }

    setUndoRedoStack(undoRedoStack: UndoRedoStack) {
      this.undoRedoStack = undoRedoStack;
      if (undoRedoStack) {
        this.undoRedoActiveEntryChangedSubject = this.undoRedoStack.activeEntryChanged.subscribe(() => this.refreshUndoRedoButtons());   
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
        case "undo":
          this.executeUndoRedo(false);
          break;
        case "redo":
          this.executeUndoRedo(true);
          break;
      }
    }

    executeUndoRedo(redo: boolean) {
      let executed = false;
      if (this.commandRouter && this.queryUndoRedo(redo))
        executed = this.commandRouter.execute(redo ? SpreadsheetRowCellCommandNames.Redo : SpreadsheetRowCellCommandNames.Undo);

        return executed;
    }

    queryUndoRedo(redo: boolean): boolean {
      const cmdName = redo ? SpreadsheetRowCellCommandNames.Redo: SpreadsheetRowCellCommandNames.Undo
      const commandState = new CommandState();
      const canDo = this.commandRouter ? this.commandRouter.query(cmdName, commandState) : false;
      
      if (commandState) {
        commandState.isDisabled = ! canDo; // should not actually bneed this, but in case someone is sloppy in a query handler
        this.updateFromCommandState(cmdName, commandState);
      }

      return canDo;
    }

    updateToolbarButtonTooltips() {
      this.updateTooltips(undefined, undefined, this.undoRedoStack);
    }
}
