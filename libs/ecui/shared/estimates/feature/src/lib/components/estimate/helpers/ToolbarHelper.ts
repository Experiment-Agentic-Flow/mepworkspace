import { TranslocoService } from "@ngneat/transloco";
import { UndoRedoStack } from "@hcworkspace/ecui/utils-common";
import { SpreadsheetClipboard } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";
import { SpreadsheetRowCellCommandNames } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-command/spreadsheetrowcell-commandnames";
import { ViewSelection } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-selection";
import { CommandState } from "libs/ecui/ui-common/src/lib/components/ui-commands/services/command-router";
import { FindCommandNames } from "@hcworkspace/ecui/ui-common";
import { EstimateItemCommandNames } from "../services/estimateitem-commandnames";
//import { EstimateItemCommandNames } from "@hcworkspace/ecui/shared/estimates/feature";

export class ToolbarItem {
  visible: boolean = true;
  disabled: boolean = false;
  checked: boolean = false;
  toolTip: string = "";
  constructor(public id: string, public icon: string, public cmdName: string, public isSvgIcon = false) {}
}

export class ToolbarHelper {
  protected readonly _items: ToolbarItem[];
  protected readonly _findItems: ToolbarItem[];
  protected readonly _findItem: ToolbarItem;

  get items() { return this._items.filter(it => it.visible) }
  get findItems() { return this._findItems.filter(it => it.visible) }
  get findItem() { return this._findItem }

  constructor(public translation: TranslocoService) {
    this._items = [
      new ToolbarItem('refresh', 'refresh', SpreadsheetRowCellCommandNames.Refresh),
      new ToolbarItem('undo', 'undo', SpreadsheetRowCellCommandNames.Undo),
      new ToolbarItem('redo', 'redo', SpreadsheetRowCellCommandNames.Redo),
      new ToolbarItem('addNew', 'add', SpreadsheetRowCellCommandNames.AddNew),
      new ToolbarItem('delete', 'delete', SpreadsheetRowCellCommandNames.Delete),
      new ToolbarItem('cut', 'content_cut', SpreadsheetRowCellCommandNames.ClipboardCut),
      new ToolbarItem('copy', 'content_copy', SpreadsheetRowCellCommandNames.ClipboardCopy),
      new ToolbarItem('paste', 'content_paste', SpreadsheetRowCellCommandNames.ClipboardPaste),
      new ToolbarItem('reprice', 'reprice.svg', EstimateItemCommandNames.RepriceEstimateItem, true),
      new ToolbarItem('print', 'print', SpreadsheetRowCellCommandNames.PrintView),
      new ToolbarItem('export', 'content_export', SpreadsheetRowCellCommandNames.ExportView)
    ];

    this._findItem = new ToolbarItem('find', 'search', FindCommandNames.ToggleFind);

    this._findItems = [
      new ToolbarItem('findNext', 'chevron_down', FindCommandNames.FindNext),
      new ToolbarItem('findPrevious', 'chevron_up', FindCommandNames.FindPrevious),
      new ToolbarItem('matchCase', 'matchcase.svg', FindCommandNames.MatchCase, true),
      new ToolbarItem('matchWholeWord', 'matchwholeword.svg', FindCommandNames.MatchWholeWord, true),
    ];

  }

  findTextInputPlaceHolder: string;
  settingsToolTip: string;

  changeView(viewSupportsClipboard: boolean) {
    ['delete', 'cut', 'copy', 'paste'].forEach(id => this.getItem(id).visible = viewSupportsClipboard);
  }

  updateTooltips(selection: ViewSelection, clipboard: SpreadsheetClipboard, undoRedoStack: UndoRedoStack) {
      this.settingsToolTip = this.translation.translate("commands.labels.Settings");
      this.findTextInputPlaceHolder = this.translation.translate("commands.placeholders.find.FindTextInput");
      this.findItem.toolTip = ToolbarHelper.commandToToolTip(this.translation, this.findItem.cmdName);
      this._findItems.forEach(item => item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName));

      this._items.forEach(item => item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName));
      this.tooltips['addEstimateItems'] = this.translation.translate("commands.tooltips.estimate.AddEstimateItems");
      this.tooltips['manageTotalsPageItems'] = this.translation.translate("commands.tooltips.estimate.ManageTotalsPageItems");
      if (!selection) {
          return;
      }

      if (selection) {
          const selectionCommands = ['cut', 'copy'];
          selectionCommands.forEach(id => {
              const item = this.getItem(id);
              if (selection.isSingleCell || selection.isBlockSelection) {
                  item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName, (selection.isSingleCell ? "Cell" : "Cells"));
              } else if (selection.isRowSelection) {
                  item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName, (selection.isSingleRowSelection ? "Row" : "Rows"));
              }
          });
      }

      if (undoRedoStack) {
          const undoRedoCommands = ['undo', 'redo'];
          undoRedoCommands.forEach(id => {
              const redo = id == "redo";
              const item = this.getItem(id);
              const tip = redo ? undoRedoStack.nextRedoActionToolTip : undoRedoStack.nextUndoActionToolTip;
              item.toolTip = ToolbarHelper.commandToToolTip(this.translation, item.cmdName) + " " + tip;
          });
      }

      if (clipboard && ! clipboard.isEmpty) {
          let id = "paste";
          let cmdName = "spreadsheetRowCell.ClipboardPaste";
          const item = this.getItem(id);
          if (clipboard.containsRowData) {
              const clipRows = clipboard.getRows();
              item.toolTip = ToolbarHelper.commandToToolTip(this.translation, cmdName, (clipRows.length == 1 ? "Row" :"Rows"));      
          } else if (clipboard.containsCellData || clipboard.containsRawText) {
              const clipCells = clipboard.getCells();
              item.toolTip = ToolbarHelper.commandToToolTip(this.translation, cmdName, "Cell");      
          }
      }
  }

  public getItem(id: string) {
    return this._items.mustFind(it => it.id === id);
  }

  private getItemByCmdName(cmdName: string) {
    return this._items.firstOrDefault(it => it.cmdName === cmdName);
  }

  private readonly tooltips: {[key: string]: string} = {
    'addEstimateItems': 'addEstimateItems',
    'manageTotalsPageItems': 'manageTotalsPageItems'
  }

  updateFromCommandState(cmdName: string, cmdState: CommandState) {
    const item = this.getItemByCmdName(cmdName);
    if (item) {
      if (cmdState.toolTipOverride)
        item.toolTip = cmdState.toolTipOverride;

      item.disabled = cmdState.isDisabled;
      item.checked = ! cmdState.isChecked;
    }
  }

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
