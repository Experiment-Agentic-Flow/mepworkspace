import { ColumnInfo } from '@hcworkspace/ecui/utils-common-model';
import { SpreadsheetColumnCommandNames } from './spreadsheetcolumn-commandnames';
import { TranslocoService } from '@jsverse/transloco';
import { CommandExecuter, CommandState, SnackbarService, ViewState } from '@hcworkspace/ecui/ui-common';

export class SpreadsheetColumnCommandExecuter extends CommandExecuter {
  //private readonly _modalAdapters: ModalAdapter[];
  private readonly _viewState: ViewState;
  private readonly _snackbarService: SnackbarService;
  private readonly _translation: TranslocoService;

  constructor(
    viewState: ViewState,
    /*modalAdapters: ModalAdapter[],*/ /*snackbarService: SnackbarService, */ translation: TranslocoService
  ) {
    super('spreadsheetColumn', SpreadsheetColumnCommandNames);
    this._viewState = viewState;
    //this._modalAdapters = modalAdapters;
    //this._snackbarService = snackbarService;
    this._translation = translation;
  }

  getSelectedColumnIndex() {
    const columnIndexes = this._viewState.getSelectedColumnIndexes();
    return columnIndexes?.length ? columnIndexes[0] : -1;
  }

  public executeEditColumnLabel(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.invokeEditColumnLabel(columnIndex);
    return true;
  }

  public queryEditColumnLabel(state: CommandState, arg?: any): boolean {
    return true;
  }

  public executeEditColumnFormat(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.invokeEditColumnFormat(columnIndex);
    return true;
  }

  public queryEditColumnFormat(state: CommandState, arg?: any): boolean {
    return true;
  }

  public executeInsertColumnLeft(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.invokeColumnInsert(columnIndex, false);
    return true;
  }

  public queryInsertColumnLeft(state: CommandState, arg?: any): boolean {
    return true;
  }

  public executeInsertColumnRight(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.invokeColumnInsert(columnIndex, true);
    return true;
  }

  public queryInsertColumnRight(state: CommandState, arg?: any): boolean {
    return true;
  }

  public executeHideColumn(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.viewStateColumns.hideColumn(columnIndex);
    return true;
  }

  public queryHideColumn(state: CommandState, arg?: any): boolean {
    let numberOfHiddenColumns = 0;
    this._viewState.columns.forEach((c) => {
      if (c.hidden) {
        numberOfHiddenColumns++;
      }
    });

    const canHide = numberOfHiddenColumns + 1 < this._viewState.columns.length;
    if (state) {
      state.setState(false, false, !canHide);
    }

    return canHide;
  }

  public executeRemoveColumn(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.viewStateColumns.removeColumn(columnIndex);
    return true;
  }

  public queryRemoveColumn(state: CommandState, arg?: any): boolean {
    let numberOfHiddenColumns = 0;
    this._viewState.columns.forEach((c) => {
      if (c.hidden) {
        numberOfHiddenColumns++;
      }
    });

    const canRemove = this._viewState.columns.length > 1 && numberOfHiddenColumns + 1 < this._viewState.columns.length;
    if (state) {
      state.setState(false, false, !canRemove);
    }

    return canRemove;
  }

  public executeUnhideColumnLeft(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.viewStateColumns.unhideColumnToTheLeft(columnIndex);
    return true;
  }

  public queryUnhideColumnLeft(state: CommandState, arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    // check to see if there are any hidden columns to the left
    let columnToLeft: ColumnInfo;
    if (columnIndex - 1 < 0 || columnIndex - 1 >= this._viewState.columns.length) {
      return false;
    }

    columnToLeft = this._viewState.columns[columnIndex - 1];

    let canUnhide = false;
    if (columnToLeft && columnToLeft.hidden) {
      canUnhide = true;
    }

    if (state) {
      state.isDisabled = !canUnhide;
    }

    return canUnhide;
  }

  public executeUnhideColumnRight(arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    this._viewState.viewStateColumns.unhideColumnToTheRight(columnIndex);
    return true;
  }

  public queryUnhideColumnRight(state: CommandState, arg?: any): boolean {
    const columnIndex = this.getSelectedColumnIndex();

    // check to see if there are any hidden columns to the left
    let columnToRight: ColumnInfo;
    if (columnIndex + 1 < 0 || columnIndex + 1 >= this._viewState.columns.length) {
      return false;
    }

    columnToRight = this._viewState.columns[columnIndex + 1];

    let canUnhide = false;
    if (columnToRight && columnToRight.hidden) {
      return true;
    }

    if (state) {
      state.isDisabled = !canUnhide;
    }

    return canUnhide;
  }

  public querySetFrozenColumn(commandState?: CommandState, arg?: any): boolean {
    let columnIndex = this.getSelectedColumnIndex();

    if (!commandState) {
      commandState = new CommandState();
    }

    return this.doQueryFrozenColumn(commandState, columnIndex, false);
  }

  public executeSetFrozenColumn(arg?: any): boolean {
    let isDisabled = !this.querySetFrozenColumn(undefined, arg);

    if (isDisabled) {
      return false;
    }

    let columnIndex = this.getSelectedColumnIndex();

    return this.doExecuteFrozenColumn(columnIndex);
  }

  public queryClearFrozenColumn(commandState?: CommandState, arg?: any): boolean {
    let columnIndex = this.getSelectedColumnIndex();

    if (!commandState) {
      commandState = new CommandState();
    }

    return this.doQueryFrozenColumn(commandState, columnIndex, true);
  }

  public executeClearFrozenColumn(arg?: any): boolean {
    let isDisabled = !this.queryClearFrozenColumn(undefined, arg);

    if (isDisabled) {
      return false;
    }

    let columnIndex = this.getSelectedColumnIndex();

    return this.doExecuteFrozenColumn(columnIndex);
  }

  public doExecuteFrozenColumn(columnIndex: number): boolean {
    let viewState = this._viewState;
    let columns = viewState.columns;
    let fieldNameToFreezeAt = columnIndex >= 0 && columnIndex < columns.length ? columns[columnIndex].fieldName : '';
    let fieldNameCurrentlyFrozenAt = viewState.viewStateColumns.getFrozenColumnFieldName();

    if (fieldNameToFreezeAt == fieldNameCurrentlyFrozenAt) {
      viewState.viewStateColumns.clearFrozenColumn();
    } else if (fieldNameToFreezeAt) {
      viewState.viewStateColumns.setFrozenColumnByFieldName(fieldNameToFreezeAt);
    }

    return true;
  }

  public doQueryFrozenColumn(commandState: CommandState, columnIndex: number, unfreeze: boolean): boolean {
    let viewState = this._viewState;
    let columns = viewState.columns;
    let isDisabled = viewState.readOnlyViewInfo || !(columnIndex >= 0 && columnIndex < columns.length);
    let fieldNameToFreezeAt = columnIndex >= 0 && columnIndex < columns.length ? columns[columnIndex].fieldName : '';
    let fieldNameCurrentlyFrozenAt = viewState.viewStateColumns.getFrozenColumnFieldName();

    const isHidden = unfreeze
      ? fieldNameToFreezeAt != fieldNameCurrentlyFrozenAt
      : fieldNameToFreezeAt == fieldNameCurrentlyFrozenAt;
    commandState.setState(isDisabled, false, isHidden);

    return !isDisabled;
  }
}
