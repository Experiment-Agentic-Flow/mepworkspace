import { TranslocoService } from "@ngneat/transloco";
import { CommandRouter, CommandState, FindCommandNames, SpreadsheetRowCellCommandNames, UndoRedoStack } from "@hcworkspace/ecui/ui-common";
import { ViewSelection } from "../spreadsheet/view/view-selection";
import { SpreadsheetClipboard } from "../spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";
import { Subscription } from "rxjs";

export class ToolbarItem {
  visible: boolean = true;
  disabled: boolean = false;
  checked: boolean = false;
  toolTip: string = "";
  constructor(public id: string, public icon: string, public cmdName: string, public isSvgIcon = false) {
    // constructor
  }
}

// This is in progress, we are transitioning away from the ToolbarHelper in estimate/feature.  But we have to be careful because weird things
// have happened with the estimate/feature ToolbarHelper where TWINE just started failing on startup and companined about a partituclar coponent not being
// initialized, and more recently the ui-common UnitTest started failing before running due to an uninitialized component.  And these failures made no sense!!!
// So any adjustements to TooolbarHelper in estimate/feature is perilous!  Be careful and rerun TWINE and rerun UTs frequently if you make any changes there.
export class ToolbarHelper {
  protected readonly _items: ToolbarItem[];
  readonly findItems: ToolbarItem[];
  readonly findItem: ToolbarItem;

  get items() { return this._items.filter(it => it.visible) }
  set items(elems: ToolbarItem[]) { this._items.clear(); elems.forEach(elem => this._items.push(elem)); }

  constructor(public translation: TranslocoService, items: ToolbarItem[] = []) {
    this._items = items;

    this.findItem = new ToolbarItem('find', 'search', FindCommandNames.ToggleFind);

    this.findItems = [
      new ToolbarItem('findNext', 'chevron_down', FindCommandNames.FindNext),
      new ToolbarItem('findPrevious', 'chevron_up', FindCommandNames.FindPrevious),
      new ToolbarItem('matchCase', 'matchcase.svg', FindCommandNames.MatchCase, true),
      new ToolbarItem('matchWholeWord', 'matchwholeword.svg', FindCommandNames.MatchWholeWord, true),
    ];

  }

  updateTooltips(selection: ViewSelection, clipboard: SpreadsheetClipboard, undoRedoStack: UndoRedoStack) {
      this._items.forEach(item => item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName));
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
    return this._items.firstOrDefault(it => it.id === id);
  }

  private getItemByCmdName(cmdName: string) {
    return this._items.firstOrDefault(it => it.cmdName === cmdName);
  }

  updateFromCommandState(cmdName: string, cmdState: CommandState) {
    const item = this.getItemByCmdName(cmdName);
    if (item) {
      if (cmdState.toolTipOverride)
        item.toolTip = cmdState.toolTipOverride;

      item.disabled = cmdState.isDisabled;
      // TODO
      //item.visible = ! cmdState.isHidden;
      item.checked = ! cmdState.isChecked;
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

  // onToolbarButton(buttonId: string) {
  //   switch (buttonId) {
  //     case "find":
  //       this.findIsExpanded = !this.findIsExpanded;
  //       break;
  //   }
  // }
  }

export class UndoRedoToolbarHelper extends ToolbarHelper {

    //toolbarHelper: ToolbarHelper;
    undoRedoStack: UndoRedoStack;
    commandRouter: CommandRouter;
    undoRedoActiveEntryChangedSubject: Subscription;

    constructor(public translation: TranslocoService, items: ToolbarItem[] = []) {
        super(translation, items);
        this._items.clear();
        this._items.push(new ToolbarItem('undo', 'undo', SpreadsheetRowCellCommandNames.Undo));
        this._items.push(new ToolbarItem('redo', 'redo', SpreadsheetRowCellCommandNames.Redo));        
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

/*
export class FindToolbarHelper {
  protected readonly _findItems: ToolbarItem[];
  protected readonly _findItem: ToolbarItem;
  public findTextInputPlaceHolder: string;

  get findItems() { 
    return this._findItems.filter(it => it.visible); 
  }
  
  get findItem() { 
    return this._findItem;
   }

  constructor(public translation: TranslocoService) {
    this._findItem = new ToolbarItem('find', 'search', FindCommandNames.Find);

    this._findItems = [
      new ToolbarItem('findNext', 'chevron_down', FindCommandNames.FindNext),
      new ToolbarItem('findPrevious', 'chevron_up', FindCommandNames.FindPrevious),
      new ToolbarItem('findMatchCase', 'matchcase.svg', FindCommandNames.FindMatchCase, true),
      new ToolbarItem('findWholeWord', 'matchwholeword.svg', FindCommandNames.FindMatchWholeWord, true),
    ];

    this.findTextInputPlaceHolder = this.translation.translate("commands.placeholders.find.FindTextInput");
  }
}
*/
/*
export class FindToolbarHelper extends ToolbarHelper {
  protected readonly _findItem: ToolbarItem;
  public findTextInputPlaceHolder: string;

  get findItems() { 
    return this._findItems.filter(it => it.visible); 
  }

  get findItem() { 
    return this._findItem;
   }

  protected _findItems = [
    new ToolbarItem('findNext', 'chevron_down', FindCommandNames.FindNext),
    new ToolbarItem('findPrevious', 'chevron_up', FindCommandNames.FindPrevious),
    new ToolbarItem('findMatchCase', 'matchcase.svg', FindCommandNames.MatchCase, true),
    new ToolbarItem('findWholeWord', 'matchwholeword.svg', FindCommandNames.MatchWholeWord, true),
  ];

  constructor(public translation: TranslocoService, items: ToolbarItem[] = []) {
    super(translation, items);

    this._findItem = new ToolbarItem('find', 'search', FindCommandNames.ToggleFind);


    this.findTextInputPlaceHolder = this.translation.translate("commands.placeholders.find.FindTextInput");
  }
}
*/