import { CommandExecuter } from "@hcworkspace/twine-libraries";
import { ViewState } from "../view/ViewState";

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

        this._viewState.insertColumn(arg);
        return true;
    }

    public queryInsertColumnLeft(arg?: any): boolean {
        return true;
    }

    public executeInsertColumnRight(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.insertColumn(arg, 'right');
        return true;
    }

    public queryInsertColumnRight(arg?: any): boolean {
        return true;
    }

    public executeHideColumn(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.hideColumn(arg);
        return true;
    }

    public queryHideColumn(arg?: any): boolean {
        return true;
    }

    public executeRemoveColumn(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.removeColumn(arg);
        return true;
    }

    public queryRemoveColumn(arg?: any): boolean {
        return true;
    }

    public executeSortColumnAZ(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.sortColumn(arg);
        return true;
    }

    public querySortColumnAZ(arg?: any): boolean {
        return true;
    }

    public executeSortColumnZA(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.sortColumn(arg, false);
        return true;
    }

    public querySortColumnZA(arg?: any): boolean {
        return true;
    }

    public executeUnhideColumnLeft(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.unhideColumn(arg);
        return true;
    }

    public queryUnhideColumnLeft(arg?: any): boolean {
        return true;
    }

    public executeUnhideColumnRight(arg?: any): boolean {
        if (typeof arg != "number")
            arg = -1;

        this._viewState.unhideColumn(arg, 'right');
        return true;
    }

    public queryUnhideColumnRight(arg?: any): boolean {
        return true;
    }
}
