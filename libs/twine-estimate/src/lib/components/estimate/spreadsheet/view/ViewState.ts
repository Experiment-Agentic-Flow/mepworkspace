import { Injectable } from "@angular/core";
import { CellRange,  FlexGrid, CellRangeEventArgs } from "@grapecity/wijmo.grid";
import { FieldInfo } from "../field/FieldInfo";
import { LocaleFormats } from "../util/Region";
import { ViewTable } from "./ViewTable";
import { DataType } from "../field/DataType";
import { FieldPath } from '../field/FieldPath'
import { FormatGridValue } from "../pipes/FormatGridValuePipe";
import { GroupMode, ViewColumnInfo, ViewConditionInfo, ViewInfo, ViewSortInfo, GrandTotalRowInfo, ViewInfoType } from "./ViewInfo";
import { ColumnInfo } from "../field/ColumnInfo";
import { ViewRec, ViewGroupRec, ViewRecGroupType,  } from './ViewRec'
import { ViewUtils } from "./ViewUtils";
import { ViewRecManager, BatchChangeType } from "./ViewRecManager";
import { DefaultViewRecManager } from "./DefaultViewRecManager";
import { ItemField, ItemFieldWithType } from '../field/FieldInfo';
import { ViewRecParent } from "./ViewRec";
//OTM import { Logger } from "common/logging/Logger";
//OTM import { MessageService } from "common/messaging/MessageService";
//OTM import { StatusBarMessages, ViewStateMessages } from "../Messages";
import { FlexGridUpdatableWrapper } from "./FlexGridUpdatableWrapper";
import { WindowProvider } from "../common/WindowProvider";
import { Observable, Subject } from "rxjs";
import { ViewInfoLoader } from "../services/ViewInfoLoader"
//import { ViewGroupRow } from "../view/Row"
import { TwineException } from "../services/TwineException";
import { ViewRow, ViewGroupRow } from "./ViewRow"
//import { TranslocoService } from "@ngneat/transloco";

// this is TEMP
import { GroupRow as WjGroupRow, Row as WjRow } from '@grapecity/wijmo.grid'

import { ContextMenuCommand } from "../../view/TwineContextMenu";

//import { EstimateWbsItem as EstimateWbsItemBP, EstimateItem as EstimateItemBP, EstimateCostType as EstimateCostTypeBP, EstimateWbsType as EstimateWbsTypeBP } from "libs/twine-estimate/src/lib/models/estimate-model";
//import { Transition } from "../../../transition";
import { DefaultTwineViews } from "./DefaultTwineViews";
import { ViewStateCellEdit } from './ViewStateCellEdit';
import { ViewStateColumns } from './ViewStateColumns';
import { ViewStateRows } from './ViewStateRows';
import { EstimateViewManager } from "../data/EstimateViewManager";
import { TestPlace } from "../data/testplace";
import { InsertColumnManager } from "../../insert-column/insert-column.component";
import { EstimateService, MEPEstimateDto } from '@hcworkspace/twine-persist';

// way to link a grid, viewInfo, and ViewTable
@Injectable({ providedIn: "root" })
export class ViewState {
    static get updateStatusEntries() { return "ViewState.updateStatusEntries"; }

    private _grid: FlexGridUpdatableWrapper;
    private _viewTable: ViewTable;
    private _viewInfo: ViewInfo;
    private _quickConditions: ViewConditionInfo[];    // this could contain a condition for text in a search bar, or a full-blown quick condition feature like WinEst
    private _detailItemLevel: number;
    private _freezeColumnsFieldName: string;
    //private _viewRecParent: ViewRecParent;
    private _viewRecManager: ViewRecManager;
    private _viewRecTotals: ViewGroupRec;
    private _viewRecFieldInfos: FieldInfo[];
    
    private _fieldChangeTimer: number | undefined;
    private _fieldChangeMilliPause: number;
    private _fieldChangeOnCurrent: boolean;
    private _fieldChangeInvalidatedTotals: boolean;

    public readOnlyViewInfo: boolean;
    private _recordTypeIdGetter: (dataItem: object) => string; // TODO
    public viewStateCellEdit: ViewStateCellEdit;
    public viewStateColumns: ViewStateColumns;
    public viewStateRows: ViewStateRows;
    public forceNextRowRefresh: boolean; 
    public insertColumnManager: InsertColumnManager;

    public showInsertColumnModal = (): void => { };
    
    private insertColumnIndex: number = -1;
    
    constructor(
        //private _windowProvider: WindowProvider,
        //OTM private _messageService: MessageService,
        //private _translation: TranslocoService,
        private _viewInfoLoader: ViewInfoLoader) {

       this.viewStateCellEdit = new ViewStateCellEdit(this);
       this.viewStateColumns = new ViewStateColumns(this);
       this.viewStateRows = new ViewStateRows(this);

        this.forceNextRowRefresh = true;
        this._viewRecManager = new DefaultViewRecManager(this.viewRecTypeId);
        this.resetDetailItemLevel();
        this.readOnlyViewInfo = false;

        this._fieldChangeTimer = undefined;
        this._fieldChangeOnCurrent = false;
        this._fieldChangeMilliPause = 200;

        this._fieldChangeInvalidatedTotals = false;

        // Use default view info and tables.  Allow change through properties.
        this._viewInfo = new ViewInfo("", "empty");
        this._viewTable = new ViewTable();
        this._viewRecFieldInfos = []; // user of ViewState shoudl set this
        this.insertColumnManager = new InsertColumnManager();
        this.insertColumnManager.insertedCallback = (fieldNames: string[]) => { this.onInsertColumn(fieldNames) };
    }

    initialize(grid: FlexGridUpdatableWrapper) {
        this._grid = grid;
     
        //DW: This brings back previous rows briefly
        //this.refreshGrid();
        // Clear previous rows
        this._viewTable.setViewRecs(this.viewRecManager.viewRecTypeId, [], this.viewRecManager.viewGroupRecFactory, this.viewRecManager.viewGroupRecFactoryParams);
    }

    get grid(): FlexGridUpdatableWrapper {
        return this._grid;
    }

    // temp
    public filterClicked() {
        
        TestPlace.testMe();
    } 

    public get descriptionOrNameFieldName(): string {
        // This is whatever the user decides.  Primarily, it is the field that gets indented for nested sorts and is a place in the grid's totals footer to put the word "Total"
        return this.viewRecManager.descriptionOrNameFieldName;
    }

    get viewRecFieldInfos(): FieldInfo[] {
        return this._viewRecFieldInfos;
    }

    set viewRecFieldInfos(value: FieldInfo[]) {
        this._viewRecFieldInfos = value;
        
        // // 
        // if (this._viewInfo.type == ViewInfoType.TrimbleSupplied) {
        //     this.updateColumns(this._viewInfo.columns);
        // }
    }

    public setSelection(rowIndex: number, colIndex: number)
    {
        this._grid.grid.selection = new CellRange(rowIndex, colIndex);
    }


    // ================================================
    //
    // These main functions for working with records have overrides for records that need specific logic
    //
    //

    public setFieldValue(dataItem: object, fieldName: string, value: any): any {
        if (this.viewRecManager.fieldValueSetter)
            return this.viewRecManager.fieldValueSetter(dataItem, fieldName, value);

        return FieldPath.setValueFromPropertyPath(dataItem, fieldName, value);
    }

    public getFieldValue(dataItem: object, fieldName: string): any {
        if (this.viewRecManager.fieldValueGetter)
            return this.viewRecManager.fieldValueGetter(dataItem, fieldName);

        return FieldPath.getValueFromPropertyPath(dataItem, fieldName);
    }

    public copyFieldValue(dataItemDst: object, dataItemSrc: object, fieldName: string): any {
        if (this.viewRecManager.fieldValueCopier)
            return this.viewRecManager.fieldValueCopier(dataItemDst, dataItemSrc, fieldName);

        let valueSrc = this.getFieldValue(dataItemSrc, fieldName);

        return this.setFieldValue(dataItemDst, fieldName, valueSrc);
    }
    
    public fieldChangeRequiresRetotal(dataItem: object, fieldName: string): boolean {
        if (this.viewRecManager.fieldChangeCheckerRequiresRetotal)
            return this.viewRecManager.fieldChangeCheckerRequiresRetotal(dataItem, fieldName);

        return false;
    }

    public fieldChangeAllowed(dataItem: object, fieldName: string): boolean {
        if (this.viewRecManager.fieldChangeCheckerAllowed)
            return this.viewRecManager.fieldChangeCheckerAllowed(dataItem, fieldName);

        return true;
    }

    public recordDeleteAllowed(dataItem: object): boolean {
        if (this.viewRecManager.recordDeleteCheckerAllowed)
            return this.viewRecManager.recordDeleteCheckerAllowed(dataItem);

        return true;
    }
/*
    public recalcOnFieldChange(dataItem: object, fieldName: string, oldValue: any, newValue: any): object {
        if (this.viewRecManager.fieldChangeRecalcer)
            return this.viewRecManager.fieldChangeRecalcer(dataItem, fieldName, oldValue, newValue);

        return {};
    }
*/
    public getRecTypeId(dataItem: object): string {
        if (this._recordTypeIdGetter)
            return this._recordTypeIdGetter(dataItem);

        const typeIdFieldName = "typeId";
        const typeId = dataItem[typeIdFieldName];
        if (typeId != undefined)
            return typeId;

        return "typeId as constructor: " + dataItem.constructor;
    }

    // this is to process user changes (edits, filldowns, pastes, etc)
    // return true if the change went through.  The change can return false if the new field value is same as 
    // the old field value, or if the change was reject due to breaking some sort of rules
    public userChangedField(dataItem: object, fieldName: string, value: any): boolean {
        const oldValue = this.getFieldValue(dataItem, fieldName);
        const newValue = value;
        const oldType = typeof oldValue;
        const newType = typeof newValue;

        // was there a change actually made?
        if (oldValue === newValue)
            return false;

        // user should not be able to do this
        if (newValue == undefined)
            return false;

        // was there a change actually made (if we treat undefined original value as default type value)?
        if (oldValue === undefined) {
            if (newValue === 0 || newValue === "" || newValue === false)
                return false;
        }
        /* TOOO
        if (this.uniqueCollisionOnFieldChange(fieldName, value)) {
            this.reportFieldChangeUniquenessError(fieldName, value);
            return false;
        }
        */
        //Logger.assert(oldType === newType, "Old and new have different types: " + oldType + ", " + newType);

        // this.setFieldValue(dataItem, fieldName, newValue);
        
        // // since this is a user change, recalc may need to occur
        // this.recalcOnFieldChange(dataItem, fieldName, oldValue, newValue);
        
        return true;
    }

    set viewRecManager(value: ViewRecManager) {
        this._viewRecManager = value;
        this._viewTable.totalingFieldNames = this._viewRecManager.totalingFieldNames;
        this._viewTable.orderFieldName = this._viewRecManager.orderFieldName;      
        this._viewTable.fieldValueGetter = this._viewRecManager.fieldValueGetter;
        this._viewTable.fieldValueSetter = this._viewRecManager.fieldValueSetter;
        this._viewTable.fieldValueCopier = this._viewRecManager.fieldValueCopier;
        this._viewTable.orderOverride = this._viewRecManager.orderOverride; 
        this._viewTable.objectTotalsCompleteNotify = this._viewRecManager.viewGroupRecTotalsComplete;         
    }

    get viewRecManager(): ViewRecManager {
        return this._viewRecManager;
    }

    /*
    may not need anymore
    get viewRecParent(): ViewRecParent | undefined {
        if (!this._viewRecManager)
            return undefined;

        return this._viewRecManager.viewRecParent;
    }

    set viewRecParent(viewRecParent: ViewRecParent | undefined) {
        if (this._viewRecManager)
            this._viewRecManager.viewRecParent = viewRecParent;
    }
    */
    
    get viewRecTypeId(): string {
        if (!this._viewRecManager)
            return "";//EstRecType.None;

        return this._viewRecManager.viewRecTypeId;
    }

    set viewRecTypeId(value: string) {
        if (this._viewRecManager)
            this._viewRecManager.viewRecTypeId = value;
    }

    /* May not needed
    public setViewInfoByNameAndType(viewinfo: ViewInfo) {
        try {
            this.setViewInfo(viewinfo);
        }
        catch (error) {
            alert("oops  setViewInfoByName: " + JSON.stringify(error));
        }
    }*/

    getViewInfo(): ViewInfo {
        return this._viewInfo;
    }

    setViewInfo(viewInfo: ViewInfo): boolean {
        let refreshRows = true;
        try {
            let previousViewInfo = this._viewInfo;
            
            // Fix MEPTW-1824: Force refresh during view switch
            // Dan, please double check when you have time
            // let match = ViewInfo.sortsMatch(previousViewInfo.sorts, viewInfo.sorts) && ViewInfo.conditionsMatch(previousViewInfo.conditions, viewInfo.conditions);
            /*if (match) {
                refreshRows = false;
            }*/
 
            this._viewInfo = viewInfo;
            // TODO if (ViewInfo.columnsMatch(previousViewInfo.columns, viewInfo.columns) && previousViewInfo.freezeColumnsFieldName == viewInfo.freezeColumnsFieldName)
                this.updateColumns(this._viewInfo.columns);

            this.viewRecManager.descriptionOrNameFieldName = viewInfo.descriptionOrNameFieldName;
            this._freezeColumnsFieldName = viewInfo.freezeColumnsFieldName;
            this.resetDetailItemLevel();

            this.createFooterRowDataItem();
            this.updateFooterRow();

            if (this.forceNextRowRefresh) {
                this.forceNextRowRefresh = false;
                refreshRows = true; 
            }

            this.viewRecTypeId = viewInfo.viewRecTypeId;

            if (refreshRows) {
                let viewRecs = this.viewRecManager.getViewRecs();

                this._viewTable.setViewRecs(
                    this.viewRecManager.viewRecTypeId,
                    viewRecs,
                    this.viewRecManager.viewGroupRecFactory,
                    this.viewRecManager.viewGroupRecFactoryParams);
            }
        }
        catch (error) {
            alert("oops  setViewInfo: " + JSON.stringify(error));
        }

        if (refreshRows) {
            this.refreshGrid();
        }
        else {
            this.invalidateGrid();
        }

        return refreshRows;
    }

    // ========================================================
    //
    //  access to the parts of the ViewInfo
    //

    get viewHasBeenEdited(): boolean {
        return this._viewInfo.changedByUser;        
    }

    get columns(): ColumnInfo[] {
        return this._viewInfo ? this._viewInfo.columns : [];
    }

    get sorts(): ViewSortInfo[] {
        let sorts = this._viewInfo ? this._viewInfo.sorts : [];

        // TODO
        //if (this._quickSorts) {
        //}
    
        return sorts;
    }

    set sorts (sorts: ViewSortInfo[])  {
        this._viewInfo.sorts = sorts;
        this._viewInfo.changedByUser = true;
        this.resetDetailItemLevel();       
        this.refreshGrid();
    }

    get conditions(): ViewConditionInfo[] {
        let result = this._viewInfo ? this._viewInfo.conditions : [];

        if (this._quickConditions) {
            result = result.concat(this._quickConditions);
        }

        return result;
    }

    get grandTotalRowInfo(): GrandTotalRowInfo | undefined {
        if (this._viewInfo)
            return this._viewInfo.grandTotalRowInfo;

        return undefined;
    }

    get viewTable(): ViewTable {
        return this._viewTable;
    }

    get viewHasGrouping(): boolean {
        for (let ix = 0; ix < this.sorts.length; ++ix) {
            if (this.sorts[ix].grouping !== GroupMode.None)
                return true;
        }

        return false;
    }

    public setFrozenColumn(index: number) {
        // TODO: reveiw wijmo frozen column
        if (index > 0 && this._grid)
            this._grid.setFrozenColumns(index + 1);
    }
    
    public getFrozenColumn(): number {
        // TODO: reveiw wijmo frozen column
        let index = 0;
        if (this._grid)
            index = this._grid.getFrozenColumns();
        
        return index;
    }

    public updateColumns(columns: ColumnInfo[]) {
        if (this._grid)
            this._grid.updateColumns(columns);
    }

    public updateRows(rows: ViewRow[]) {
        if (this._grid)
            this._grid.updateRows(rows);
    }

    public invalidateGrid() {
        if (this._grid)
            this._grid.invalidate(false);
    }

    public getSelectedColumnIndexes(): Array<number> {
        if (this._grid)
            return this._grid.getSelectedColumnsIndexes();
        
        return [];
    }    

    // ========================================================
    //
    //  put thsi somewhere 
    //
      
    columnsChanged(byUser: boolean): void {
        if (byUser) {
            this._viewInfo.changedByUser = true;
        }

        this.updateColumns(this._viewInfo.columns);

        //if (byUser)
        //    this._viewInfoLoader.updateViewInfo(this._viewInfo);
    }

    restoreView(view: ViewInfo): ViewInfo {
        let found = this._viewInfoLoader.restoreView(view);
        if (this._viewInfo && this._viewInfo.id === view.id) {
            this._viewInfo = found;
        }
        return found;
    }
   
    
// getFormattedGridText(row: { dataItem: object }, column: { binding: string, dataType: DataType, format: string }) {
//       let text = "";
//       try {
//          if (row != undefined && column != undefined) {
//              text = this.viewStatePreMep.getFormattedGridText(row.dataItem, column.binding, column.dataType, column.format);
//       }
//           else {
//               if (row == undefined && column == undefined)
//                   console.log("getFormattedGridText had undefined row and column");
//               else if (row == undefined)
//                   console.log("getFormattedGridText had undefined row");
//               else if (column == undefined)
//                   console.log("getFormattedGridText had undefined column");
//     }
//       } catch {
//           alert("getFormattedGridText")
//   }

//       return text;
//     }

    private createFooterRowDataItem() {
        let template = this.viewRecManager.createBlankItem(this.viewRecManager.viewRecTypeId, true);
        if (this.viewRecManager.viewGroupRecFactory) {
            this._viewRecTotals = this.viewRecManager.viewGroupRecFactory(this.viewRecManager.viewGroupRecFactoryParams, template);
            this._viewRecTotals.groupType = ViewRecGroupType.GrandTotal;
            if (this.descriptionOrNameFieldName)
                this._viewRecTotals[this.descriptionOrNameFieldName] = "Totals for this View"; // TODO: localization
        }
        this._viewTable.viewRecTotals = this._viewRecTotals;
    }
    

    public gridDataHasChanged(): void {
        let viewRecs = this.viewRecManager.getViewRecs();

        this.createFooterRowDataItem();
        this.updateFooterRow();
        
        this._viewTable.setViewRecs(
            this.viewRecManager.viewRecTypeId,
            viewRecs,
            this.viewRecManager.viewGroupRecFactory,
            this.viewRecManager.viewGroupRecFactoryParams 
        );
        
        this.forceNextRowRefresh = true;
    }

    // ========================================================
    //
    //  access to the parts of the ViewInfo
    //


    public refreshGrid(whenDone?: (rows: ViewRow[]) => void) {
        
        // we must be have been called before all work has been done setting up the grid
        if (!this._grid)
            return;

        try {
            console.log("invoking RefreshGrid");

            this.viewTableRowsChanged().then((rows: ViewRow[]) => {

                this.dumpRowStatsToConsole(rows);

                if (whenDone)
                    whenDone(rows);
                // autoSizeRows is costly and may freeze flexGrid for quite a while
                // Moreover, all row heights are 38px for now, and will be shorter in the future
                // this.grid.grid.autoSizeRows(0, rows.length);
            });
        }
        catch (error) {
            alert("oops  viewState refreshRows: " + JSON.stringify(error));
        }

    }

    public clearGridRows() {
        this.updateRows([]);
        if (this._grid)
            this._grid.invalidate(true);
    }

    public updateFooterRow() {
        
        // we must be have been called before all work has been done setting up the grid
        if (!this._grid)
            return;

        try {
            this._grid.updateFooterRow(new ViewRow(this._viewRecTotals));
        }
        catch (error) {
            alert("oops  viewState refreshRows: " + JSON.stringify(error));
        }

    }


    // refreshRows(recTypeId: string): Promise<Array<ViewRow>> {
    //     console.log("invoking RefreshRows");

    //     try {
    //         //if (this.viewRecManager)
    //         //    return this.viewRecManager.refreshRows(recTypeId);
    //     }
    //     catch (error) {
    //         alert("oops  viewState refreshRows: " + JSON.stringify(error));
    //     }

    //     return this.setViewRecs(
    //         recTypeId,
    //         [],
    //         (params: any, optTemplateRec?: ViewRec) => new BasicViewGroupRec("", recTypeId, undefined));

    // }

    // // TODO: make a more sophisticated version of this, because if the focus is on a heading row rather than a "item" row,
    // // we know that the if of heading row is not persistent, that is to say it is allocated everytime the heading row is created.
    // // The correct strategoy is to detect we are on a heading row and figure out based on the sorting of the view what the properties of this row are
    // // and then after the table is rebuilt we need to find the heading row that matches these properties (if it still exists, that is).
    // public reloadRows() {

    //     if (!this._grid)
    //         return;

    //     console.log("invoking ReloadRows");

    //     const typeId = this.viewRecTypeId.toString();
    //     let rowIndex = 0;
    //     let colIndex = 0;
    //     let cell = undefined; //OTM this._grid.selectionManager.activeCell;
    //     let idOfRow = "";

    //     if (cell) {
    //         rowIndex = cell.row;
    //         colIndex = cell.column;
    //         let rec = this.viewTable.getViewRecByIndex(rowIndex);
    //         if (rec)
    //             idOfRow = rec.id;
    //     }

    //     // this.viewRecManager.refreshRows(typeId).then((rows) => {
    //     //     if (idOfRow != "") {
    //     //         let rowIndexNew = this.viewTable.getRowIndexFromId(idOfRow);
    //     //         if (rowIndexNew >= 0)
    //     //             rowIndex = rowIndexNew;
    //     //     }

    //     //     //OTM this._grid.selectionManager.selectCells(rowIndex, colIndex);
    //     // });
    // }


    viewTableRowsChanged(): Promise<Array<ViewRow>> {
        return new Promise((resolve, reject) => {
            //ViewUtils.setProgress("Building Rows...");
            console.log("viewTableRowsChanged 1");

            //setTimeout(() => {
            console.log("viewTableRowsChanged 2");
            try {
                const rows =
                    this._viewTable.createSortedAndGroupedRows(this.sorts,
                        this.conditions,
                        this.grandTotalRowInfo);

                this.updateRows(rows);
                this.updateFooterRow();

                resolve(rows);
            } catch (ex) {
                reject(Error(ex));
            }
            console.log("viewTableRowsChanged 3");
            //ViewUtils.clearProgress();

            // in the event the ItemFormatter is doing anything with cell colors or
            // such, we need to invalidate the grid to besure those cells are refreshed
            // using current data
            this.invalidateGrid();
            //},
            //50);
        });
    }


    public removeGridRowsByIds(ids: string[]) {
        let rowIndexes = ids.map(id => this._viewTable.getRowIndexFromId(id));
        this._viewTable.removeViewRecsByIds(ids);

        if (this._grid) {
            this._grid.removeRowsByIndexes(rowIndexes);
        }
            
        this._viewTable.totalizeTable(this.sorts);
        // Refresh grid to add dummies if needed
        this.refreshGrid();
    }

    private dumpRowStatsToConsole(rows: ViewRow[]) {
        return;
        
        let testAccessSpeed = rows.length < 1000; // just curious
        if (testAccessSpeed && this.columns) {
            const timeStart = Date.now();
            let cellCount = 0;
            let charCount = 0;
            let rowIndex = 0;
            rows.forEach(row => {
                let rowOfText = "";
                ++rowIndex;
                this.columns.forEach(column => {

                    let value = this.getFieldValue(row.dataItem, column.fieldName);
                    let viewRec = row.dataItem as ViewRec;
                    let valueString = "";
                    if (value === null)
                        valueString = "<null>";
                    //else if (value === undefined)
                    //    valueString = "<undefined>";
                    else
                        valueString = FormatGridValue.format(viewRec, value, column.fieldName, column.dataType, column.format);
                    
                    rowOfText += valueString + "\t";
                   
                    ++cellCount;
                    if (typeof valueString == "string")
                        charCount += valueString.length;
                });

                console.log("Row #" + rowIndex + ":" + rowOfText);

            });

            const timeEnd = Date.now();
            console.log("Time to GetFieldValue/formatDataForDisplay on " +
                cellCount +
                " cells was " +
                ((timeEnd - timeStart) / 1000) +
                " seconds");
        }
    }

    
    queryDeleteSelection(): boolean {
        return true;
    }

    deleteSelection() {
        if (!this._grid) {
            return;
        }

        let cells = this._grid.getSelectedCells();

        if (cells != undefined) {
            try {
                //this.batchUpdating = true;
                // deleting cells is actually updating cells to the default "empty" value
                this.viewRecManager.batchChangeBegin(BatchChangeType.Update);
                
                cells.forEach(cell => {
                    const column = this.columns[cell.colIndex];

                    let dataType = column.dataType;
                    let value: number | string | boolean | Date;

                    if (dataType == DataType.String)
                        value = "";
                    else if (dataType == DataType.Number)
                        value = 0;
                    else if (dataType == DataType.Boolean)
                        value = false;
                    else if (dataType == DataType.Date)
                        value = new Date(0);

                    if (value != undefined) {
                        const row = this.viewTable.getRowByIndex(cell.rowIndex);
                        if (row && !ViewRow.isDummyRow(row) && row.dataItem) {
                            const viewRec = row.dataItem as ViewRec;
                            const method = "CellEdit";//// TODO: need standard way to name change methods
                            const recTypeId = this.viewTable.viewRecTypeId; // TODO, make this better
                            this.applyUserChange(recTypeId, viewRec, column.fieldName, value, method);
                        }
                    }
                });
            } finally {
                this.viewRecManager.batchChangeEnd(BatchChangeType.Update);
            }
            //this.batchUpdating = false;
            //this.updateMepEstimate();
        } else {
            let rows = this._grid.getSelectedRows();
            
            if (rows != undefined) {
                const ids = [];

                try {
                    this.viewRecManager.batchChangeBegin(BatchChangeType.Delete);
                    rows.forEach(row => {
                        if (!ViewRow.isDummyRow(row) && row.dataItem) {
                            const viewRec = row.dataItem as ViewRec;
                            ids.push(viewRec.id);

                            //this.deleteItemsByIds([viewRec.id])
                            this.viewRecManager.rowWasDeleted(viewRec, "DeleteKey");
                        }
                    });
                    //this.updateMepEstimate();
                } finally {
                    this.viewRecManager.batchChangeEnd(BatchChangeType.Delete);
                }                    

                this.removeGridRowsByIds(ids);
            }
        }
    }

    // mepEstimateUpdater: MepEstimateUpdater = new MepEstimateUpdater();
    // private batchUpdating = false;

    // updateMepEstimate() {
    //     this.mepEstimateUpdater.updateMepEstimate();
    // }
    
    //=====================================================================================
    //
    // field changes
    //


    private fieldChangeTimerExpired() {
        const updateStatusBarWithCurrent = this._fieldChangeOnCurrent;
        const updateTotals = this._fieldChangeInvalidatedTotals;

        this._fieldChangeTimer = 0;
        this._fieldChangeOnCurrent = false;
        this._fieldChangeInvalidatedTotals = false;

        if (updateStatusBarWithCurrent) {
            const viewRecCurrent: ViewRec = this._grid ? this._grid.currentItem : undefined;
            //const viewRecForStatus = this.getStatusBarEntriesItem(viewRecCurrent);
            /*
            this._messageService.sendMessage({
                id: "",
                type: StatusBarMessages.updateStatusEntryValues,
                content: {
                    viewRec: viewRecForStatus
                }
            });
            */
        }

        if (updateTotals) {
            setTimeout(() => {
                this._viewTable.totalizeTable(this.sorts);
            });

            // TODO: add a totals page feature.  This is just a quick cheap version
            if (this._viewTable.viewRecTotals) {
                setTimeout(() => {
                    this._viewTable.totalizeViewRecs(this._viewTable.viewRecTotals);
                });
            }
        }
    }

    // lets the view know that something changed.  The View then checks to see if that record (or records) is even in the view and
    // then sets a timer to repond to the fact that something changed
    public notifyFieldChanged(viewRecIn: ViewRec, typeId: string, fieldName: string): boolean {

        // so there may be a change coming in to a record that is a child or sibling of a record being displayed in the grid,
        // so we want to resolve the change into the possible affected items actually in the grid (and also the corresponding
        // fieldName could change).
        let recsAndField = this.viewRecManager.resolveToRecsAndField(viewRecIn, fieldName, this.viewRecTypeId);

        recsAndField.viewRecs.forEach(viewRec => {
            const typeId = this.getRecTypeId(viewRec);
            if (typeId == this.viewRecTypeId && this.viewTable.getViewRecById(viewRec.id)) {

                if (this._grid && this._grid.isCurrentGridItem(typeId, viewRec.id))
                    this._fieldChangeOnCurrent = true;

                if (this.fieldChangeRequiresRetotal(viewRec, recsAndField.fieldName))
                    this._fieldChangeInvalidatedTotals = true;

                // Wait a bit before we react to changes made.  
                // If there is a timer already, cancel and restart - another change came in
                if (this._fieldChangeTimer != undefined)
                    clearTimeout(this._fieldChangeTimer);

                this._fieldChangeTimer = window.setTimeout(() => this.fieldChangeTimerExpired(), this._fieldChangeMilliPause);
                //this._fieldChangeTimer = setTimeout(() => this.fieldChangeTimerExpired(), this._fieldChangeMilliPause);
            }
        });

        return true;
    }

    applyUserChange(recTypeId: string, viewRec: ViewRec, fieldName: string, value: any, method: string): boolean {
        let changed = false;
        // change the record in the estimate so that recalc gets forced.  The grid will push the value to the record (eventually)
        if (viewRec != undefined) {
            let recTypesMatch = this.getRecTypeId(viewRec) == recTypeId;
            recTypesMatch = true;// TODO resolve this
            if (recTypesMatch && this.fieldChangeAllowed(viewRec, fieldName)) {
                if (this.userChangedField(viewRec, fieldName, value)) {
                    changed = true;
                    this.viewRecManager.fieldWasChanged(viewRec, fieldName, value, method);

                    // tell the view that this record change so that it can do things like retotal the table and 
                    // update the status bar.  That is , assuming the record is in this view - it might not be!
                    this.notifyFieldChanged(viewRec, this.viewRecTypeId, fieldName);

                    // Single update?
                    // if (!this.batchUpdating) {
                    //     this.updateMepEstimate();
                    //}
                }
            }
        }

        return changed;
    }


    public columnToLeftIsHidden(which: number | ColumnInfo): boolean {
        return this.viewStateColumns.columnToLeftIsHidden(which);
    }
    
    public columnToRightIsHidden(which: number | ColumnInfo): boolean {
        return this.viewStateColumns.columnToRightIsHidden(which);
    }
    
    public getFormattedGridText(row: { dataItem: object }, column: ColumnInfo) {
        let text = "";
        try {
            if (row != undefined && column != undefined) {
                if (!ViewRow.isDummyRow(row))
                    text = this.getFormattedText(row.dataItem, column.fieldName, column.dataType, column.format);
            }
            else {
                if (row == undefined && column == undefined)
                    console.log("getFormattedGridText had undefined row and column");
                else if (row == undefined)
                    console.log("getFormattedGridText had undefined row");
                else if (column == undefined)
                    console.log("getFormattedGridText had undefined column");
            }
        } catch {
            alert("getFormattedGridText")
        }
    
        return text;
    }
  
    public getFormattedText(dataItem: object, fieldName: string, dataType: DataType, formatString: string): string {
        let value = this.getFieldValue(dataItem, fieldName);
        let text = "";
        
        if (this.viewRecManager.fieldValueFormatter)
            text = this.viewRecManager.fieldValueFormatter(dataItem, value, fieldName, dataType, formatString);
        else if (dataItem)
            text = FormatGridValue.format(dataItem, value, fieldName, dataType, formatString);

        return text;
    }
    
    public getFormattedGridFooterText(row: { dataItem: object }, column: ColumnInfo, additionalFieldNames?: (fieldName: string) => boolean): string {
        let displayText = "";
        if (column && column.fieldName && row && row.dataItem) {
            const fieldName = column.fieldName;

            let showData = false;
            if (this.viewRecManager.totalingFieldNames.indexOf(fieldName) >= 0) {
                showData = true;
            } else if (additionalFieldNames && additionalFieldNames(fieldName)) {
                showData = true;
            }

            if (showData) {
                displayText = this.getFormattedGridText(row, column);
            }
        }

        return displayText;
    }    

    getFormattedGridFooterTextWithTrans(row: { dataItem: object }, column: ColumnInfo, translatedString: string): string {
        let displayText = "";
        if (column && column.fieldName === this.descriptionOrNameFieldName) {
            if (translatedString)
                displayText = translatedString;
        } else {
            displayText = this.getFormattedGridFooterText(row, column, (fieldName: string) => this.includeFieldOnTotalsBar(fieldName));
        }
  
        return displayText;
    }

    private includeFieldOnTotalsBar(fieldName: string): boolean {
        let include = false;
        if (this.viewRecManager) {
            const estimateViewManager = this.viewRecManager as EstimateViewManager;
            include = estimateViewManager.totalsBarAdditionalFieldNames.indexOf(fieldName) >= 0;
        }
    
        return include;
    }

    public getRowHeaderText(row: ViewRow | ViewGroupRow | WjGroupRow | WjRow): string {
        let text = "";
        if (row && !ViewRow.isDummyRow(row)) {
        // TEMP code, waiting for full spec for row header
        if (row instanceof ViewGroupRow || row instanceof WjGroupRow)
            text += row.isCollapsed ? "  +    " : "  -    ";
        else
            text += "       ";

        text += (row.index + 1).toString();
        }
        return text;
    }
    
    // this is used to help calculate how much we should indent a detail (non header) row
    public get detailItemLevel(): number {

        if (this._detailItemLevel < 0) {
            this._detailItemLevel = 0;

            for (let ix = 0; ix < this.sorts.length; ++ix) {
                if (this.sorts[ix].grouping !== GroupMode.None)
                    this._detailItemLevel = ix + 1;
            }
        }

        return this._detailItemLevel;
    }

    private resetDetailItemLevel(): void {
      this._detailItemLevel = -1;
    }

    // Modify the passed-in CSS style if the column to the left or right of the indexed column is hidden.
    // The modifications to make are stored in CSS as ".grid-colheader-hidden"
    /*
    public loadColumnHeaderHiddenColumnStyle(columnIndex: number, style: CSSStyleDeclaration) {
        let columnLeft: ColumnInfo | undefined;
        let columnRight: ColumnInfo | undefined;

        // find the column to the left of this one
        if (columnIndex > 0 && columnIndex - 1 < this.columns.length)
            columnLeft = this.columns[columnIndex - 1];

        // find the column to the right of this one
        if (columnIndex + 1 < this.columns.length)
            columnRight = this.columns[columnIndex + 1];

        // if we found a hidden column
        if (columnLeft != undefined && columnLeft.hidden || columnRight != undefined && columnRight.hidden) {
            let leftWidth = "1px";
            let rightWidth = "2px";
            let leftColor = "#005F9E";
            let rightColor = leftColor;
            let leftStyle = "solid";
            let rightStyle = leftStyle;

            // try to find a css style entry
            if (this._hiddenColumnStyle == undefined) {
                let rules = GetCssRules.bySelector(".grid-colheader-hidden", window);
                if (rules && rules.length && rules[0].style) {
                    this._hiddenColumnStyle = rules[0].style;
                }
            }

            if (this._hiddenColumnStyle) {
                let widthCss = this._hiddenColumnStyle.borderLeftWidth;
                let colorCss = this._hiddenColumnStyle.borderLeftColor;
                let styleCss = this._hiddenColumnStyle.borderLeftStyle;

                if (widthCss)
                    leftWidth = widthCss;

                if (colorCss)
                    leftColor = colorCss;

                if (styleCss)
                    leftStyle = styleCss;

                widthCss = this._hiddenColumnStyle.borderRightWidth;
                colorCss = this._hiddenColumnStyle.borderRightColor;
                styleCss = this._hiddenColumnStyle.borderRightStyle;

                if (widthCss)
                    rightWidth = widthCss;

                if (colorCss)
                    rightColor = colorCss;

                if (styleCss)
                    rightStyle = styleCss;
            }

            if (columnLeft != undefined && columnLeft.hidden) {
                style.borderLeftStyle = leftStyle;
                style.borderLeftColor = leftColor;
                style.borderLeftWidth = leftWidth;
            }

            if (columnRight != undefined && columnRight.hidden) {
                style.borderRightStyle = rightStyle;
                style.borderRightColor = rightColor;
                style.borderRightWidth = rightWidth;
            }
        }
    }
*/


 
    public getActiveViewRec(): ViewRec | undefined {
        let cell = undefined; //OTM this._grid.selectionManager.activeCell;
        let viewRec: ViewRec | undefined = undefined;
        if (cell)
            viewRec = this.viewTable.getViewRecByIndex(cell.row);

        return viewRec;
    }

    

    //=====================================================================================
    //
    // column commands
    //


//   draggedColumn() {
//     if (this._gridWrapper &&
//       this._gridWrapper.grid &&
//       this._gridWrapper.grid.columns &&
//       this._gridWrapper.grid.columns.length > 0) {
//       let estimateItemColumns: EstimateItemColumn[] = [];
//       this._gridWrapper.grid.columns.forEach(c => {
//         let column = this.estimateColumns.find(ec => ec.binding === c.binding);
//         if (column) {
//           estimateItemColumns.push(column);
//         }
//       })
//       // In the above foreach, the column value will be empty all the time, because the binding value is null for all gridWrapper.grid.columns 
//       // which leads to the bug- Hide and remove option are not part of the context menu after rearranging the columns via drag and drop 
//       //this.estimateColumns = estimateItemColumns;
//     }
//   }

    // this is different from most column commands because we don't know what column was operated on.
    //So we just get the current grid columns state and reorder the viewInfo columns 
    /*
    draggedColumn() {
        if (this._grid) {
            this._grid.reloadColumnsFromGrid();
            // reorder the viewInfo
            let newOrder: ViewColumnInfo[] = []; 
            this._grid.columns.forEach(column => {
                let match = this._viewInfo.columns.firstOrDefault(c => c.fieldName == column.fieldName);
                if (match) {
                    newOrder.push(match);
                }
            });
            
            this._viewInfo.columns = newOrder;
            this.updateColumns(this._viewInfo.columns);     
            this._viewInfo.changedByUser = true;             
        }
    }
    */

    invokeColumnInsert(colIndex: number, toTheRight: boolean) {
        if (this.showInsertColumnModal) {

            if (toTheRight) {
                colIndex = colIndex + 1;
            }

            this.insertColumnIndex = colIndex;
            this.insertColumnManager.disabledMembers = this.columns.map(c => c.fieldName);          
            this.showInsertColumnModal();
        }
    }

    onInsertColumn(columnFieldNames: string[]) {
        if (this.insertColumnIndex > -1) {
            let fieldInfos: FieldInfo[] = []; 
          
            columnFieldNames.forEach(columnFieldName => {
                let fieldName = columnFieldName;
                let findFieldInfo = this.viewRecFieldInfos.firstOrDefault(fi => fi.fieldName == fieldName); 
                if (findFieldInfo) {
                  fieldInfos.push(findFieldInfo);
                }
            });

            this.viewStateColumns.insertedColumns(fieldInfos, this.insertColumnIndex);                     
        }
    }

    // This concept will be replaced when we fully implement the command executor stuff.
    // columnFilter(item: ContextMenuCommand): boolean {

    //    return true;
    // }    
}

// Simple helper for VS not depending on est svc and MEP est
// export class MepEstimateUpdater {
//     estimatesService: EstimateService;
//     mepEstimate: MEPEstimateDto;

//     updateMepEstimate() {
//         if (this.estimatesService && this.mepEstimate) {
//             this.mepEstimate.modifiedDate = new Date(Date.now());
//             this.estimatesService.update(this.mepEstimate).subscribe(
//                 (/*data*/) => { /*console.log(`Updated estimate ${data.name}: modifiedDate=${data.modifiedDate}`)*/ }, 
//                 error => console.log("Error updating estimate", error)
//             );
//         }
//     }
// }