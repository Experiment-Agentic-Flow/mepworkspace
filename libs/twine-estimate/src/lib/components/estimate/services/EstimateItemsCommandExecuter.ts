import { CommandExecuter } from "@hcworkspace/twine-libraries";
import { ViewState } from "../spreadsheet/view/ViewState";
import { ColumnInfo } from "../spreadsheet/field/ColumnInfo";
import { CommandState } from "@hcworkspace/twine-libraries"

export class EstimateItemsCommandNames {
    static get HideColumn(): string { return "estimateItems.HideColumn"; }
    static get RemoveColumn(): string { return "estimateItems.RemoveColumn"; }
    static get InsertColumnLeft(): string { return "estimateItems.InsertColumnLeft"; }
    static get InsertColumnRight(): string { return "estimateItems.InsertColumnRight"; }
    static get SortColumnAZ(): string { return "estimateItems.SortColumnAZ"; }
    static get SortColumnZA(): string { return "estimateItems.SortColumnZA"; }
    static get UnhideColumnLeft(): string { return "estimateItems.UnhideColumnLeft"; }
    static get UnhideColumnRight(): string { return "estimateItems.UnhideColumnRight"; }
}

export class EstimateItemsExecuter extends CommandExecuter {
    constructor(private _viewState: ViewState) {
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

    public executeSortColumnAZ(arg?: any): boolean {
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
    }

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
}
