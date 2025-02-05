import { Injectable } from "@angular/core";
import { FieldInfo, FormatParse, TrackableChangeUpdate, ValueToText } from "@hcworkspace/ecui/utils-common";
import { FindState } from "@hcworkspace/ecui/ui-common";
import { ViewTable } from "./view-table";
import { DataType } from "@hcworkspace/ecui/utils-common";
import { FormatValue } from "@hcworkspace/ecui/utils-common";
import { GroupMode, ViewConditionInfo, ViewInfo, ViewSortInfo, GrandTotalRowInfo } from "./view-info";
import { ColumnInfo } from "@hcworkspace/ecui/utils-common";
import { ViewRec, ViewGroupRec, ViewRecGroupType,  } from './view-rec'
import { CssStyleOverride, ViewRecManager } from "./view-rec-manager";
import { FlexGridUpdatableWrapper } from "./flexgrid-updatable-wrapper";
import { Subject } from "rxjs";
import { ViewRow, ViewGroupRow, ViewGroupEndRow, GridCellType } from "./view-row"
import { ViewTableRowsChangedReason } from './view-table-rows-changed-reason';
import { ViewSelection } from "./view-selection";
import { ViewStateCellEdit } from './view-state-cell-edit';
import { ViewStateColumns } from './view-state-columns';
import { ViewStateRows } from './view-state-rows';
import { InsertColumnManager } from "../../spreadsheet/insert-column/insert-column.component";
import { FieldPath, ChangeMethod, ChangeType } from "@hcworkspace/ecui/utils-common";
import { DefaultViewRecManager } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/default-view-rec-manager";
import { ViewInfoLoader } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info-loader"
import { FilterChangeTypes } from "../../filters/filter-conditions/filter-source";

// way to link a grid, viewInfo, and ViewTable
@Injectable({ providedIn: "root" })
export class ViewState {//extends SpreadsheetViewState {
    public expandChar = String.fromCharCode(0x25B9); // "+"
    public collapseChar = String.fromCharCode(0x25BF); // "-"
  
    // TODO: Uncomment if needed
    //static get updateStatusEntries() { return "ViewState.updateStatusEntries"; }

    protected _grid: FlexGridUpdatableWrapper;
    protected _viewTable: ViewTable;
    protected _viewInfo: ViewInfo;
    private _nonViewInfoConditions: ViewConditionInfo[];    // this could contain a condition for text in a search bar, or a full-blown quick condition feature like WinEst
    private _detailItemLevel: number;
    //private _freezeColumnsFieldName: string;
    //private _viewRecParent: ViewRecParent;
    private _viewRecManager: ViewRecManager;
    private _viewRecTotals: ViewGroupRec;
    private _viewRecFieldInfos: FieldInfo[];

    private _fieldChangeTimer: number | undefined;
    private _fieldChangeMilliPause: number;
    private _fieldChangeOnCurrent: boolean;
    private _fieldChangeInvalidatedTotals: boolean;
    private _footerDescriptionOrName: string;
    // so we catch nested batch calls
    private _batchForRefresh = { count: 0, reason: ViewTableRowsChangedReason.view, selectedId: "", selectedFieldName: "" };

    public noWaitForGrid = false;
    public itemsHaveLevels: boolean;
    public doSyncViewChange = false;
    public readOnlyViewInfo: boolean;
    // TODO: Uncomment when needed
    //private _recordTypeIdGetter: (dataItem: object) => string; 
    public viewStateCellEdit: ViewStateCellEdit;
    public viewStateColumns: ViewStateColumns;
    public viewStateRows: ViewStateRows;
    public forceNextRowRefresh: boolean;
    public insertColumnManager: InsertColumnManager;

    private insertColumnIndex = -1;

    public selectionChangedSubject = new Subject<ViewSelection>();
    public selectionChanged$ = this.selectionChangedSubject.asObservable();

    public selectedItemChangedSubject = new Subject<void>();
    public selectedItemChanged$ = this.selectedItemChangedSubject.asObservable();

    public itemFieldChangedSubject = new Subject<{id: string; fieldName: string; method: ChangeMethod}>();
    public itemFieldChanged$ = this.itemFieldChangedSubject.asObservable();

    public showInsertColumnModal = (): void => { };
    public showColumnLabelModal = (columnIndex: number): void => { };
    public showColumnFormatModal = (columnIndex: number): void => { };

    getViewStateCellEdit(): ViewStateCellEdit { return this.viewStateCellEdit; }
    getViewStateColumns(): ViewStateColumns { return this.viewStateColumns; }
    getInsertColumnManager(): InsertColumnManager { return this.insertColumnManager; }

    constructor( ) {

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
        // Commented out for FF: setViewInfo completes before initialize is called, resulting in a blank grid (to be refresh w/ a view switch)
        // Chrome and others don't have this problem though
        //this._viewTable.setViewRecs(this.viewRecManager.viewRecTypeId, [], this.viewRecManager.viewGroupRecFactory, this.viewRecManager.viewGroupRecFactoryParams);
    }

    get grid(): FlexGridUpdatableWrapper {
        return this._grid;
    }

    // temp
    // public filterClicked() {

    //     TestPlace.testMe();
    // }

    getDescriptionOrNameFieldName(): string {
        return this.descriptionOrNameFieldName;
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

    public setSelectionByRowIdAndFieldName(id: string, fieldName: string): boolean {
      let found = false;
      if (id) {
        if (this.batchGridOpActive()) {
            this._batchForRefresh.selectedFieldName = fieldName;
            this._batchForRefresh.selectedId = id;
        }

        let rowIndex = this._viewTable.getRowIndexFromId(id);
        if (rowIndex >= 0) {
          if ( ! fieldName) {
            if ( ! this.batchGridOpActive()) {
                this._grid.setSelectionToCell(rowIndex, 0);
            }     
            found = true;
          } else {
            let columnInfo = this.columns.firstOrDefault(columnInfo => columnInfo.fieldName == fieldName);
            if (columnInfo) {
                let colIndex = this.columns.indexOf(columnInfo);

                if (rowIndex >= 0 && colIndex >= 0) {
                  if ( ! this.batchGridOpActive()) {
                      this._grid.setSelectionToCell(rowIndex, colIndex);
                  }

                  found = true;
              }
            }
          }
        }
      }

      return found;
    }
    
    public setSelectionByRow(id: string): boolean {
      let found = false;
      if (id) {
        if (this.batchGridOpActive()) {
            this._batchForRefresh.selectedFieldName = undefined;
            this._batchForRefresh.selectedId = id;
        }

        const rowIndex = this._viewTable.getRowIndexFromId(id);
        if (rowIndex >= 0) {
          if ( ! this.batchGridOpActive()) {
              this._grid.setSelectionToRow(rowIndex);
          }     
          found = true;
        }
      }

      return found;
    }

    public setFocusOnGrid()
    {
      if (this._grid)
        this._grid.grid.focus();
    }

    public setSelectionToCell(rowIndex: number, colIndex: number) {
        if (this._grid)
            this._grid.setSelectionToCell(rowIndex, colIndex);
    }

    public setSelectionToColumn(colIndex: number) {
        if (this._grid)
            this._grid.setSelectionToColumn(colIndex);
    }

    public setSelectionToRow(rowIndex: number) {
      if (this._grid)
        this._grid.setSelectionToRow(rowIndex);
    }

    public setSelectionToRows(rowIndex: number, rowIndex2: number) {
      if (this._grid)
        this._grid.setSelectionToRows(rowIndex, rowIndex2);
    }

    public getSelection(): ViewSelection {
        return this._grid? this._grid.currentSelection : new ViewSelection();
    }

    public gridSelectionChangedHandler(newSelection: ViewSelection): void {
        this.selectionChangedSubject.next(newSelection);
    }

    public gridSelectedItemChangedHandler(): void {
      this.selectedItemChangedSubject.next();
    }

    public setRowHeight(rowHeight: number) {
      const rows = this?._grid?.grid?.rows;
      if (rows) {
        rows.forEach(row => {
          row.height = rowHeight;
        });
      }
    }

    public getSelectedRows(): ViewRow[] {
        return this._grid ? this._grid.getSelectedRows() : [];
    }

    public getSelectedCellRows(): ViewRow[] {
      return this._grid ? this._grid.getSelectedCellRows() : [];
  }

    public getSelectedCellIndexes(): { rowIndex: number, colIndex: number }[] {
        return this._grid ? this._grid.getSelectedCells() : [];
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

        const valueSrc = this.getFieldValue(dataItemSrc, fieldName);
        return this.setFieldValue(dataItemDst, fieldName, valueSrc);
    }

    public fieldChangeRequiresRetotal(dataItem: object, fieldName: string): boolean {
        if (this.viewRecManager.fieldChangeCheckerRequiresRetotal)
            return this.viewRecManager.fieldChangeCheckerRequiresRetotal(dataItem, fieldName);

        return false;
    }

    public fieldChangeAllowed(dataItem: object, fieldName: string, changeMethod: ChangeMethod): boolean {
        if (this.viewRecManager.fieldChangeCheckerAllowed)
            return this.viewRecManager.fieldChangeCheckerAllowed(dataItem, fieldName, changeMethod);

        return true;
    }

    public recordDeleteAllowed(dataItem: object, changeMethod = ChangeMethod.RowDelete): boolean {
        if (this.viewRecManager.recordDeleteCheckerAllowed)
            return this.viewRecManager.recordDeleteCheckerAllowed(dataItem, changeMethod);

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
        if (this.viewRecManager.recordTypeIdGetter)
            return this.viewRecManager.recordTypeIdGetter(dataItem);

        const typeIdFieldName = "typeId";
        const typeId = dataItem[typeIdFieldName];
        if (typeId !== undefined)
            return typeId;

        return "typeId as constructor: " + dataItem.constructor;
    }

    // this is to process user changes (edits, filldowns, pastes, etc)
    // return true if the change went through.  The change can return false if the new field value is same as
    // the old field value, or if the change was reject due to breaking some sort of rules
    public userChangedField(dataItem: object, fieldName: string, oldValue: any, newValue: any): boolean {
        //const oldValue = this.getFieldValue(dataItem, fieldName);
        //const newValue = value;
        //const oldType = typeof oldValue;
        //const newType = typeof newValue;

        // was there a change actually made?
        if (oldValue === newValue)
            return false;

        // user can do do this in the case of deleting a wbs assignment
        //if (newValue === undefined)
        //    return false;

        // was there a change actually made (if we treat undefined original value as default type value)?
        if (oldValue === undefined) {
            if (newValue === 0 || newValue === "" || newValue === false)
                return false;
        }
        if (newValue === undefined) {
          if (oldValue === 0 || oldValue === "" || oldValue === false)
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
        this._viewTable.viewRowCreate = this._viewRecManager.viewRowCreate;
        this._viewTable.objectTotalsCompleteNotify = this._viewRecManager.viewGroupRecTotalsComplete;
        this._viewTable.objectTotalsAddSubtractZero = this._viewRecManager.viewGroupRecAddSubtractZero;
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

    setViewInfo(viewInfo: ViewInfo, reason?: ViewTableRowsChangedReason): boolean {
        // deal with bad tests
        if ( ! viewInfo)
          viewInfo = new ViewInfo("", "empty");

        let refreshRows = true;
        let previousViewInfo = this._viewInfo;
        const sameViewRecTypeId = viewInfo.viewRecTypeId === previousViewInfo.viewRecTypeId;

        const sameSortsAndConditions = ViewInfo.sortsMatch(previousViewInfo.sorts, viewInfo.sorts) && ViewInfo.conditionsMatch(previousViewInfo.conditions, viewInfo.conditions);
        if (sameSortsAndConditions && sameViewRecTypeId)
          refreshRows = false;

        this._viewInfo = viewInfo;
        this.viewRecTypeId = viewInfo.viewRecTypeId;

        // TODO if (ViewInfo.columnsMatch(previousViewInfo.columns, viewInfo.columns) && previousViewInfo.freezeColumnsFieldName == viewInfo.freezeColumnsFieldName)
        this.updateColumns(this._viewInfo.columns);
        this.viewStateColumns.setFrozenColumnByFieldName(this._viewInfo.freezeColumnsFieldName);
        
        this.viewRecManager.descriptionOrNameFieldName = viewInfo.descriptionOrNameFieldName;
        //this._freezeColumnsFieldName = viewInfo.freezeColumnsFieldName;
        this.resetDetailItemLevel();

        if ( ! sameViewRecTypeId) {        
          this.createFooterRowDataItem();
          this.updateFooterRow();
        }

        if (this.forceNextRowRefresh) {
            this.forceNextRowRefresh = false;
            refreshRows = true;
        }

        if (refreshRows) {
            const viewRecs = this.viewRecManager.getViewRecs();

            this._viewTable.setViewRecs(
                this.viewRecManager.viewRecTypeId,
                viewRecs,
                this.viewRecManager.viewGroupRecFactory,
                this.viewRecManager.viewGroupRecFactoryParams);
            
            if (this._grid)
                this.refreshGrid(reason ?? ViewTableRowsChangedReason.view);    
            else if ( ! this.noWaitForGrid) {
                 // _grid may not be ready yet and, if yes, delay calling refreshGrid
                 this.waitforGrid(250, () => {
                    this.refreshGrid(reason ?? ViewTableRowsChangedReason.view);
               });
            }
        } /* TODO: Uncomment when false
        else {
            this.invalidateGrid();
        }*/

        return refreshRows;
    }

    waitforGrid(intervalMilli: number, action: () => void) {
        let count = 2000 / intervalMilli;
        let intervalId = setInterval(() => {
            if (this._grid || count <= 0) {
                clearInterval(intervalId);
                action();
            } else {
                console.log("waiting for grid to exists");
            }
            --count;
        }, intervalMilli);
    }


    // ========================================================
    //
    //  access to the parts of the ViewInfo
    //

    get viewHasBeenEdited(): boolean {
        return this._viewInfo.changedByUser;
    }

    // _viewInfo is always defined
    get columns(): ColumnInfo[] { return this._viewInfo.columns; }
    getColumns(): ColumnInfo[] { return this.columns; }

    get sorts(): ViewSortInfo[] { return this._viewInfo.sorts; }

    set sorts (sorts: ViewSortInfo[])  {
        this._viewInfo.sorts = sorts;
        this._viewInfo.changedByUser = true;
        this.resetDetailItemLevel();
        this.refreshGrid(ViewTableRowsChangedReason.sorts);
    }

    get nonViewInfoConditions(): ViewConditionInfo[] {
        return this._nonViewInfoConditions;
    }

    set nonViewInfoConditions(value: ViewConditionInfo[]) {
        this._nonViewInfoConditions = value;
    }

    get conditions(): ViewConditionInfo[] { return this._viewInfo.conditions; }

    set conditions (conditions: ViewConditionInfo[]) {
        this._viewInfo.conditions = conditions;
        // boolean or cannot be in the first position, so if it is, correct it
        // Don't set 1st condition to AND for MEPTW-3232
        /*if (this._viewInfo.conditions.length > 0 && this._viewInfo.conditions[0].booleanOr)
            this._viewInfo.conditions[0].booleanOr = false;*/

        this._viewInfo.changedByUser = true;
        this.resetDetailItemLevel();
        this.refreshGrid(ViewTableRowsChangedReason.conditions);
    }

    conditionUpdated() {
        this._viewInfo.changedByUser = true;
        this.resetDetailItemLevel();
        this.refreshGrid(ViewTableRowsChangedReason.condition);
    }

    filterChanged(data: {fieldName: string, changeType: FilterChangeTypes, changedByUser?: boolean}) {
        /**
         * MEPTW-3033
         * @param changedByUser -  Set to true for showing an edited tag, if there is a change in default filter view.
        */

        this.viewTableRowsChanged(
            data.changeType === FilterChangeTypes.ConditionChanged || data.changeType === FilterChangeTypes.ConditionInputChanged?
            ViewTableRowsChangedReason.condition:
            ViewTableRowsChangedReason.check
        ).then(rows => {});

        const view = this.getViewInfo();
        /*let changed = false;
        if (data.changeType === FilterChangeTypes.ItemChecked || data.changeType === FilterChangeTypes.ItemUnchecked) {
            if (view.conditions) {
                const vci = view.conditions.mustFind(vc => vc.fieldName === data.fieldName);
                // Ignore checked/unchecked on .Estimate items
                //changed = vci.setOfValuesSourceType !== SetOfValuesSourceTypes.Estimate;
            }
        } else if (data.changeType === FilterChangeTypes.ConditionChanged || data.changeType === FilterChangeTypes.ConditionInputChanged) {
            changed = true;
        }*/
        // Don't clear it when it's set
        if (data.changedByUser && !view.changedByUser) {
            //view.changedByUser = changed;
            // MEPTW-2839: Clicking check boxes/select all/etc marks view edited
            view.changedByUser = true;
        }
    }

    get grandTotalRowInfo(): GrandTotalRowInfo | undefined {
        return this._viewInfo.grandTotalRowInfo;
    }

    get viewTable(): ViewTable {
        return this._viewTable;
    }
    getViewTable(): ViewTable {
        return this._viewTable;
    }

    get viewHasGrouping(): boolean {
        for (let ix = 0; ix < this.sorts.length; ++ix) {
            if (this.sorts[ix].grouping !== GroupMode.None)
                return true;
        }

        return false;
    }

    public setFrozenColumnCount(index: number) {
        if (index >= 0 && index < this.columns.length && this._grid ) {
            this._grid.setFrozenColumns(index);
        }
    }

    public getFrozenColumnCount(): number {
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

    public invalidateGrid(fullRefresh = true) {
        if (this._grid)
            this._grid.invalidate(fullRefresh);
    }

    public getSelectedColumnIndexes(): number[] {
        let temp: number[] = [];
        if (this._grid)
            temp = this._grid.getSelectedColumnIndexes();

        return temp;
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
        
        // if a column gets hidden, it loses the frozen state
        if (this._viewInfo.freezeColumnsFieldName) {
            const find = this.columns.firstOrDefault(ci => ci.fieldName == this._viewInfo.freezeColumnsFieldName);
            if (find && find.hidden)
                this._viewInfo.freezeColumnsFieldName = "";
        }

        this.viewStateColumns.setFrozenColumnByFieldName(this._viewInfo.freezeColumnsFieldName);

        //if (byUser)
        //    this._viewInfoLoader.updateViewInfo(this._viewInfo);
    }

    restoreView(view: ViewInfo, viewInfoLoader: ViewInfoLoader): ViewInfo {
        const found = viewInfoLoader.restoreView(view);
        if (this._viewInfo && this._viewInfo.id === view.id) {
            this._viewInfo = found;
        }
        return found;
    }

    private createFooterRowDataItem() {
        const template = this.viewRecManager.createBlankItem(this.viewRecManager.viewRecTypeId, true);
        if (this.viewRecManager.viewGroupRecFactory) {
            this._viewRecTotals = this.viewRecManager.viewGroupRecFactory(false, this.viewRecManager.viewGroupRecFactoryParams, template, ViewRecGroupType.GrandTotal);
            this._viewRecTotals.groupType = ViewRecGroupType.GrandTotal;
            if (this.descriptionOrNameFieldName)
                this._viewRecTotals[this.descriptionOrNameFieldName] = this._footerDescriptionOrName;
        }
        this._viewTable.viewRecTotals = this._viewRecTotals;
    }

    public setFooterDescriptionOrName(newTextValue: string) {
        this._footerDescriptionOrName = newTextValue;
        // if (this._viewRecTotals && this.descriptionOrNameFieldName) {
        //     this._viewRecTotals[this.descriptionOrNameFieldName] = newTextValue;
        // }
    }

    public gridDataHasChanged(): void {
        const viewRecs = this.viewRecManager.getViewRecs();
        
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


    public refreshGrid(reason: ViewTableRowsChangedReason, whenDone?: (rows: ViewRow[]) => void) {
        if (this.batchGridOpActive())
            return;

        // we must be have been called before all work has been done setting up the grid
        if (this._grid) {
            if (reason === ViewTableRowsChangedReason.refresh || reason == ViewTableRowsChangedReason.refreshSynchronous) {
                const viewRecs = this.viewRecManager.getViewRecs();

                this._viewTable.setViewRecs(
                    this.viewRecManager.viewRecTypeId,
                    viewRecs,
                    this.viewRecManager.viewGroupRecFactory,
                    this.viewRecManager.viewGroupRecFactoryParams);
            }
            if (this.doSyncViewChange || reason == ViewTableRowsChangedReason.synchronous || reason == ViewTableRowsChangedReason.refreshSynchronous) {
              let rows = this.viewTableRowsChangedSync(reason);
              if (whenDone)
                whenDone(rows);
            } else {
                this.viewTableRowsChanged(reason).then((rows: ViewRow[]) => {

                    // Commented out for code coverage
                    //this.dumpRowStatsToConsole(rows);

                    if (whenDone)
                        whenDone(rows);
                    // autoSizeRows is costly and may freeze flexGrid for quite a while
                    // Moreover, all row heights are 38px for now, and will be shorter in the future
                    // this.grid.grid.autoSizeRows(0, rows.length);
                });
            }
        }
    }

    batchGridOpBegin(reason = ViewTableRowsChangedReason.refreshSynchronous) {
      if (this._batchForRefresh.count === 0) {
          this._batchForRefresh.selectedFieldName = "";
          this._batchForRefresh.selectedId = "";        
          this._batchForRefresh.reason = reason;
      }
    
      ++this._batchForRefresh.count;
    }

    batchGridOpActive(): boolean {
       return (this._batchForRefresh.count !== 0);
    }

    batchGridOpEnd() {
      --this._batchForRefresh.count;
      if (this._batchForRefresh.count === 0) {
          this.refreshGrid(this._batchForRefresh.reason, () => this.gridSelectedItemChangedHandler());
          this._viewTable.totalizeTable(this.sorts);
          if (this._batchForRefresh.selectedId) {
              // tslint:disable-next-line: triple-equals
              if (this._batchForRefresh.selectedFieldName == undefined)
                this.setSelectionByRow(this._batchForRefresh.selectedId);
              else
                this.setSelectionByRowIdAndFieldName(this._batchForRefresh.selectedId, this._batchForRefresh.selectedFieldName);
          }
      }
    }
  
    public clearGridRows() {
        this.updateRows([]);
        if (this._grid)
            this._grid.invalidate(true);
    }

    public updateFooterRow() {
        // we must be have been called before all work has been done setting up the grid
        if (this._grid)
            this._grid.updateFooterRow(new ViewRow(this._viewRecTotals));
    }

    public getFooterRow(): ViewGroupRow {
      return new ViewGroupRow(this._viewRecTotals);
    }

    public getColumnAtIndex(index: number): ColumnInfo {
        let columnInfo: ColumnInfo;

        if (index >= 0 && index < this.columns.length)
            columnInfo = this.columns[index];

        return columnInfo;
    }


    // This will return undefined if the index that is passed in indexes a row that is not a valid dataitem row.
    // So if this index is the row at the bottom of the grid, that has no data but you are allowed to
    // select (for things like PasteInsert), then you will get a undefined
    public getRowAtIndex(index: number): ViewRow {
        let row: ViewRow = undefined;
        if (this.grid && this.grid.grid && index >= 0 && index < this.grid.grid.rows.length)
            row = this.grid.grid.rows[index] as ViewRow;
        return row;
    }

    public getCellData(rowIndex: number, colIndex: number): string {
        let data = '';        
        const columnInfo = this.getColumnAtIndex(colIndex);        
        const rowInfo = this.getRowAtIndex(rowIndex);  
        data = this.getFormattedGridText(rowInfo, columnInfo);
        return data;
    }
    
    public getRowCount(): number {
        return this.viewTable.getRowCount();
    }
    
    public viewTableRowsChanged(reason: ViewTableRowsChangedReason): Promise<Array<ViewRow>> {
        return new Promise((resolve, reject) => {
            try {
                const rows =
                    this._viewTable.createSortedAndGroupedRows(this.sorts,
                        this.nonViewInfoConditions,
                        this.conditions,
                        this.grandTotalRowInfo);

                this.updateRows(rows);
                this.updateFooterRow();

                resolve(rows);
            } catch (ex) {
                reject(Error(ex));
            }
            //console.log("viewTableRowsChanged 2");
            //ViewUtils.clearProgress();

            // in the event the ItemFormatter is doing anything with cell colors or
            // such, we need to invalidate the grid to besure those cells are refreshed
            // using current data
            this.invalidateGrid();
        });
    }

    public viewTableRowsChangedSync(reason: ViewTableRowsChangedReason): Array<ViewRow> {
        let rows: ViewRow[] = []
        try {
            rows =
                this._viewTable.createSortedAndGroupedRows(this.sorts,
                    this.nonViewInfoConditions,
                    this.conditions,
                    this.grandTotalRowInfo);

            this.updateRows(rows);
            this.updateFooterRow();
        } catch (ex) {
            
        }
        //console.log("viewTableRowsChanged 2");
        //ViewUtils.clearProgress();

        // in the event the ItemFormatter is doing anything with cell colors or
        // such, we need to invalidate the grid to besure those cells are refreshed
        // using current data
        this.invalidateGrid();

        return rows;
    }

    public removeGridRowsByIds(ids: string[]) {
        const rowIndexes = ids.map(id => this._viewTable.getRowIndexFromId(id));
        this._viewTable.removeViewRecsByIds(ids);

        if (this._grid) {
            this._grid.removeRowsByIndexes(rowIndexes);
        }

        this.refreshGridAfterAddOrRemove();
    }

    public refreshGridAfterAddOrRemove(sychronous = false) {
        if ( ! this.batchGridOpActive())
            this._viewTable.totalizeTable(this.sorts);

        // Refresh grid to add dummies if needed
        this.refreshGrid(sychronous ? ViewTableRowsChangedReason.synchronous : ViewTableRowsChangedReason.rows, () => this.gridSelectedItemChangedHandler());
    }

    public totalizeTable(totalingFieldNames?: string[]) {
        let save: string[] = undefined;
        if (totalingFieldNames) {
            save = this._viewTable.totalingFieldNames;
            this._viewTable.totalingFieldNames = totalingFieldNames;
        }
        
        this._viewTable.totalizeTable(this.sorts);
        if (save)
            this._viewTable.totalingFieldNames = save;
    }


    /* TODO: Uncomment if needed
    private dumpRowStatsToConsole(rows: ViewRow[]) {
        return;

        const testAccessSpeed = rows.length < 1000; // just curious
        if (testAccessSpeed && this.columns) {
            const timeStart = Date.now();
            let cellCount = 0;
            let charCount = 0;
            let rowIndex = 0;
            rows.forEach(row => {
                let rowOfText = "";
                ++rowIndex;
                this.columns.forEach(column => {

                    const value = this.getFieldValue(row.dataItem, column.fieldName);
                    const viewRec = row.dataItem as ViewRec;
                    let valueString = "";
                    if (value === null)
                        valueString = "<null>";
                    //else if (value === undefined)
                    //    valueString = "<undefined>";
                    else
                        valueString = FormatValue.format(viewRec, value, column.fieldName, column.dataType, column.format);

                    rowOfText += valueString + "\t";

                    ++cellCount;
                    if (typeof valueString === "string")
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
    }*/

    // this is a default way of querying for deleting the selection.  If you have specific needs for selection deletion, write you own
    // deletion code.  DO NOT add code specific to certain record types here!
    // the 'onlyIfAll' paremter determines whether the query return true is *any* of the cells/rows can be deleted or if *all* can be deleted
    queryDeleteSelection(onlyIfAll: boolean, transform?: (viewRec: ViewRec, value: any, fieldName: string) => {value: any, fieldName: string}): boolean {
        if (!this._grid) {
          return false;
        }
        
        let allowed = false;
        const selection = this.getSelection();

        if ( ! selection.isRowSelection) {
            const cells = this.getSelectedCellIndexes();

            if (cells !== undefined) {
                try {
                    for (let index = 0; index < cells.length; ++index) {
                        const cell = cells[index];
                        const column = this.columns[cell.colIndex];
                        let fieldName = column.fieldName
                        const row = this.viewTable.getRowByIndex(cell.rowIndex);

                        if (ViewRow.isDataItemRow(row)) {
                            const viewRec = row.dataItem;

                            if (transform) {
                                const transformed = transform(viewRec, undefined, fieldName);
                                if (transformed) {
                                  fieldName = transformed.fieldName;
                                }    
                            }
                            
                            allowed = this.fieldChangeAllowed(viewRec, fieldName, ChangeMethod.CellDelete);
                            if (allowed) {
                                if ( ! onlyIfAll)
                                    break;
                            } else {
                                if (onlyIfAll)
                                    break;
                            }
                        }
                    }
                } catch (ex) {
                  let msg = ex.message;
                }
            }
        } else {
            const rows = this.getSelectedRows();

            if (rows !== undefined) {
                try {
                    this.viewRecManager.batchChangeBegin(ChangeType.Delete, ChangeMethod.RowDelete);
                    for (let index = 0; index < rows.length; ++index) {
                        const row = rows[index];
                        if (ViewRow.isDataItemRow(row)) {
                            const viewRec = row.dataItem as ViewRec;
                            allowed = this.recordDeleteAllowed(viewRec, ChangeMethod.RowDelete);

                            if (allowed) {
                              if ( ! onlyIfAll)
                                  break;
                          } else {
                              if (onlyIfAll)
                                  break;
                          }
                      }
                    }
                } catch (ex) {
                    let msg = ex.message;
                }
            }
        }
    }

    // this is a default way of deleting the selection.  If you have specific needs for selection deletion, write you own
    // deletion code.  DO NOT add code specific to certain record types here!
    deleteSelection(transform?: (viewRec: ViewRec, value: any, fieldName: string) => {value: any, fieldName: string}) {
        if (!this._grid) {
            return;
        }
        const selection = this.getSelection();

        if ( ! selection.isRowSelection) {
            const cells = this.getSelectedCellIndexes();

            if (cells !== undefined) {
                try {
                    // deleting cells is actually updating cells to the default "empty" value
                        this.viewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.CellDelete);

                    cells.forEach(cell => {
                        const column = this.columns[cell.colIndex];

                        const dataType = column.dataType;
                        let value: number | string | boolean | Date;
                        let fieldName = column.fieldName
                        const row = this.viewTable.getRowByIndex(cell.rowIndex);

                        if (dataType === DataType.String)
                            value = "";
                        else if (dataType === DataType.Number)
                            value = 0;
                        else if (dataType === DataType.Boolean)
                            value = false;
                        /* TODO: Uncomment when needed
                        else if (dataType === DataType.Date)
                            value = new Date(0);*/

                        if (ViewRow.isDataItemRow(row)) {
                            const viewRec = row.dataItem;
                                
                            if (transform) {
                                const transformed = transform(viewRec, value, fieldName);
                                if (transformed) {
                                    value = transformed.value;
                                    fieldName = transformed.fieldName;
                                }
                            }
                        
                            if (value !== undefined) {
                                this.applyUserChange(viewRec, fieldName, value, ChangeMethod.CellDelete);
                            }
                        }
                    });
                } finally {
                        this.viewRecManager.batchChangeEnd(ChangeType.Update);
                }
            }
        } else {
            const rows = this.getSelectedRows();

            if (rows !== undefined) {
                const ids = [];

                try {
                    this.viewRecManager.batchChangeBegin(ChangeType.Delete,  ChangeMethod.RowDelete);
                    rows.forEach(row => {
                        if (ViewRow.isDataItemRow(row)) {
                            const viewRec = row.dataItem as ViewRec;
                            const canDelete = this.recordDeleteAllowed(viewRec, ChangeMethod.RowDelete);
                            
                            if (canDelete) {
                            ids.push(viewRec.id);

                            this.viewRecManager.rowWasDeleted(viewRec, ChangeMethod.RowDelete);
                        }
                        }
                    });

                } finally {
                    this.viewRecManager.batchChangeEnd(ChangeType.Delete);
                }

                this.removeGridRowsByIds(ids);
            }
        }
    }

    // this is a default way to do filldown.  If you have specific needs for filldown, write you own
    // filldown code.  DO NOT add code specific to certain record types here!    
    public filldown(transform?: (viewRec: ViewRec, value: any, fieldName: string) => {value: any, fieldName: string}): boolean {

      const ranges = this.getSelection().ranges;
      const range = ranges[0];
      const c1 = range.leftColumn;
      const c2 = range.rightColumn;
  
      for (let c = c1; c <= c2; c++) {
          //if flexgrid.anchorCursor==true then:
          //row1 is the first selected row in a range (top row if the user extended the selection downwards, bottom if the user extended upwards)
          //row2 is the last selected row in a range (bottom row if the user extended the selection downwards, top if the user extended upwards)
  
          //so row1 contains the value we are filling from
          const row = this.viewTable.getRowByIndex(range.row1);
          const dataItem = row.dataItem;
          let fieldName = this.columns[c].fieldName;
          let value = this.getFieldValue(dataItem, fieldName);
          if (transform) {
              const transformed = transform(dataItem, value, fieldName);
              if (transformed) {
                value = transformed.value;
                fieldName = transformed.fieldName;
              }    
          }
  
          let r1 = range.topRow; //always the top row regardless of the selection direction
          let r2 = range.bottomRow; //always the bottom row regardless of the selection direction
  
          //console.log("filldown col", c, value);
  
          //but don't set the value on the row we are filling from!
          if (range.row1 < range.row2) //we are filling down
              ++r1; //so don't include the first row
          else //we are filling up
              --r2; //so don't include the bottom row
  
          try {
              this.viewRecManager.batchChangeBegin(ChangeType.Update,  ChangeMethod.CellFillDown);
  
              //fill the value
              for (let r = r1; r <= r2; r++) {
                  const row = this.viewTable.getRowByIndex(r);
                  // applyUserChange will call fieldChangeAllowed, which can choose to 
                  // skip group rows if desired
                  if (ViewRow.isDataItemRow(row)) {
                      const item = row.dataItem;
  
                      this.applyUserChange(item, fieldName, value, ChangeMethod.CellFillDown);
                  }
              }
          } finally {
              this.viewRecManager.batchChangeEnd(ChangeType.Update);
          }
      }
  
      return true;
    }
  
    // this is a default way of query filldown the selection.  If you have specific needs for query filldown, write you own
    // filldown code.  DO NOT add code specific to certain record types here!       
    public queryFilldown(onlyIfAll: boolean): boolean {
        const ranges = this.getSelection().ranges;
        const columns = this.columns;
        const rows = this.getSelectedRows();
        let allow = false;
  
        //Don't handle filldown when multiple ranges are selected
        if (ranges.length === 1) {
            //The one range (single block of cells)
            const selection = ranges[0];
  
            //Can't filldown if only one row is selected
            if (selection.row1 !== selection.row2) {
                //Don't allow filldown when whole rows are selected.
                allow = !(selection.column1 === 0 && selection.column2 === columns.length - 1);
                if (allow) {
                    if (rows && rows.length) {
                        allow = selection.column1 === selection.column2;
                        if (allow && columns[selection.column1]) {
                          const fieldName = columns[selection.column1].fieldName;
                          for (let ix = 0; ix < rows.length; ix++) {
                                const dataItem = rows[ix].dataItem;
                                allow = this.fieldChangeAllowed(dataItem, fieldName, ChangeMethod.CellFillDown);
  
                                if (! allow && onlyIfAll)
                                    break;
                                else if (allow && ! onlyIfAll)
                                    break;
                            }
                        }
                    }
                }
            }
        }
      
        return allow;
    }
  

    //=====================================================================================
    //
    // field changes
    //


    private fieldChangeTimerExpired() {
        //const updateStatusBarWithCurrent = this._fieldChangeOnCurrent;
        const updateTotals = this._fieldChangeInvalidatedTotals;

        this._fieldChangeTimer = 0;
        this._fieldChangeOnCurrent = false;
        this._fieldChangeInvalidatedTotals = false;
        /*
        if (updateStatusBarWithCurrent) {
            const viewRecCurrent: ViewRec = this._grid ? this._grid.currentItem : undefined;
            //const viewRecForStatus = this.getStatusBarEntriesItem(viewRecCurrent);
            
            this._messageService.sendMessage({
                id: "",
                type: StatusBarMessages.updateStatusEntryValues,
                content: {
                    viewRec: viewRecForStatus
                }
            });
        }*/

        if (updateTotals) {
            setTimeout(() => {
                this._viewTable.totalizeTable(this.sorts);
            });

            if (this._viewTable.viewRecTotals) {
                setTimeout(() => {
                    this._viewTable.totalizeViewRecs(this._viewTable.viewRecTotals);
                });
            }
        }
    }

    // lets the view know that something changed.  The View then checks to see if that record (or records) is even in the view and
    // then sets a timer to repond to the fact that something changed
    public notifyFieldChanged(viewRecIn: ViewRec, typeId: string, fieldName: string, method: ChangeMethod): boolean {

        //users of viewState can subscribe to this if they want
        this.itemFieldChangedSubject.next({id: viewRecIn.id, fieldName: fieldName, method: method});

        // so there may be a change coming in to a record that is a child or sibling of a record being displayed in the grid,
        // so we want to resolve the change into the possible affected items actually in the grid (and also the corresponding
        // fieldName could change).
        const recsAndField = this.viewRecManager.resolveToRecsAndField(viewRecIn, fieldName, this.viewRecTypeId);

        recsAndField.viewRecs.forEach(viewRec => {
            // For strange reason, this may return undefined!
            //typeId = this.getRecTypeId(viewRec);
            if (viewRec['typeId'] === this.viewRecTypeId && this.viewTable.getViewRecById(viewRec.id)) {

                if (this._grid && this._grid.isCurrentGridItem(typeId, viewRec.id))
                    this._fieldChangeOnCurrent = true;

                if (this.fieldChangeRequiresRetotal(viewRec, recsAndField.fieldName))
                    this._fieldChangeInvalidatedTotals = true;

                // Wait a bit before we react to changes made.
                // If there is a timer already, cancel and restart - another change came in
                if (this._fieldChangeTimer !== undefined)
                    clearTimeout(this._fieldChangeTimer);

                this._fieldChangeTimer = window.setTimeout(() => this.fieldChangeTimerExpired(), this._fieldChangeMilliPause);
                //this._fieldChangeTimer = setTimeout(() => this.fieldChangeTimerExpired(), this._fieldChangeMilliPause);
            }
        });

        return true;
    }

    public applyUserChange(viewRec: ViewRec, fieldName: string, value: any, method: ChangeMethod, recTypeId: string = this.viewTable.viewRecTypeId): boolean {
        //const recTypeId = this.viewTable.viewRecTypeId;
        let changed = false;
        // change the record in the estimate so that recalc gets forced.  The grid will push the value to the record (eventually)
        if (viewRec !== undefined) {
            // TODO resolve this
            let //recTypesMatch = this.getRecTypeId(viewRec) === recTypeId;
            recTypesMatch = true;

            if (recTypesMatch && this.fieldChangeAllowed(viewRec, fieldName, method)) {
                if (this.userChangedField(viewRec, fieldName, this.getFieldValue(viewRec, fieldName), value)) {
                    changed = true;
                    // For unit AC, it's called when deleting unit in AC
                    this.viewRecManager.fieldWasChanged(viewRec, fieldName, value, method);

                    // tell the view that this record change so that it can do things like retotal the table and
                    // update the status bar.  That is , assuming the record is in this view - it might not be!
                    this.notifyFieldChanged(viewRec, this.viewRecTypeId, fieldName, method);

                    // Do it later?
                    // DVR, we do *NOT* do this at all.  The user gets to refresh the grid using the toolbar refresh command when they want to.
                    //if (this._viewInfo.conditions && this._viewInfo.conditions.any(vci => vci.fieldName === fieldName)) {
                    //    this.viewTableRowsChanged(ViewTableRowsChangedReason.rows);
                    //}
                }
            }
        }

        return changed;
    }
    
    public applyUserTrackableChange(viewRec: ViewRec, trackableChangeUpdate: TrackableChangeUpdate, forceChange: boolean, uiContext?: object): boolean {
      //const recTypeId = this.viewTable.viewRecTypeId;
      let changed = false;
      // change the record in the estimate so that recalc gets forced.  The grid will push the value to the record (eventually)
      if (viewRec !== undefined) {
          // TODO resolve this
          let //recTypesMatch = this.getRecTypeId(viewRec) === recTypeId;
          recTypesMatch = true;
          const fieldName = trackableChangeUpdate.baseChangeFieldName;
          const method = trackableChangeUpdate.changeMethod;
          if (recTypesMatch && this.fieldChangeAllowed(viewRec, fieldName, method)) {
            const fromValue = FieldPath.getValueFromPropertyPath(trackableChangeUpdate.fromValues, fieldName);
            const toValue = FieldPath.getValueFromPropertyPath(trackableChangeUpdate.toValues, fieldName);
            if (forceChange || this.userChangedField(viewRec, fieldName, fromValue, toValue)) {
                  changed = true;
                  // For unit AC, it's called when deleting unit in AC
                  this.viewRecManager.fieldWasChangedTrackableChange(viewRec, trackableChangeUpdate, uiContext);

                  // tell the view that this record change so that it can do things like retotal the table and
                  // update the status bar.  That is , assuming the record is in this view - it might not be!
                  this.notifyFieldChanged(viewRec, this.viewRecTypeId, fieldName, method);
              }
          }
      }

      return changed;
  }

    /* this is just an idea
    public batchChangeUpdateBegin() {
        this.viewRecManager.batchChangeBegin(ChangeType.Update);
    }

    public batchChangeUpdateEnd() {
        this.viewRecManager.batchChangeEnd(ChangeType.Update);
    }

    public batchChangeAddBegin() {
        this.viewRecManager.batchChangeBegin(ChangeType.Add);
    }

    public batchChangeAddEnd() {
        this.viewRecManager.batchChangeEnd(ChangeType.Add);
    }

    public batchChangeDeleteBegin() {
        this.viewRecManager.batchChangeBegin(ChangeType.Delete);
    }

    public batchChangeDeleteEnd() {
        this.viewRecManager.batchChangeEnd(ChangeType.Delete);
    }
    */
   
    public columnToLeftIsHidden(which: number | ColumnInfo): boolean {
        return this.viewStateColumns.columnToLeftIsHidden(which);
    }

    public columnToRightIsHidden(which: number | ColumnInfo): boolean {
        return this.viewStateColumns.columnToRightIsHidden(which);
    }

    public getFieldValueTextStyle(row: ViewRow, fieldName: string, dataType: DataType): CssStyleOverride {
      const value = ViewRow.isDataItemRow(row) ? this.getFieldValue(row.dataItem, fieldName) : "";
      let style: CssStyleOverride;

      if (this.viewRecManager.fieldValueStyler)
          style = this.viewRecManager.fieldValueStyler(row, value, fieldName, dataType);

      return style;
    }

    public getFormattedGridText(row: { dataItem: object }, column: ColumnInfo) {
        if (ViewRow.isDataItemRow(row) && column !== undefined) {
          // if (column.dataType == DataType.String && column.valueToTextMap && column.valueToTextMap.length)  {
          //   const value = this.getFieldValue(row.dataItem, column.fieldName);
          //   return ValueToText.lookupValueText(column.valueToTextMap, value);
          // }

          return this.getFormattedText(row.dataItem, column.fieldName, column.dataType, column.format, column.valueToTextMap);
        }
        return "";
    }

    public getFormattedText(dataItem: object, fieldName: string, dataType: DataType, formatString: string, valueToTextMap: ValueToText[]): string {
        const value = this.getFieldValue(dataItem, fieldName);
        let text = "";

        if (this.viewRecManager.fieldValueFormatter)
            text = this.viewRecManager.fieldValueFormatter(dataItem, value, fieldName, dataType, formatString, valueToTextMap);
        else if (dataItem)
            text = FormatValue.format(dataItem, value, fieldName, dataType, formatString);

        return text;
    }

    public getFormattedGridFooterText(row: { dataItem: object }, column: ColumnInfo) {//, additionalFieldNames?: (fieldName: string) => boolean): string {
        let displayText = "";

        if (column && column.fieldName && row && row.dataItem) {
            const fieldName = column.fieldName;

            let showData = false;
            if (this.viewRecManager.totalingFieldNames.indexOf(fieldName) >= 0) {
                showData = true;
            } else if (fieldName == this.descriptionOrNameFieldName) {
                showData = true;
            } else if (this.includeFieldOnTotalsBar && this.includeFieldOnTotalsBar(fieldName)) {
                showData = true;
            }

            if (showData) {
                displayText = this.getFormattedGridText(row, column);
            }
        }

        return displayText;
    }

    // public getFormattedGridFooterTextWithTrans(row: { dataItem: object }, column: ColumnInfo, translatedString: string): string {
    //     let displayText = "";
    //     if (column && column.fieldName === this.descriptionOrNameFieldName) {
    //         if (translatedString)
    //             displayText = translatedString;
    //     } else {
    //         displayText = this.getFormattedGridFooterText(row, column, (fieldName: string) => this.includeFieldOnTotalsBar(fieldName));
    //     }

    //     return displayText;
    // }

    public includeFieldOnTotalsBar(fieldName: string): boolean {
        let include = false;
        if (this.viewRecManager) {
            include = this.viewRecManager.totalsBarAdditionalFieldNames.indexOf(fieldName) >= 0;
        }

        return include;
    }

    public getRowHeaderText(row: ViewRow | ViewGroupRow/* | WjGroupRow | WjRow*/): string {
      let text = "";
      if (ViewRow.isDataItemRow(row)) {
          text += (row.index + 1) + "  ";
      }
      return text;
    }

    public getRowHeaderIcon(row: ViewRow | ViewGroupRow): string {
      let text = "";
      if (ViewRow.isDataItemRow(row)) {
          if (row instanceof ViewGroupRow)
              text = row.isCollapsed ? this.expandChar : this.collapseChar;
      }
      return text;
    }

    getDetailItemLevel(): number {
        return this.detailItemLevel;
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

    // this code used to live in the FlexGridUpdateableWrapper as itemStyler() 
    updateCssStyleForCell(style: CSSStyleDeclaration, cellType: GridCellType, row: ViewRow, column: ColumnInfo): void {
      if ( ! (column && row))
          return;

          // for now only hand cells, not rowheaders, column headers, etc
      if (cellType !== GridCellType.Cell && cellType !== GridCellType.ColumnFooter)
          return;

      const viewState = this;
      // make sure any property you change on the style in this method is part 
      // of class CssStyleOverride and has an initial value return by CssStyleOverride.initialValues()
      //
      const overrideStyle = viewState.getFieldValueTextStyle(row, column.fieldName, column.dataType);

      let detailItemLevel = viewState.getDetailItemLevel();
      let level = detailItemLevel;

      const parentRow = row.parentRow;
      if (parentRow && !(row instanceof ViewGroupRow)) {
          if (parentRow instanceof ViewGroupRow) {
              const groupRow = parentRow as ViewGroupRow;

              level = groupRow.level + 1;
          }
      } else if (viewState.itemsHaveLevels){
        if (typeof row.dataItem.level == "number")
          level = row.dataItem.level;
      }

      const isGroupRow = row instanceof ViewGroupRow || row instanceof ViewGroupEndRow;

      // Use hierarchical indentation/color
      if (row instanceof ViewGroupRow) {
          const groupRow = row as ViewGroupRow;
          level = groupRow.level;
      }

      let color = "black";
      let weight = "normal";
      let textIndent = "0px"
      
      if (column.fieldName === viewState.getDescriptionOrNameFieldName()) {
          textIndent = "" + (level * 20) + "px";
      }

      // TODO:
      // these numbers are just an idea for progressive lightening of color for each level.
      // but you rapidly run out of lightness.  Finding numbers that
      // work well for a three or four level grouping does not work so well for a 6 or 7 one.
      // so we distribut the levels accross 30/100 of HSL lightness  
      if (isGroupRow) {
          const numberOfLevels = viewState.getDetailItemLevel();
          const starting = 50
          const increment = 30/numberOfLevels;
              
          const lightness = starting + (level * increment);
          color = `hsl(240, 75%, ${lightness}%)`;
          weight = "bold";
      }
          
      style.color = color;
      style.textIndent = textIndent;
      style.fontWeight = weight;

      if (overrideStyle) {
          Object.keys(overrideStyle).forEach(key => {
            if (overrideStyle[key] != undefined)
                style[key] = overrideStyle[key];
          });

          if (overrideStyle.fontStyle === "italic" && column.align === "right") {
              //if (cell.textContent && cell.textContent.trim()) {
                  // TODO: someone who is good at CSS need sto figure out a way to fix clipping of right-justified italic text
                  // https://stackoverflow.com/questions/26146549/chrome-cuts-off-parts-of-type-on-the-left-firefox-and-ie-display-fine-chrome-b/26147290#26147290
                  // https://stackoverflow.com/questions/38723407/how-to-prevent-a-text-from-overflowing-and-from-being-clipped
                  // https://stackoverflow.com/questions/21460772/right-aligned-italic-text-in-textbox-cut-off

              //}
          }
      }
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
    // This returns undefined if the grid is not focussed on a single valid data cell
    public getFocusCellData(): { row: ViewRow; columnInfo: ColumnInfo; } { 
        const cells = this.getSelectedCellIndexes();
        if ( ! cells || cells.length !== 1 || ! cells[0]) {
            return undefined;
        }

        const cell = cells[0];
        const row = this.getRowAtIndex(cell.rowIndex);
        const columnInfo = this.getColumnAtIndex(cell.colIndex);

        return { row: row, columnInfo: columnInfo };
    } 

    public getActiveViewRec(): ViewRec | undefined {
        let viewRec: ViewRec = undefined;
        if (this._grid) {
            const row = this._grid.getActiveRow();
            if (ViewRow.isDataItemRow(row)) {
                viewRec = row.dataItem;
            }
        }
        return viewRec;
    }

    public getActiveRow(): ViewRow | undefined {
      let row: ViewRow;
      if (this._grid) {
          row = this._grid.getActiveRow();
          if ( ! ViewRow.isDataItemRow(row)) {
              row = undefined;
          }
      }
      return row;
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

    invokeEditColumnFormat(colIndex: number) {
        if (this.showColumnFormatModal) {
            this.showColumnFormatModal(colIndex);
        }
    }

    invokeEditColumnLabel(colIndex: number) {
        if (this.showColumnLabelModal) {
            this.showColumnLabelModal(colIndex);
        }
    }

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

    public onInsertColumn(columnFieldNames: string[]) {
        if (this.insertColumnIndex > -1) {
            const fieldInfos: FieldInfo[] = [];

            columnFieldNames.forEach(columnFieldName => {
                const fieldName = columnFieldName;
                const findFieldInfo = this.viewRecFieldInfos.firstOrDefault(fi => fi.fieldName === fieldName);
                if (findFieldInfo) {
                  fieldInfos.push(findFieldInfo);
                }
            });

            this.viewStateColumns.insertedColumns(fieldInfos, this.insertColumnIndex);

            const selection = this.getSelection();
            if (selection.ranges.length) {
                const row = selection.ranges[0].row1;
                const column = selection.ranges[0].column1;
                this.setSelectionToCell(row, column);
            } 
        }
    }


    loadFindState(findState: FindState) {
      const viewState = this;
      findState.getRowCount = () => { 
          return viewState.getRowCount(); 
      };
      
      findState.getColumnCount = () => { 
          return viewState.columns.length; 
      };

      findState.getFindStartAt = () => {
          const range = viewState.getSelection().range;
          let sel: {rowIndex: number, columnIndex: number} = {rowIndex: 0, columnIndex: 0};
           if (range) {
               sel.rowIndex = range.row1;
               sel.columnIndex = range.column1;
          } else {
              sel = undefined;
          }
      
           return sel;
      };

      findState.textWasFound = (rowIndex: number, columnIndex: number) => {
          viewState.setSelectionToCell(rowIndex, columnIndex);
      };
    
      findState.isRowVisible = (rowIndex: number) => {
          const viewRow = viewState.getRowAtIndex(rowIndex);
          return viewRow != undefined && viewRow.isVisible;
      }
  
      findState.isColumnVisible = (columnIndex: number) => {
          const ci = viewState.columns[columnIndex];
          return ci && ! ci.hidden;
      }

      findState.getCellTextAt = (rowIndex: number, columnIndex: number) => {
          let text = "";
          const ci = viewState.columns[columnIndex];
           const viewRow = viewState.getRowAtIndex(rowIndex);
      
           if (ci && viewRow)
              text = viewState.getFormattedGridText(viewRow, ci);
      
           return text;
      }    
   }
}
