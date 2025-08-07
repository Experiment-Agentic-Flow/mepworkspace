
import { ConfirmModalData, SnackbarEntryActionType, SnackbarEntryMessageType, SnackbarService, ViewState } from "@hcworkspace/ecui/ui-common";
import { ViewTableRowsChangedReason } from "@hcworkspace/ecui/ui-common";
import { FieldPath, FormatParse, RepositoryById, TrackableChangeAddRecord, UndoRedoStack  } from "@hcworkspace/ecui/utils-common";
import { ChangeMethod, ChangeType, ColumnInfo, DataType } from "@hcworkspace/ecui/utils-common-model";
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from "@hcworkspace/ecui/ui-common";
import { CommandState, ViewRec } from "@hcworkspace/ecui/ui-common";
import { SpreadsheetClipboard, SpreadsheetClipboardCell } from '@hcworkspace/ecui/ui-common';
import { EstimatingEntity } from "../../../data/TwineRec";
import { TotalsPageRowItem, TotalsPageRowItemType } from "../../../data/totalspagerowitem";
import { EstimateViewRecManager } from "../../../data/EstimateViewRecManager";
import { Estimate } from "../../../data/Estimate";
import { TranslocoService } from "@jsverse/transloco";
import { ViewSelection } from '@hcworkspace/ecui/ui-common';
import { ModalAdapter } from "@hcworkspace/ecui/ui-common";
import { ToolbarHelper } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { TotalsPageItem } from "../../../data/totalspageitem";
import { Guid } from "guid-typescript";
import { RowCellCommandExecuter } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { SpreadsheetRowCellCommandNames } from "@hcworkspace/ecui/shared/spreadsheet/feature";

export class TotalsPageItemsSpreadsheetRowCellCommandExecuter extends RowCellCommandExecuter {
    private readonly _modalAdapters: ModalAdapter[];

    constructor(
      viewState: ViewState, clipboard: SpreadsheetClipboard, undoRedoStack: UndoRedoStack, snackbarService: SnackbarService, translation: TranslocoService, modalAdapters: ModalAdapter[]) {
        super("spreadsheetRowCell", SpreadsheetRowCellCommandNames, viewState, clipboard, undoRedoStack, snackbarService, translation);
        this.viewState = viewState;
        this._modalAdapters = modalAdapters;
        this.clipboard = clipboard;
        this.snackbarService = snackbarService;
        this.translation = translation;
    }

    public executeFilldown(arg?: any): boolean {
        if (! this.queryFilldown(undefined)) {
            return false;
        }

        this.viewState.filldown();        

        return true;
    }

    public queryFilldown(state: CommandState, arg?: any): boolean {
      let allow = this.viewState.queryFilldown(false);
      const rows = this.viewState.getSelectedRows();
      const columns = this.viewState.columns;
      const selection = this.viewState.getSelection().ranges[0];
      const fieldName = selection?.column1 > -1? columns[selection?.column1].fieldName : undefined;

      if (allow) {
          allow = fieldName === TotalsPageRowItem.nameof("percent") ||
              fieldName === TotalsPageRowItem.nameof("name") ||
              fieldName === TotalsPageRowItem.nameof("tag");
      }

      if (allow) {
          for (let ix = 0; ix < rows.length; ix++) {
              const tprowitem = rows[ix].dataItem as TotalsPageRowItem;
              const tpitem = tprowitem.totalsPageItem;
              // Excludes sub-total besides others
              allow = !!tpitem && !tpitem.isNetCosts && !tpitem.isGrandTotal;

              if(fieldName === TotalsPageRowItem.nameof("percent") || fieldName === TotalsPageRowItem.nameof("tag")){
                allow = !!tpitem && !tpitem.isNetCosts && !tpitem.isGrandTotal && !tpitem.isSubtotal && !tpitem.isSpacer;
              }

              if (!allow)
                  break;
          }
      }
      if (state)
          state.isDisabled = !allow;

      return allow;
    }

    public deleteRows(rows: ViewRow[]): RepositoryById<ViewRec> {
        // RepositoryById: we can add the same item multiple times to RepositoryById and it we will only get added once
        const repository = new RepositoryById<ViewRec>();
        rows = rows.filter(row => ViewRow.isDataItemRow(row));
        rows.forEach(row => {
            if (row.dataItem) {
                const viewRec = row.dataItem as ViewRec;
           
                if ( ! (row instanceof ViewGroupRow) && ! (row instanceof ViewGroupEndRow)) {

                    if (row.dataItem instanceof TotalsPageRowItem) {
                        if (row.dataItem.recordDeleteAllowed(ChangeMethod.RowDelete))
                            repository.add(viewRec);
                    }
                }
            }
        });
        return repository;
    }

    private getTotalsPageItemsInUse(rows: ViewRow[]): TotalsPageItem[] {
        const totalsPageItemsInUse: TotalsPageItem[] = [];
        const evrm = this.viewState.viewRecManager as EstimateViewRecManager;
        const estimate = evrm.estimate;        
        const totalsPageItems = estimate.totalsPageItems.getAll().filter(tp => tp.active && tp.isMarkup && tp.applyToMarkupsAndTotals && tp.applyToMarkupsAndTotals[0]);
        rows.forEach(row => {
           const totalsPageRowItemToRemove = row.dataItem as TotalsPageRowItem;
           const totalsPageItemToRemove = totalsPageRowItemToRemove.totalsPageItem ?? totalsPageItems.firstOrDefault(tpi => tpi.id === totalsPageRowItemToRemove.id);
            const isUsedBy = totalsPageItems.firstOrDefault(tpi => tpi.applyToMarkupsAndTotals[0] === totalsPageItemToRemove.id);
            if (isUsedBy && !totalsPageItemsInUse.firstOrDefault(tpi => tpi.id === totalsPageItemToRemove.id)) {
                totalsPageItemsInUse.push(totalsPageItemToRemove);
            }
        });

        return totalsPageItemsInUse;
    }

    private cleanupAfterDeleteOrCutRows(isCut: boolean, rows: ViewRow[]) {
        const evrm = this.viewState.viewRecManager as EstimateViewRecManager; 
        const estimate = evrm.estimate;              
        rows = rows.filter(row => ! ViewRow.isDummyRow(row));      

        if (rows.length == 0)
            return;

        if (rows[0].dataItem instanceof TotalsPageRowItem) {
            const totalsPageItemsInUse = this.getTotalsPageItemsInUse(rows);
            const totalsPageItems = estimate.totalsPageItems.getAll().filter(tp => tp.active && tp.isMarkup && tp.applyToMarkupsAndTotals && tp.applyToMarkupsAndTotals[0]); 
            totalsPageItems.forEach(tpi => {
                if (totalsPageItemsInUse.firstOrDefault(used => used.id == tpi.applyToMarkupsAndTotals[0])) {
                    evrm.fieldWasChanged(tpi, FieldPath.nameof<TotalsPageItem>("applyToMarkupsAndTotals"), [], ChangeMethod.ReferencedItemDeleted);
                    tpi.applyToMarkupsAndTotals = [];
                }
            });
        }
    }

    private showDeleteOrCutConfirmation(isCut: boolean, selection: ViewSelection): boolean {
        const modalAdapter = this._modalAdapters?.firstOrDefault(mw => mw.id == "totalsPage");

        if (modalAdapter && selection.isRowSelection) {
            const rows = this.viewState.getSelectedRows().filter(row => ! ViewRow.isDummyRow(row));
            if (rows.length && rows[0].dataItem instanceof TotalsPageRowItem) {
                const confirmRowCount = this.getTotalsPageItemsInUse(rows).length;
                
                if (confirmRowCount > 0) {
                    const data = new ConfirmModalData();
                    const prefix = "estimates.estimate.manageTotalsPage.modalPopup.";
                    data.width = '500px';   

                    data.title = this.translation.translate(prefix + (isCut ? "cutConfirmationTitle" : "deleteConfirmationTitle"));
                    if(confirmRowCount > 1) {
                      data.paragraphs = [this.translation.translate(prefix + (isCut ? "cutConfirmationDescriptionInUseMultiple" : "deleteConfirmationDescriptionInUseMultiple"))];
                    } else {
                      data.paragraphs = [this.translation.translate(prefix + (isCut ? "cutConfirmationDescriptionInUse" : "deleteConfirmationDescriptionInUse"))];
                    }

                    data.confirmText = '';
                    data.cancelText = this.translation.translate("cancel");
                    data.okText = this.translation.translate(isCut ? "cut" : "delete");

                    if (isCut)
                        modalAdapter.confirmClicked = () => setTimeout(() => this.executeClipboardCut("noConfirm"));
                    else
                        modalAdapter.confirmClicked = () => setTimeout(() => this.executeDelete("noConfirm"));
                    
                    modalAdapter.init(data);
                    modalAdapter.show();
                    return true;
                }
            }
        }

        return false;
    }

    public executeDelete(arg?: any): boolean {
        //For multiselect, delete key is working when delete icon is in disabled state too
        //so checking condition in spreadsheet
        if (this.queryDelete(undefined, arg)) {
            const selection = this.viewState.getSelection();

            if (arg !== "noConfirm") {
                if (this.showDeleteOrCutConfirmation(false, selection))
                    return;
            }
          
            if (selection.isRowSelection) {
                const ids = [];
                const rows = this.viewState.getSelectedRows();
                const repository = this.deleteRows(rows);

                try {
                    this.cleanupAfterDeleteOrCutRows(false, rows);//3773
                    this.viewState.viewRecManager.batchChangeBegin(ChangeType.Delete, ChangeMethod.RowDelete);
                    repository.forEach(viewRec => {
                        ids.push(viewRec.id);
                        this.viewState.viewRecManager.rowWasDeleted(viewRec, ChangeMethod.RowDelete);
                    });                    
                } finally {
                    this.doBatchEndClipboardDelete(ChangeMethod.RowDelete);
                }

                this.viewState.removeGridRowsByIds(ids);
               // this.cleanupAfterDeleteOrCutRows(false, rows);
            } else {
                this.viewState.deleteSelection();
            }
        }

        return true;
    }

    doBatchEndClipboardDelete(changeMethod: ChangeMethod ) {
        const deleteWasCut: boolean = (changeMethod === ChangeMethod.RowCut);
        this.viewState.viewRecManager.batchChangeEnd(ChangeType.Delete, changeMethod, (count: number) => this.batchDeleteCompleted(count, deleteWasCut));
    }

    batchDeleteCompleted(count: number, deleteWasCut: boolean) {
        if (!deleteWasCut) {
            console.log("DEV TODO: removeApplyToMark. 2 ways of delete: Trashcan or More.Delete, each w/ different impl., hence the former not calling removeApplyToMark")
        }
        if (this.snackbarService && !deleteWasCut) {
            const message = this.translation.translate<string>("estimates.snackbar.totalsPageItemDeletedSuccess", { value: count });
            this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
        }
    }

    batchAddCompleted(count: number) {
        if (this.snackbarService) {
            const message = this.translation.translate<string>("estimates.snackbar.totalsPageItemAddedSuccess", { value: count });        
            this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Success, message, SnackbarEntryActionType.None);
        }
    }


    public queryDelete(state: CommandState, arg?: any): boolean {
        let canDelete = false;
        const selection = this.viewState.getSelection();
        if (selection.isRowSelection) {
            const rows = this.viewState.getSelectedRows().filter(row => ! ViewRow.isDummyRow(row));
            canDelete = rows.length > 0;
            if (canDelete) {
                const row = rows[0];
                if (row.dataItem instanceof TotalsPageRowItem) { //pre-flight check: don't do this loop unless in Totals View
                    rows.forEach(row => {
                        const tpRowItem = row.dataItem as TotalsPageRowItem;
                        if (canDelete) {
                            canDelete = tpRowItem.recordDeleteAllowed(ChangeMethod.RowDelete);
                        }
                    });
                }
            }
        } else if (selection.isSingleCell) {
            const cells = this.viewState.getSelectedCellIndexes();
            // Select a cell and double click a row header then cells will be undef
            if (! cells || ! cells.length || ! cells[0]) {
              return canDelete;
            }

            // isSingleCell means cells.length === 1
            const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
            canDelete = (row && ! ViewRow.isDummyRow(row));
            if (canDelete) {
                const column = this.viewState?.columns[cells[0].colIndex];
                const tpRowItem = row.dataItem as TotalsPageRowItem;
                canDelete = tpRowItem.fieldChangeAllowed(column.fieldName, ChangeMethod.CellDelete);
            }
        }

        if (state)
            state.isDisabled = ! canDelete;

        return canDelete;
    }

    public queryClipboardCut(state: CommandState, arg?: any): boolean {
        let canCut = false;
        const selection = this.viewState.getSelection();
        if (selection.isRowSelection) {
            const rows = this.viewState.getSelectedRows().filter(row => ! ViewRow.isDummyRow(row));

            if (state) {
              ToolbarHelper.updateRowOverrides(this.translation, state, rows.length <= 1);
            }

            canCut = rows.length > 0;
            if (canCut) {
                const row = rows[0];
                if (row.dataItem instanceof TotalsPageRowItem) { //pre-flight check: don't do this loop unless in Totals View
                    rows.forEach(row => {
                        const tpRowItem = row.dataItem as TotalsPageRowItem;
                        if (canCut) {
                            canCut = tpRowItem.recordDeleteAllowed(ChangeMethod.RowCut);
                        }
                    });
                }
            }
        } else if (selection.isSingleCell) {
            const cells = this.viewState.getSelectedCellIndexes();

            // Select a cell and double click a row header then cells will be undef
            if (! cells || ! cells.length || ! cells[0]) {
              return canCut;
            }

            if (state) {
              ToolbarHelper.updateCellOverrides(this.translation, state, cells.length <= 1);
            }

            const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
            canCut = (row && ! ViewRow.isDummyRow(row));
            if (canCut && (row.dataItem instanceof TotalsPageRowItem)) {
                const column = this.viewState?.columns[cells[0].colIndex];
                const tpRowItem = row.dataItem as TotalsPageRowItem;
                canCut = tpRowItem.fieldChangeAllowed(column.fieldName, ChangeMethod.CellDelete);
            }
        }

        if (state)
            state.isDisabled = ! canCut;      

        return canCut;
    }

    public executeClipboardCut(arg?: any): boolean {
        let actionCompleted = false;
        // It must be set (to reduce UT setup)
        //if (this.viewState) 
        {
            const selection = this.viewState.getSelection();

            if (arg != "noConfirm") {
                if (this.showDeleteOrCutConfirmation(true, selection))
                    return;
            }

            if (selection.isRowSelection) {
                const rows = this.viewState.getSelectedRows().filter(row => ! ViewRow.isDummyRow(row));
                if (this.doClipboardCopyRows(this.clipboard, rows)){
                    const ids = [];
                    const rows = this.viewState.getSelectedRows();
                    const repository = this.deleteRows(rows);
                    actionCompleted = true;
                    try {
                        this.cleanupAfterDeleteOrCutRows(true, rows);
                        this.viewState.viewRecManager.batchChangeBegin(ChangeType.Delete, ChangeMethod.RowCut);
                        repository.forEach(viewRec => {
                            ids.push(viewRec.id);
                            this.viewState.viewRecManager.rowWasDeleted(viewRec, ChangeMethod.RowCut);
                        });
                    } finally {
                        this.doBatchEndClipboardDelete(ChangeMethod.RowCut);
                    }
        
                    this.viewState.removeGridRowsByIds(ids);
                  //  this.cleanupAfterDeleteOrCutRows(true, rows);
                }
            } else if (selection.isSingleCell) {
                const cells = this.viewState.getSelectedCellIndexes();
                if(this.doClipboardCopyCells(this.clipboard, this.viewState, cells)){
                    actionCompleted = true;
                    this.viewState.deleteSelection();
                }
            }

            if (actionCompleted) {
                const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
                this.clipboard.viewRecParent = vrm.viewRecParent;
            }
        }

        return actionCompleted;
    }

    public executeClipboardCopy(arg?: any): boolean {
        let actionCompleted = false;
        // It must be set (to reduce UT setup)
        //if (this.viewState) 
        {
            const selection = this.viewState.getSelection();

            if (selection.isRowSelection) {
                const rows = this.viewState.getSelectedRows().filter(row => ! ViewRow.isDummyRow(row));
                actionCompleted = this.doClipboardCopyRows(this.clipboard, rows);
            } else if (selection.isCellOrCellsSelection) {
                const cells = this.viewState.getSelectedCellIndexes();
                actionCompleted = this.doClipboardCopyCells(this.clipboard, this.viewState, cells);
            }

            if (actionCompleted) {
                const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
                this.clipboard.viewRecParent = vrm.viewRecParent;
            }
        }

        return actionCompleted;
    }

    public doClipboardCopyRows(clipboard: SpreadsheetClipboard, rows: ViewRow[]): boolean {
        let actionCompleted = false;
        clipboard.clear();
        const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
        const estimate = vrm.viewRecParent as Estimate;
        let allItems: TotalsPageItem[];

        if (estimate)
            allItems = estimate.totalsPageItems.getAll().sort((a,b) => a.order - b.order);

        rows = rows.filter(row => ! ViewRow.isDummyRow(row));
        if (rows.length) {
            try {
              this.clipboard.startClipboardChange();
              rows.forEach((row,index) => {
                  // don't copy any grouping rows
                  let copyThisRow = ! ((row instanceof ViewGroupRow) || (row instanceof ViewGroupEndRow));

                  // copy only certain rows on totals page
                  if (copyThisRow && row.dataItem && (row.dataItem instanceof TotalsPageRowItem)) {
                      const tprowitem = row.dataItem as TotalsPageRowItem;
                      copyThisRow = tprowitem.type != TotalsPageRowItemType.CostType && 
                                      !tprowitem.isNetCosts && 
                                      !tprowitem.isGrandTotal;
                  }

                  let entity = row.dataItem as EstimatingEntity;

                  if (copyThisRow) {
                      if (entity instanceof TotalsPageRowItem) {
                          const clonedCopy = entity.clone();
                          entity = clonedCopy;
                      } 

                      let asText = [];
                      this.viewState.columns.forEach(col => {
                        asText.push(this.viewState.getFormattedGridText(row, col));
                      });
                      
                      clipboard.addRow(SpreadsheetClipboard.createRowDataEntry(row.index, entity, asText.join("\t")));
                      actionCompleted = true;
                  }
              });
            } finally {
              this.clipboard.endClipboardChange();
            }
        }

        return actionCompleted;
    }

    public doClipboardCopyCells(clipboard: SpreadsheetClipboard, viewState: ViewState, cells: {rowIndex: number; colIndex: number}[]): boolean {
        let actionCompleted = false;
        clipboard.clear();
        if (cells.length) {
          try {
            this.clipboard.startClipboardChange();

            cells.forEach(cell => {
                const row = viewState.getRowAtIndex(cell.rowIndex);
                if (row && ! ViewRow.isDummyRow(row) && cell.colIndex < viewState.columns.length) {
                    const columnInfo = viewState.columns[cell.colIndex];
                    const dataType = columnInfo.dataType;
                    const fieldName = columnInfo.fieldName;
                    const textValue = this.viewState.getFormattedGridText(row, columnInfo);
                    let value = viewState.getFieldValue(row.dataItem as object, fieldName);
                    const entry = SpreadsheetClipboard.createCellDataEntry(cell.rowIndex, cell.colIndex, fieldName, dataType, value, textValue);
                    //entry.cellData.actualValue = value;
                    //entry.cellData.displayValue = value;
                    actionCompleted = true;
                    clipboard.addCell(entry);
                    }
            });
          } finally {
            this.clipboard.endClipboardChange();
          }
        }

        return actionCompleted;
    }

    public queryClipboardCopy(state: CommandState, arg?: any): boolean {
        let canCopy = false;
        const selection = this.viewState.getSelection();
        if (selection.isRowSelection) {
            const rows = this.viewState.getSelectedRows().filter(row => ViewRow.isDataItemRow(row));

            if (rows) {
                if (state) {
                    ToolbarHelper.updateRowOverrides(this.translation, state, rows.length <= 1);
                }

                canCopy = rows.length > 0;
                if (canCopy) {
                    const row = rows[0];
                    if (row.dataItem instanceof TotalsPageRowItem) { //pre-flight check: don't do this loop unless in Totals View
                        rows.forEach(row => {
                            const tpRowItem = row.dataItem as TotalsPageRowItem;
                            if (canCopy) {
                                canCopy = tpRowItem.id &&
                                    tpRowItem.type !== TotalsPageRowItemType.CostType &&
                                    !tpRowItem.isNetCosts &&
                                    !tpRowItem.isGrandTotal;
                            }
                        });
                    }
                }
            }
          } else if (selection.isSingleCell) {
            const cells = this.viewState.getSelectedCellIndexes();
            // Select a cell and double click a row header then cells will be undef
            if (! cells || ! cells.length || ! cells[0]) {
              return canCopy;
            }

            if (state) {
              ToolbarHelper.updateCellOverrides(this.translation, state, cells.length <= 1);
            }
            
            const row = this.viewState.viewTable.getRowByIndex(cells[0].rowIndex);
            // row is undef when clicking the blank row (not padding ones)
            if (row) {
                const column = this.viewState?.columns[cells[0].colIndex];
                const tpRow = row.dataItem as TotalsPageRowItem;
                // Sometimes dataItem is EstimateItem
                if (row.dataItem instanceof TotalsPageRowItem)
                canCopy = (row && ! ViewRow.isDummyRow(row) && tpRow.type !== TotalsPageRowItemType.CostType && tpRow.canCopyCell(column.fieldName));
            }
        }

        if (state)
            state.isDisabled = ! canCopy;      
        
        return canCopy;
    }

    private prepareTotalsPageItemsToPaste(estimate: Estimate, clipboardTotalsPageRowItems: TotalsPageRowItem[]): TotalsPageItem[] {
        const totalsPageItems: TotalsPageItem[] = [];
        const rowItemsToPaste = clipboardTotalsPageRowItems.sort((a,b) => a.order - b.order);
        const nItems = rowItemsToPaste.length;
        if (! nItems)
            return totalsPageItems;

        const allItems = estimate.totalsPageItems.getAll().sort((a,b) => a.order - b.order);

        //behave like paste insert
        const ranges = this.viewState.getSelection().ranges;
        const range = ranges[0];
        const row = this.viewState.viewTable.getRowByIndex(range.row1);
        const selectedItem = row.dataItem as TotalsPageRowItem;

        let ixFirstPastedItem = allItems.findIndex( i => i.id == selectedItem.id);
        if (ixFirstPastedItem <= 0)
            ixFirstPastedItem = 1;
        let ixItemAbove = ixFirstPastedItem - 1;
        let orderAbove = allItems[ixItemAbove].order;
        let orderInsert = allItems[ixFirstPastedItem].order;
        let ixClipboardItem = 0;
        let diff = orderInsert - orderAbove;
        let step = diff / (nItems + 1);

        rowItemsToPaste.forEach( rowItem => {
            let item = allItems.find( i => i.id == rowItem.id);
            if (!item) {
                item = rowItem.totalsPageItem; //set by doClipboardCopyRows
            }

            if (item) {
                const tpItem = item.clone();
                tpItem.id = Guid.create().toString();
                tpItem.order = orderAbove + (ixClipboardItem + 1) * step;

                totalsPageItems.push(tpItem);
                ++ixClipboardItem;
            }
        });

        return totalsPageItems;
    }

    public executeClipboardPaste(arg?: any): boolean {
        const viewState = this.viewState;
        const vrm = viewState.viewRecManager as EstimateViewRecManager;
        let pasteCompleted = false;
        let calculateTotalsPage = false;
        let firstId: string;
        let estimate: Estimate;

        const estimateDest = vrm.viewRecParent as Estimate;
        //const estimateSource = this.clipboard.viewRecParent as Estimate;

        // MEPTW-3183
        estimate = estimateDest;
        // if (estimateDest.id !== estimateSource.id) {
        //   // pasting item to the different estimate
        //    estimate = estimateDest;
        // } else {
        //   // pasting item to the same estimate
        //    estimate = estimateSource;
        // }

        if (this.clipboard.containsRowData) {
            let itemsWereAdded = false;
            const clipRows = this.clipboard.getRows();
            if (clipRows[0].entity instanceof TotalsPageRowItem) {
                const clipboardTotalsPageRowItems = clipRows.map(row => row.entity as TotalsPageRowItem);
                const totalsPageItems = this.prepareTotalsPageItemsToPaste(estimate, clipboardTotalsPageRowItems);
                if (totalsPageItems.length) {
                    firstId = totalsPageItems[0].id;
                    try {
                        this.undoRedoStack.startBlock(vrm.uiContext, ChangeType.Add, ChangeMethod.RowPaste);
                        totalsPageItems.forEach(tpItem => {
                          vrm.estimateDataAccess.addItem(tpItem.typeId, tpItem, ChangeMethod.RowPaste);
                          const trackableChangeAdd = new TrackableChangeAddRecord(tpItem, ChangeMethod.RowPaste);
                          vrm.trackableChangeHappened(trackableChangeAdd);

                          this.undoRedoStack.addChange(trackableChangeAdd, vrm.uiContext);                                         
                          itemsWereAdded = true;
                          pasteCompleted = true;
                        });
                    } catch (ex) {

                    } finally {
                      this.undoRedoStack.endBlock();
                    }

                    if (itemsWereAdded) {
                        viewState.gridDataHasChanged();

                        // This will cause the new view to be built according to whatever the viewInfo says
                        viewState.refreshGrid(ViewTableRowsChangedReason.rows, (rows: ViewRow[]) => {
                            if (firstId) {
                                this.viewState.setSelectionByRowIdAndFieldName(firstId, TotalsPageItem.nameof("name"));
                            }
                        });
                    }
                }
            }

            if (pasteCompleted)
                calculateTotalsPage = true;
        } else if (this.clipboard.containsCellData) {
            const cells = this.clipboard.getCells();
            if (cells.length === 1) {
                const entry = cells[0];
                const selection = this.viewState.getSelection();

                if (selection.isSingleCell) {
                    if (typeof entry.value !== "object" || entry.value instanceof Date)
                        pasteCompleted = this.checkAndPasteValueToCell(estimate, entry);
                    //}
                }
            }
        }
        else if (this.clipboard.containsRawText) {
            pasteCompleted = this.checkAndPasteValueToCell(estimate, this.clipboard.clipboardRawTextEntry);
        }

        if (calculateTotalsPage) {
            const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
            vrm.calculateTotalsPage();
        }

        return pasteCompleted;
    }

    public checkAndPasteValueToCell(estimate :Estimate, entryOrString: SpreadsheetClipboardCell | string): boolean{
        const selection = this.viewState.getSelection();
        const row = this.viewState.getRowAtIndex(selection.ranges[0].row1);

        if ( ! ViewRow.isDataItemRow(row))
            return false;

        const range = selection.ranges[0];
        if ( ! range)
            return false;

        const entity = row.dataItem as EstimatingEntity;
        const columnInfo = this.viewState.columns[selection.ranges[0].column1];
        let entry: SpreadsheetClipboardCell;

        if (typeof entryOrString === "string"){
          let value: string | number | boolean | Date = entryOrString;
          if (columnInfo.dataType == DataType.Number)
            value = FormatParse.parseFloatFromFormat(entryOrString, columnInfo.format);
          else if (columnInfo.dataType == DataType.Date)
            value = FormatParse.parseDate(entryOrString, columnInfo.format);
          else if (columnInfo.dataType == DataType.Boolean)
            value = FormatParse.parseBoolean(entryOrString, columnInfo.format);

          entry = SpreadsheetClipboard.createCellDataEntry(selection.ranges[0].row1,selection.ranges[0].column1, columnInfo.fieldName, columnInfo.dataType, value, entryOrString);
        } else {
          entry = entryOrString;
        }

        if (ViewRow.isDataItemRow(row) && entry.columnIndex < this.viewState.columns.length) {
            if (columnInfo && columnInfo.dataType === entry.dataType) {
              const allowPaste = entity.fieldChangeAllowed(columnInfo.fieldName,  ChangeMethod.CellPaste);

              if (allowPaste) {
                // applyUserChange will call fieldWasChanged which will decide if calculateTotalsPage is needed
                this.viewState.applyUserChange(entity, columnInfo.fieldName, entry.value, ChangeMethod.CellPaste);
                return true;
              }
            }
          }
          return false;
    }

    canPasteEntity(entity: EstimatingEntity, viewRecTypeId: string): boolean {
      if (!(entity instanceof EstimatingEntity) || viewRecTypeId !== entity.typeId)
          return false;
      return true;
    }


    public queryClipboardPaste(state: CommandState, arg?: any): boolean {

        // assume disabled
        if (state)
            state.isDisabled = true;      

        if (this.clipboard.isEmpty)
            return false;
        
        let canPaste = false;
        const viewState = this.viewState;
        const selection = viewState.getSelection();
        const range = selection.ranges[0];

        if ( ! range)
            return false;

        const col = viewState.getColumnAtIndex(range.column1);
        const row = viewState.getRowAtIndex(range.row1);
        let entityItem : EstimatingEntity;
        
        if (this.clipboard.containsRowData) {
            // pasting rows
            const vrm = this.viewState.viewRecManager as EstimateViewRecManager;
            const estimate = vrm.viewRecParent as Estimate;
            const rows = this.clipboard.getRows();
            if (state) {
              ToolbarHelper.updateRowOverrides(this.translation, state, rows.length <= 1);
            }

            const entity = rows[0].entity as EstimatingEntity;
            if(entityItem instanceof TotalsPageRowItem){
                entityItem = entityItem.totalsPageItem;
            }
            canPaste = this.canPasteEntity(entity, vrm.viewRecTypeId);
            // commented below lines: If the clipboard have rows in it, Paste Row should be enabled on all the rows and cells in Totals Page.
            // if (canPaste) {
            //     const rows = this.viewState.getSelectedRows();
            //     const row = rows.length === 1 ? rows[0] : undefined;
            //     if (row  && row.dataItem instanceof TotalsPageRowItem) { //pre-flight check: don't do this loop unless in Totals View
            //         const tpRowItem = row.dataItem as TotalsPageRowItem;
            //         let allItems = estimate.totalsPageItems.getAll().sort((a,b) => a.order - b.order);
            //         if (allItems){
            //             entityItem = allItems.find( i => i.id == tpRowItem.id);
            //             if(entityItem instanceof TotalsPageRowItem){
            //               entityItem = entityItem.totalsPageItem;
            //             }
            //         }

            //         canPaste = tpRowItem.type != TotalsPageRowItemType.CostType && 
            //                    !tpRowItem.isNetCosts;
            //     }
            // }
        } else if (this.clipboard.containsCellData) {
            const cells = this.clipboard.getCells();
            // Select a cell and double click a row header then cells will be undef
            if (!cells) 
                return canPaste;
            
            if (state) {
              ToolbarHelper.updateCellOverrides(this.translation, state, cells.length <= 1);
            }

            if (cells.length === 1) {
                const copiedCell = cells[0];
                const column = this.viewState?.columns[cells[0].columnIndex];

                canPaste = ViewRow.isDataItemRow(row) 
                            && selection.isSingleCell 
                            && range.column1 != -1 
                            && col.dataType === copiedCell.dataType;
                            //&& (copiedCell.fieldName === TotalsPageRowItem.nameof("name") && col.fieldName !== "tag");
                if (canPaste && (row.dataItem instanceof TotalsPageRowItem)) {
                    const tpRowItem = row.dataItem as TotalsPageRowItem;
                    
                    canPaste = tpRowItem.fieldChangeAllowed(col.fieldName, ChangeMethod.CellPaste);
                }
            }
        }
        else if (this.clipboard.containsRawText) {         
            if(selection.isSingleCell && ViewRow.isDataItemRow(row)){
                const tpRowItem = row.dataItem as TotalsPageRowItem;
                canPaste = tpRowItem.fieldChangeAllowed(col.fieldName, ChangeMethod.CellPaste);
                if(canPaste){
                    canPaste = this.canPasteRawTextClipboardValue(col, row);
                }
            }
        }

        if (state)
            state.isDisabled = ! canPaste;      

        return canPaste;
    }

    public canPasteRawTextClipboardValue(column: ColumnInfo, row: ViewRow): boolean{
        const text = this.clipboard.clipboardRawTextEntry;
        let canPaste: boolean;
        if (column?.dataType === DataType.Number){
          const parsedValue  = FormatParse.parseFloatFromFormat(text, column.format, true);
          canPaste = ! isNaN(parsedValue);
        }
        else if(column?.dataType === DataType.String){
            canPaste = true;
        }
        else if(column?.dataType === DataType.Boolean){
            canPaste = (text === JSON.stringify(true) || text === JSON.stringify(false)) ? true: false;
        }
        
        return canPaste;
    }

    // Not supported at the moment, but we could if we wanted.  Easier for users to just use Manage Totals Page panel to reorder. 
    public executeClipboardPasteInsert(arg?: any): boolean {
      return false;
    }
    public queryClipboardPasteInsert(state: CommandState, arg?: any): boolean {
        if (state) {
          state.isDisabled = true;
          state.isHidden = true;
        }
        return false;
    }

    public queryRepriceEstimateItem(state: CommandState, arg?: any): boolean {
        if (state) {
            state.isDisabled = true;
            state.isHidden = true;
          }
        return false;
    }

    public executeRepriceEstimateItem(arg?: any): boolean {
         return false;
    }
    public queryRepriceCostLibraryItem(state: CommandState, arg?: any): boolean {
        if (state) {
            state.isDisabled = true;
            state.isHidden = true;
          }
        return false;
    }

    public executeRepriceCostLibraryItem(arg?: any): boolean {
        return false;
    }
    
    // This will satisfy SpreadsheetRowCellCommandExecuter.  We might never implement ModifyCells here, but we could.  
    public executeModifyCells(arg?: any): boolean {
        return false;
    }

    // This will satisfy SpreadsheetRowCellCommandExecuter.  We might never implement ModifyCells here, but we could.  
    public queryModifyCells(state: CommandState | undefined, arg?: any): boolean {
        if (state) {
            state.isDisabled = true;
            state.isHidden = true;
        }

        return false;
    }
}
