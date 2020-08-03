import { CommandExecuter } from "@hcworkspace/twine-libraries";
import { ViewState } from "../spreadsheet/view/ViewState";
import { ColumnInfo } from "../spreadsheet/field/ColumnInfo";
import { CommandState } from "@hcworkspace/twine-libraries"
import { SpreadsheetClipboard } from "../spreadsheet-clipboard";
import { EstimateViewManager } from "../spreadsheet/data/EstimateViewManager";
import { EstimatingEntity } from '../spreadsheet/data/TwineRec';
import { Estimate } from "../spreadsheet/data/Estimate";
import { EstimateItem } from "../spreadsheet/data/EstimateItem";
import { ViewRec } from "../spreadsheet/view/ViewRec";
import { ViewRow, ViewGroupRow } from "../spreadsheet/view/ViewRow";
import { TypeId } from "../spreadsheet/data/TypeId";
import { EstimateDataSource } from "../spreadsheet/data/EstimateDataSource";

export class EstimateItemsCommandNames {
    static get HideColumn(): string { return "estimateItems.HideColumn"; }
    static get RemoveColumn(): string { return "estimateItems.RemoveColumn"; }
    static get InsertColumnLeft(): string { return "estimateItems.InsertColumnLeft"; }
    static get InsertColumnRight(): string { return "estimateItems.InsertColumnRight"; }
    // Uncomment when needed
    //static get SortColumnAZ(): string { return "estimateItems.SortColumnAZ"; }
    //static get SortColumnZA(): string { return "estimateItems.SortColumnZA"; }
    static get UnhideColumnLeft(): string { return "estimateItems.UnhideColumnLeft"; }
    static get UnhideColumnRight(): string { return "estimateItems.UnhideColumnRight"; }
    static get ClipboardDelete(): string { return "estimateItems.ClipboardDelete"; }
    static get ClipboardCopy(): string { return "estimateItems.ClipboardCopy"; }
    static get ClipboardPaste(): string { return "estimateItems.ClipboardPaste"; }    
}

export class EstimateItemsExecuter extends CommandExecuter {
    constructor(private _viewState: ViewState,
        private _clipboard: SpreadsheetClipboard) {
        super("estimateItems", EstimateItemsCommandNames);
    }

    public executeInsertColumnLeft(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.invokeColumnInsert(arg, false);
        return true;
    }

    public queryInsertColumnLeft(state: CommandState, arg?: any): boolean {
      return true;
    }

    public executeInsertColumnRight(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.invokeColumnInsert(arg, true);
        return true;
    }

    public queryInsertColumnRight(state: CommandState, arg?: any): boolean {
        return true;
    }

    public executeHideColumn(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.viewStateColumns.hideColumn(arg);
        return true;
    }

    public queryHideColumn(state: CommandState, arg?: any): boolean {
      let numberOfHiddenColumns = 0;
      this._viewState.columns.forEach(c => { if (c.hidden) numberOfHiddenColumns++ });

      let canHide = numberOfHiddenColumns+1 < this._viewState.columns.length;
      if (state)
        state.setState(false, false, ! canHide);  
        
      return canHide;
    }

    public executeRemoveColumn(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.viewStateColumns.removeColumn(arg);
        return true;
    }

    public queryRemoveColumn(state: CommandState, arg?: any): boolean {
      let numberOfHiddenColumns = 0;
      this._viewState.columns.forEach(c => { if (c.hidden) numberOfHiddenColumns++ });

      let canRemove = this._viewState.columns.length > 1 && numberOfHiddenColumns+1 < this._viewState.columns.length;
      if (state)
        state.setState(false, false, !canRemove);  
      
      return canRemove;
    }

    // TODO: Uncomment when ready to work
    /*public executeSortColumnAZ(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.viewStateColumns.sortColumnAscending(arg);
        return true;
    }

    public querySortColumnAZ(state: CommandState, arg?: any): boolean {
        return true;
    }

    public executeSortColumnZA(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.viewStateColumns.sortColumnDescending(arg);
        return true;
    }

    public querySortColumnZA(state: CommandState, arg?: any): boolean {
        return true;
    }*/

    public executeUnhideColumnLeft(arg?: any): boolean {
        if (typeof arg != "number")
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
        if (typeof arg != "number")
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

    public executeClipboardDelete(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.deleteSelection();
        return true;
    }

    public queryClipboardDelete(state: CommandState, arg?: any): boolean {
        return this._viewState.queryDeleteSelection();
    }

    public executeClipboardCopy(arg?: any): boolean {
        let actionCompleted = false;
        if (this._viewState.grid) {
            this._clipboard.entities.clear();
            let vrm = this._viewState.viewRecManager as EstimateViewManager;
            let estimate = vrm.viewRecParent as Estimate;

            let rows = this._viewState.grid.getSelectedRows();
            if (rows.length) {
                rows.forEach(row => {
                    if (!ViewRow.isDummyRow(row) && ! (row instanceof ViewGroupRow)) {
                        let entity = row.dataItem as EstimatingEntity;
        
                        if (entity.typeId == TypeId.EstimateItem) {
                            let newItem = new EstimateItem(estimate, "");

                            newItem.clone(entity as EstimateItem);

                            this._clipboard.entities.push(newItem);
                            actionCompleted = true;
                        }
                    }
                });
            } else {
                // No selected rows, but how about cells?
                // TODO: Finish
                //console.log("executeClipboardCopy", this._viewState.grid.getSelectedCells())
            }

            return actionCompleted;
        }
    }

    public queryClipboardCopy(state: CommandState, arg?: any): boolean {
        return true;
    }
  
    public executeClipboardPaste(arg?: any): boolean {
        let viewState = this._viewState;
        let itemsWereAdded = false;
        let firstId: string;
        let vrm = viewState.viewRecManager as EstimateViewManager;
        const estimateItems: EstimateItem[] = [];
        let estimate: Estimate;

       console.log("executeClipboardPaste start");
        this._clipboard.entities.forEach(entity => {
          if (!estimate)
              estimate = entity.estimate;

            const estimateItem = new EstimateItem(estimate, "");
            estimateItem.clone(entity as EstimateItem);
            estimateItem.estimate = estimate;
            estimateItem.estimateId = estimate.id;
            
            estimateItem.id = estimate.getNewRecordId();
            estimateItem.order = estimate.getNextEstimateItemOrder();
            estimateItems.push(estimateItem);

            if (firstId === undefined && estimateItem.id)
                firstId = estimateItem.id;
        });

        if (estimateItems.length) {
            EstimateDataSource.addEstimateItemsToEstimate(estimate, estimateItems);
            itemsWereAdded = true;

            if (vrm.estimateDataAccess) {
                try {
                    vrm.estimateDataAccess.batchAddBegin();

                    estimateItems.forEach(estimateItem => {
                        vrm.estimateDataAccess.addItem(estimateItem.typeId, estimate, estimateItem, "Paste");
                    });
                } finally {
                    vrm.estimateDataAccess.batchAddEnd();
                }
            }
        }

        if (itemsWereAdded) {
            viewState.gridDataHasChanged();

            // This will cause the new view to be built according to whatever the viewInfo says 
            viewState.refreshGrid((rows: ViewRow[]) => {
                if (firstId) {
                    // try to set the focus on the takeoff column of the first row that was added
                    // TODO: this needs work
                    let rowIndex = this._viewState.viewTable.getRowIndexFromId(firstId);

                    let colIndex = 0
                    for (let ix = 0; ix < viewState.columns.length; ++ix) {
                        if (viewState.columns[ix].fieldName == EstimateItem.nameof("takeoffQuantity")) {
                            colIndex = ix;
                            break;
                        }
                    }
        
                    if (rowIndex >= 0 && colIndex >= 0)
                        viewState.setSelection(rowIndex, colIndex);
                }
            });
        }

        return itemsWereAdded;
    }

    public queryClipboardPaste(state: CommandState, arg?: any): boolean {
        return this._clipboard.entities.length > 0;
    }
}
