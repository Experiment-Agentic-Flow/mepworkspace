import { ColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { SpreadsheetColumnCommandNames } from './spreadsheetcolumn-commandnames';
import { TranslocoService } from "@ngneat/transloco";
import { CommandExecuter } from "../../ui-commands/services/command-executer";
import { ViewState } from "../view/view-state";
import { SnackbarService } from "../../snackbar/snackbar.service";
import { CommandState } from "../../ui-commands/services/command-router";

export class SpreadsheetColumnCommandExecuter extends CommandExecuter {
  //private readonly _modalAdapters: ModalAdapter[];
  private readonly _viewState: ViewState;
  private readonly _snackbarService: SnackbarService;
  private readonly _translation: TranslocoService;

  constructor(
    viewState: ViewState, /*modalAdapters: ModalAdapter[],*/ /*snackbarService: SnackbarService, */ translation: TranslocoService) {
      super("spreadsheetColumn", SpreadsheetColumnCommandNames);
      this._viewState = viewState;
      //this._modalAdapters = modalAdapters;
      //this._snackbarService = snackbarService;
      this._translation = translation;
  }

  public executeEditColumnLabel(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.invokeEditColumnLabel(arg);
      return true;
  }

  public queryEditColumnLabel(state: CommandState, arg?: any): boolean {
    return true;
  }    

  public executeEditColumnFormat(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.invokeEditColumnFormat(arg);
      return true;
  }

  public queryEditColumnFormat(state: CommandState, arg?: any): boolean {
    return true;
  }    

  public executeInsertColumnLeft(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.invokeColumnInsert(arg, false);
      return true;
  }

  public queryInsertColumnLeft(state: CommandState, arg?: any): boolean {
    return true;
  }

  public executeInsertColumnRight(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.invokeColumnInsert(arg, true);
      return true;
  }

  public queryInsertColumnRight(state: CommandState, arg?: any): boolean {
      return true;
  }

  public executeHideColumn(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.viewStateColumns.hideColumn(arg);
      return true;
  }

  public queryHideColumn(state: CommandState, arg?: any): boolean {
    let numberOfHiddenColumns = 0;
    this._viewState.columns.forEach(c => { if (c.hidden) numberOfHiddenColumns++ });

    const canHide = numberOfHiddenColumns+1 < this._viewState.columns.length;
    if (state)
      state.setState(false, false, ! canHide);

    return canHide;
  }

  public executeRemoveColumn(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.viewStateColumns.removeColumn(arg);
      return true;
  }

  public queryRemoveColumn(state: CommandState, arg?: any): boolean {
    let numberOfHiddenColumns = 0;
    this._viewState.columns.forEach(c => { if (c.hidden) numberOfHiddenColumns++ });
      
    const canRemove = this._viewState.columns.length > 1 && numberOfHiddenColumns+1 < this._viewState.columns.length;
    if (state)
      state.setState(false, false, !canRemove);

    return canRemove;
  }

  public executeUnhideColumnLeft(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.viewStateColumns.unhideColumnToTheLeft(arg);
      return true;
  }

  public queryUnhideColumnLeft(state: CommandState, arg?: any): boolean {
      // check to see if there are any hidden columns to the left
      let columnToLeft: ColumnInfo;
      if (arg-1 < 0 || arg-1 >= this._viewState.columns.length)
          return false;

      columnToLeft = this._viewState.columns[arg-1];


      if (columnToLeft && columnToLeft.hidden)
          return true;

      return false;
  }

  public executeUnhideColumnRight(arg?: any): boolean {
      if (typeof arg !== "number")
          arg = -1;

      this._viewState.viewStateColumns.unhideColumnToTheRight(arg);
      return true;
  }

  public queryUnhideColumnRight(state: CommandState, arg?: any): boolean {
      // check to see if there are any hidden columns to the left
      let columnToRight: ColumnInfo;
      if (arg+1 < 0 || arg+1 >= this._viewState.columns.length)
          return false;

      columnToRight = this._viewState.columns[arg+1];

      if (columnToRight && columnToRight.hidden)
          return true;

      return false;
  }

  public querySetFrozenColumn(commandState?: CommandState, arg?: any): boolean {
    let columnIndex = -1;
    if (typeof arg == "number")
      columnIndex = arg;

    if ( ! commandState)
      commandState = new CommandState();

    return this.doQueryFrozenColumn(commandState, columnIndex, false);
}

public executeSetFrozenColumn(arg?: any): boolean {
    let isDisabled = ! this.querySetFrozenColumn(undefined, arg);

    if (isDisabled)
        return false;

    let columnIndex = -1;
    if (typeof arg == "number")
      columnIndex = arg;
    
     return this.doExecuteFrozenColumn(columnIndex);
  }

  public queryClearFrozenColumn(commandState?: CommandState, arg?: any): boolean {
    let columnIndex = -1;
    if (typeof arg == "number")
      columnIndex = arg;

    if ( ! commandState)
      commandState = new CommandState();

    return this.doQueryFrozenColumn(commandState, columnIndex, true);
  }

  public executeClearFrozenColumn(arg?: any): boolean {
    let isDisabled = ! this.queryClearFrozenColumn(undefined, arg);

    if (isDisabled)
        return false;

    let columnIndex = -1;
    if (typeof arg == "number")
      columnIndex = arg;
    
    return this.doExecuteFrozenColumn(columnIndex);
  }

  public doExecuteFrozenColumn(columnIndex: number): boolean {
    let viewState = this._viewState;
    let columns = viewState.columns;
    let fieldNameToFreezeAt = columnIndex >= 0 && columnIndex < columns.length ? columns[columnIndex].fieldName : "";
    let fieldNameCurrentlyFrozenAt = viewState.viewStateColumns.getFrozenColumnFieldName();

    if (fieldNameToFreezeAt == fieldNameCurrentlyFrozenAt) {
        viewState.viewStateColumns.clearFrozenColumn();
    }
    else if (fieldNameToFreezeAt) {
        viewState.viewStateColumns.setFrozenColumnByFieldName(fieldNameToFreezeAt);
    }

    return true;
  }

  public doQueryFrozenColumn(commandState: CommandState, columnIndex: number, unfreeze: boolean): boolean {
    let viewState = this._viewState;
    let columns = viewState.columns;
    let isDisabled = viewState.readOnlyViewInfo || ! (columnIndex >= 0 && columnIndex < columns.length);
    let fieldNameToFreezeAt = columnIndex >= 0 && columnIndex < columns.length ? columns[columnIndex].fieldName : "";
    let fieldNameCurrentlyFrozenAt = viewState.viewStateColumns.getFrozenColumnFieldName();
    
    const isHidden = unfreeze ? fieldNameToFreezeAt != fieldNameCurrentlyFrozenAt : fieldNameToFreezeAt == fieldNameCurrentlyFrozenAt;
    commandState.setState(isDisabled, false, isHidden);
    
    return !isDisabled;
  }
}
