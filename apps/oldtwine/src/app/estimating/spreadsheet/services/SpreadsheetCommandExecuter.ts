import { SpreadsheetComponent } from '../components/SpreadsheetComponent'
import { CommandExecuter} from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/CommandExecuter'
import { CommandState } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter'
import { Estimate } from '../data/Estimate'
import { EstimatingEntity } from '../data/EstRec'
import { EstimateItem } from '../data/EstimateItem'
import { PassTable } from '../data/PassTable'
import { PassTableRow } from '../data/PassTableRow'
import { WbsType } from '../data/WbsType'
import { WbsItem } from '../data/WbsItem'
import { CostItem } from '../data/CostItem'
import { CostType } from '../data/CostType'
import { Formula } from '../data/Formula'
import { FormulaVariable } from '../data/FormulaVariable'


export class SpreadsheetCommandNames  {
    static get HideColumn(): string { return "spreadsheet.HideColumn"; }
    static get UnhideColumnLeft(): string { return "spreadsheet.UnhideColumnLeft"; }
    static get UnhideColumnRight(): string { return "spreadsheet.UnhideColumnRight"; }
    static get UnhideSelectedColumns(): string { return "spreadsheet.UnhideSelectedColumns"; }
    static get RemoveColumn(): string { return "spreadsheet.RemoveColumn"; }
    static get SetFrozenColumn(): string { return "spreadsheet.SetFrozenColumn"; }
    static get InsertColumnRight(): string { return "spreadsheet.InsertColumnRight"; }
    static get InsertColumnLeft(): string { return "spreadsheet.InsertColumnLeft"; }
    static get DeleteRow(): string { return "spreadsheet.DeleteRow"; }
    static get IncrementCell(): string { return "spreadsheet.IncrementCell"; }
    static get DecrementCell(): string { return "spreadsheet.DecrementCell"; }
    static get CutSelection(): string { return "spreadsheet.CutSelection"; }
    static get CopySelection(): string { return "spreadsheet.CopySelection"; }
    static get PasteSelection(): string { return "spreadsheet.PasteSelection"; }
    static get AddNewItem(): string { return "spreadsheet.AddNewItem"; }
    static get RefreshGrid(): string { return "spreadsheet.RefreshGrid"; }
    static get ShowTakeoffCalculator(): string { return "spreadsheet.ShowTakeoffCalculator"; }
}

export class SpreadsheetCommandExecuter extends CommandExecuter {
    constructor(
        private _spreadsheetComponent: SpreadsheetComponent) {
        super("spreadsheet", SpreadsheetCommandNames);
    }

    public queryHideColumn(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return ! isDisabled;
    }

    public executeHideColumn(arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = !this.queryHideColumn(undefined, arg);

        if (isDisabled)
            return false;

        if (typeof arg != "number")
            arg = -1;

        // TODO remove
        // lets always hide based on selecion
        //arg = -1;

        let newSelectedColumn = viewState.hideColumn(arg);
        if (newSelectedColumn >= 0 && newSelectedColumn < viewState.columns.length) {
            this._spreadsheetComponent.selectColumn(newSelectedColumn);
        }

        return true;
    }

    public queryUnhideColumnLeft(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return ! isDisabled;
    }

    public executeUnhideColumnLeft(arg: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = !this.queryHideColumn(undefined, arg);

        if (isDisabled)
            return false;

        if (typeof arg != "number")
            arg = -1;

        viewState.unhideColumnToTheLeft(arg);
        return true;
    }

    public queryUnhideColumnRight(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return ! isDisabled;
    }

    public executeUnhideColumnRight(arg: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = !this.queryHideColumn(undefined, arg);

        if (isDisabled)
            return false;

        if (typeof arg != "number")
            arg = -1;

        viewState.unhideColumnToTheRight(arg);
        return true;
    }


    public queryUnhideSelectedColumns(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return ! isDisabled;
    }

    public executeUnhideSelectedColumns(arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = ! this.queryUnhideSelectedColumns(undefined, arg);

        if (isDisabled)
            return false;

        viewState.unhideColumnsInSelection();
        return true;
    }

    public queryRemoveColumn(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return ! isDisabled;
    }

    public executeRemoveColumn(arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = !this.queryRemoveColumn(undefined, arg);

        if (isDisabled)
            return false;

        if (typeof arg != "number")
            arg = -1;

        viewState.removeColumn(arg);
        return true;
    }

    public queryRemoveColumns(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return ! isDisabled;
    }

    public executeRemoveColumns(arg?: any): boolean {
        let isDisabled = !this.queryRemoveColumns(undefined, arg);
        let viewState = this._spreadsheetComponent.viewState;

        if (isDisabled)
            return false;

        if (typeof arg != "number")
            arg = -1;

        let newSelectedColumn = viewState.removeColumn(arg);
        if (newSelectedColumn >= 0 && newSelectedColumn < viewState.columns.length) {
            this._spreadsheetComponent.selectColumn(newSelectedColumn);
        }

        return true;
    }

    public querySetFrozenColumn(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;
        let columns = viewState.columns;
        let frozenColumnIndex = viewState.frozenColumnIndex;
        let fieldNameToFreezeAt = typeof arg == "number" && arg >= 0 && arg < columns.length ? columns[arg].fieldName : "";
        let fieldNameCurrentlyFrozenAt = frozenColumnIndex > 0 && frozenColumnIndex < columns.length ? columns[frozenColumnIndex - 1].fieldName : "";

        if (commandState)
            commandState.setState(isDisabled, fieldNameToFreezeAt == fieldNameCurrentlyFrozenAt);

        return !isDisabled;
    }

    public executeSetFrozenColumn(arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;
        let columns = viewState.columns;
        let frozenColumnIndex = viewState.frozenColumnIndex;
        let fieldNameToFreezeAt = typeof arg == "number" && arg >= 0 && arg < columns.length ? columns[arg].fieldName : "";
        let fieldNameCurrentlyFrozenAt = frozenColumnIndex > 0 && frozenColumnIndex < columns.length ? columns[frozenColumnIndex - 1].fieldName : "";

        if (isDisabled)
            return false;

        let viewInfo = viewState.getViewInfo();

        if (fieldNameToFreezeAt == fieldNameCurrentlyFrozenAt) {
            viewState.frozenColumnIndex = 0;
            viewInfo.freezeColumnsFieldName = "";
        }
        else if (fieldNameToFreezeAt) {
            viewState.frozenColumnIndex = arg + 1;
            viewInfo.freezeColumnsFieldName = fieldNameToFreezeAt;
        }

        return true;
    }

    public executeInsertColumnLeft(arg?: any): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;
        let colNumber: number;

        if (typeof arg != "number") {
            let cols = this._spreadsheetComponent.viewState.getSelectedColumnIndexes();
            if (cols && cols.length)
                colNumber = cols[0];
            else
                colNumber = 0;
        } else
            colNumber = arg;

        if (!isDisabled)
            this._spreadsheetComponent.insertColumnMenu.showToLeftByIndex(colNumber);

        return true;
    }

    public queryInsertColumnLeft(commandState?: CommandState, arg?: any): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    executeInsertColumnRight(arg?: any): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;

        let colNumber: number;

        if (typeof arg != "number") {
            let cols = this._spreadsheetComponent.viewState.getSelectedColumnIndexes();
            if (cols && cols.length)
                colNumber = cols[0];
            else
                colNumber = 0;
        } else
            colNumber = arg;

        if (!isDisabled)
            this._spreadsheetComponent.insertColumnMenu.showToRightByIndex(colNumber);

        return true;
    }

    public queryInsertColumnRight(commandState?: CommandState, arg?: any): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    public executeDeleteRow(arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = ! this.queryDeleteRow();

        if (!isDisabled) {
            let rows = viewState.getSelectedRowIndexes();
            if (rows.length) {
                rows.sort();
                let firstRowIndex = rows[0];
                rows.forEach(row => {
                    let item = viewState.viewTable.getViewRecByIndex(row);
                    if (item && item.groupType == 0) {
                        this._spreadsheetComponent.deleteItem(item);
                    }
                });

                this._spreadsheetComponent.selectRow(firstRowIndex);
            }
        }

        return true;
   }

    public queryDeleteRow(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (!isDisabled) {
            let rows = viewState.getSelectedRowIndexes();
            rows.forEach(row => {
                let item = viewState.viewTable.getViewRecByIndex(row);
                if (item && item.groupType != 0) {
                    isDisabled = true;
                }
            });
        }


        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    public queryAddNewItem(commandState?: CommandState, arg?: any): boolean {
        let isDisabled = false;
        let viewState = this._spreadsheetComponent.viewState;
        let estimate: Estimate | undefined;
        let typeId = viewState.viewRecTypeId;

        if (typeId == WbsItem.typeId) {
            const wbsType = viewState.viewRecParent as WbsType;
            estimate = wbsType.estimate;
        } else {
            estimate = viewState.viewRecParent as Estimate;
        }

        if (estimate == undefined || estimate.readOnly)
            isDisabled = true;
        else if (!(typeId == EstimateItem.typeId || typeId == WbsItem.typeId || typeId == WbsType.typeId || typeId == CostType.typeId || typeId == Formula.typeId || typeId == FormulaVariable.typeId))
            isDisabled = true;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    public executeAddNewItem(arg?: any): boolean {
        let isDisabled = !this.queryAddNewItem();

        if (isDisabled)
            return false;

        this._spreadsheetComponent.addNewItem();

        return true;
    }

    /*
    public executeAddChildRecord(arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = !this.queryAddChildRecord();

        if (!isDisabled) {
            let rows = viewState.getSelectedRowIndexes();
            if (rows.length == 1) {
                let parent = viewState.viewTable.getViewRecByIndex(rows[0]);
                if (parent) {
                    if (parent instanceof WbsItemGroupRow) {
                        let wbsItemGroupRow = parent as WbsItemGroupRow;
                        let wbsType = wbsItemGroupRow.wbsType;
                        let estimate = wbsItemGroupRow.estimate;
                        if (wbsType && estimate) {
                            //let newRec = new WbsItem(estimate, estimate.getNextNewRecordId(), wbsItemParent.id);
                        }
                    }
                }
            }
        }

        return true;
    }

    public queryAddChildRecord(commandState?: CommandState, arg?: any): boolean {
        let viewState = this._spreadsheetComponent.viewState;
        let isDisabled = viewState.readOnlyViewInfo;

        if (!isDisabled) {
            let rows = viewState.getSelectedRowIndexes();
            if (rows.length != 1)
                isDisabled = true;
        }


        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }
    */
    public queryIncrementCell(commandState?: CommandState, unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    executeIncrementCell(unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;
        if (!isDisabled)
            this._spreadsheetComponent.incrementFocusCell();

        return true;
    }

    public queryDecrementCell(commandState?: CommandState, unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    executeDecrementCell(unused?: number): boolean {
        //let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;
        //if (!isDisabled)
        //    this._spreadsheetComponent.decrementFocusCell();

        let estimate = this._spreadsheetComponent.viewState.viewRecParent as Estimate;

        if (estimate) {
            estimate.testAssemblyShowEnd = ! estimate.testAssemblyShowEnd;
        }

        return true;
    }

    public queryRefreshGrid(commandState?: CommandState, unused?: number): boolean {
        let isDisabled = false;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    executeRefreshGrid(unused?: number): boolean {
        let isDisabled = !this.queryRefreshGrid();
        if (!isDisabled)
            this._spreadsheetComponent.refreshGrid();

        return true;
    }


    executeCopySelection(unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;
        if (!isDisabled)
            this._spreadsheetComponent.copySelectionCell();

        return true;
    }

    public queryCopySelection(commandState?: CommandState, unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    executePasteSelection(unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;
        if (!isDisabled)
            this._spreadsheetComponent.pasteSelectionCell();

        return true;
    }

    public queryPasteSelection(commandState?: CommandState, unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo || this._spreadsheetComponent.clipboard == null;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    executeCutSelection(unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;
        if (!isDisabled)
            this._spreadsheetComponent.cutSelectionCell();

        return true;
    }

    public queryCutSelection(commandState?: CommandState, unused?: number): boolean {
        let isDisabled = this._spreadsheetComponent.viewState.readOnlyViewInfo;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

    executeShowTakeoffCalculator(unused?: number): boolean {
        let isDisabled = !this.queryShowTakeoffCalculator();
        let viewRec = this._spreadsheetComponent.viewState.getActiveViewRec();

        if (viewRec == undefined || viewRec.getRecType() != EstimateItem.typeId)
            return false;

        if (viewRec instanceof EstimateItem) {
            let estimateItem: EstimateItem = viewRec;

            if (estimateItem != undefined && estimateItem.estimate != undefined) {
                let viewInfo = this._spreadsheetComponent.viewInfoLoader.getByName("Pass Table");
                let estimate = estimateItem.estimate;

                estimate.currentEstimateItem = estimateItem;

                // for now, lets recreate the pass table every time
                estimateItem.passTable = new PassTable(estimateItem);

                let passTable = estimateItem.passTable;

                passTable.onViewInfoChanged((viewInfo) => {
                    // TODO: maybe accept an arg to determine what exactly to do rather than always
                    // doing everything

                    this._spreadsheetComponent.viewState.setViewInfo(viewInfo);

                    this._spreadsheetComponent.viewState.setViewRecs(PassTableRow.typeId,
                        passTable.passTableRows.getAll(),
                        (id: number, viewRecTypeId: string, optTemplateRec?: EstimatingEntity) => estimate.gridGroupRowFactory(id, viewRecTypeId, optTemplateRec));

                    this._spreadsheetComponent.invalidateGrid();
                });

                passTable.createRows();
                passTable.setViewInfo(viewInfo);
            }
        }

        return true;
    }

    public queryShowTakeoffCalculator(commandState?: CommandState, unused?: number): boolean {
        let isDisabled = false;
        let viewState = this._spreadsheetComponent.viewState;
        let estimate: Estimate | undefined;
        let typeId = viewState.viewRecTypeId;

        if (typeId == WbsItem.typeId) {
            const wbsType = viewState.viewRecParent as WbsType;
            estimate = wbsType.estimate;
        } else {
            estimate = viewState.viewRecParent as Estimate;
        }

        if (estimate == undefined)
            isDisabled = true;
        else if (typeId != EstimateItem.typeId)
            isDisabled = true;

        if (commandState)
            commandState.setState(isDisabled);

        return !isDisabled;
    }

}
