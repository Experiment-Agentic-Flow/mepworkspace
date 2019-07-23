import { Injectable } from "@angular/core";
import { CellRange, CellType, Column, ColumnCollection, GridPanel, FlexGrid } from "wijmo/wijmo.grid";
import { DataType, ObservableArray, Globalize } from "wijmo/wijmo";
import { FieldInfo, FieldsLoader } from "../data/FieldInfo";
import { FieldFormat, FieldFormatMode, FieldFormatShow } from "../data/FieldFormat";
import { EstimatingEntity } from "../data/EstRec";
import { EstimateItem } from "../data/EstimateItem";
import { WbsItem } from "../data/WbsItem";
import { CostItem } from "../data/CostItem";
import { WbsType } from "../data/WbsType";
import { CostType } from "../data/CostType";
import { LocaleFormats } from "../data/Region";
import { StatusBarEntry } from "../data/StatusBarEntry";
import { ViewTable } from "./ViewTable";
import { GroupMode, ColumnInfo, ViewColumn, ViewConditionInfo, ViewInfo, ViewSortInfo, GrandTotalRowInfo } from "./ViewInfo";
import { ViewRecManager, ViewRecParent, ViewRec, BasicViewRec, ViewRecGroupType, GridCell, ItemFieldWithType, ViewUtils } from "./ViewUtils";
import { Logger } from "../../../../common/logging/Logger";
import { MessageService } from "../../../../common/messaging/MessageService";
import { StatusBarMessages, ViewStateMessages } from "../Messages";
import { FlexGridUpdatableWrapper } from "../view/FlexGridUpdatableWrapper";
import { WindowProvider } from "../../../../common/utilities/WindowProvider";
import { Observable, Subject } from "rxjs";
import { AddItemToEstimate } from "../services/AddItemToEstimate";
import { ViewInfoLoader } from "../services/ViewInfoLoader"
import { GroupRow } from "../view/ViewTable"
import { TwineException } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException";
import { Row } from "../view/ViewTable"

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
    private _viewRecTotals: ViewRec;

    // TODO: FIX! Do these need to be wijmo ObservableArray?  Are they bound to Wijmo controls?
    // Answer from Dan - yes, these are (or were) bound to the sort controls
    private _currentViewInfoSorts = new ObservableArray();
    //private _currentViewInfoColumns = new ObservableArray();


    private _statusBarEntries: StatusBarEntry[] = [];
    private _fieldChangeTimer: number | undefined;
    private _fieldChangeMilliPause: number;
    private _fieldChangeOnCurrent: boolean;
    private _fieldChangeInvalidatedTotals: boolean;
    private _factory: (id: number, viewRecTypeId: string) => ViewRec;
    public descriptionOrNameFieldName: string; // This is whatever the user decides.  Primarily, it is the field that gets indented for nested sorts and is a place in the grid's totals footer to put the word "Total"
    private _hiddenColumnStyle: CSSStyleDeclaration; // This is loaded the first time we need it
    private _currentSelection: CellRange;
    public readOnlyViewInfo: boolean;

    private _viewInfoSubject = new Subject<ViewInfo>();
    private _viewInfoObservable = this._viewInfoSubject.asObservable();

    constructor(
        private _window: WindowProvider,
        private _messageService: MessageService,
        private _viewInfoLoader: ViewInfoLoader,
        private _addItemToEstimate: AddItemToEstimate) {

        let undefinedParent: ViewRecParent| undefined;

        this._viewRecManager = new DefaultViewRecManager(this, undefinedParent, "");

        this._messageService.addHandler(
            ViewState.updateStatusEntries,
            message => {
                if (message.content && message.content.entries)
                    this.statusBarEntriesUpdated(message.content.entries);
            });

        this._messageService.addHandler(
            ViewStateMessages.requestFieldList,
            message => this.publishFieldList());

        this._viewInfoSubject = new Subject<ViewInfo>();
        this._viewInfoObservable = this._viewInfoSubject.asObservable();

        this._detailItemLevel = -1;
        this.readOnlyViewInfo = false;
        this._currentSelection = new CellRange();

        this._fieldChangeTimer = undefined;
        this._fieldChangeOnCurrent = false;
        this._fieldChangeMilliPause = 200;

        this._fieldChangeInvalidatedTotals = false;
        //this._factory = factory;

        // Use default view info and tables.  Allow change through properties.
        this._viewInfo = new ViewInfo();
        this._viewTable = new ViewTable();

        this._messageService.sendMessage({
            id: "",
            type: StatusBarMessages.addEntriesUpdatedListener,
            content: {
                listener: ViewState.updateStatusEntries,
                notifyOnAdd: true
            }
        });
    }

    initialize(grid: FlexGridUpdatableWrapper) {
        this._grid = grid;

        this.refreshGrid();
    }

    get messageService(): MessageService {
        return this._messageService;
    }

    get viewInfoChanged$(): Observable<ViewInfo> {
        return this._viewInfoObservable;
    }

    statusBarEntriesUpdated(entries: StatusBarEntry[]) {
        this._statusBarEntries = entries;
    }

    // primary way to bind a dataset to the grid.
    // You must also pass in a factory for making new records (so that totaling rows can be created)
    // and optionally a record to hold the totals for the view (for totals-status row at the bottom of the grid)
    public setViewRecs(viewRecTypeId: string,
        viewRecs: ViewRec[],
        factory: (id: number, viewRecTypeId: string, optTemplateRec?: ViewRec) => ViewRec): Promise<Array<Row>> {

        let viewRecTemplate: ViewRec | undefined;

        if (viewRecs && viewRecs.length)
            viewRecTemplate = viewRecs[0];

        this.viewRecTypeId = viewRecTypeId;

        this._viewRecTotals = factory(0, viewRecTypeId, viewRecTemplate);
        this._viewRecTotals.groupType = ViewRecGroupType.GrandTotal;

        if (this.descriptionOrNameFieldName)
            this._viewRecTotals[this.descriptionOrNameFieldName] = "View Totals"; // TODO nomenclature or viewInfo setting

        this._viewTable.setViewRecs(viewRecTypeId, viewRecs, factory, this._viewRecTotals);

        if (this._grid)
            this._grid.updateFooterRow(this.createTotalsFooterRow(this._viewRecTotals));

        return this.viewTableRowsChanged();
    }

    private createTotalsFooterRow(viewRec: ViewRec): Row {
        let row = new Row();

        row.dataItem = viewRec;

        return row;
    }


    set viewRecManager(value: ViewRecManager) {
        this._viewRecManager = value;
    }

    get viewRecManager(): ViewRecManager {
        return this._viewRecManager;
    }

    get viewRecParent(): ViewRecParent | undefined {
        if (!this._viewRecManager)
            return undefined;

        return this._viewRecManager.viewRecParent;//this._viewRecParent;
    }

    set viewRecParent(viewRecParent: ViewRecParent | undefined) {
        if (this._viewRecManager)
            this._viewRecManager.viewRecParent = viewRecParent;
    }

    get viewRecTypeId(): string {
        if (!this._viewRecManager)
            return "";//EstRecType.None;

        return this._viewRecManager.viewRecTypeId;
    }

    set viewRecTypeId(value: string) {
        if (this._viewRecManager)
            this._viewRecManager.viewRecTypeId = value;
    }

    getFieldInfoList(): FieldInfo[] {
        let list: FieldInfo[];

        if (this.viewRecParent)
            list = this.viewRecParent.getFieldInfoList(this.viewRecTypeId);
        else
            list = [];

        return list;
    }

    getViewInfo(): ViewInfo {
        return this._viewInfo;
    }

    setViewInfo(viewInfo: ViewInfo) {

        this._viewInfo = viewInfo;

        this.descriptionOrNameFieldName = viewInfo.descriptionOrNameFieldName;
        this._freezeColumnsFieldName = viewInfo.freezeColumnsFieldName;
        this._detailItemLevel = -1;

        let refresh = this.viewRecManager.setViewInfo(viewInfo);

        this.viewRecTypeId = viewInfo.viewRecTypeId;

        if (refresh) {
            this.refreshRows(viewInfo.viewRecTypeId);
        }

        if (this._grid && viewInfo) {
            this.refreshGrid();
        }

        this._viewInfoSubject.next(viewInfo);
  }

    get columns(): ViewColumn[] {
        return this._viewInfo ? this._viewInfo.columns : [];
    }

    get sorts(): ViewSortInfo[] {
        return this._viewInfo ? this._viewInfo.sorts : [];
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

    get frozenColumnIndex(): number {
        return this._grid.getFrozenColumns();
    }

    set frozenColumnIndex(index: number) {
        this._grid.setFrozenColumns(index);
        this._viewInfo.changedByUser = true;
    }

/*
    get currentSelectionIsColumns(): boolean {
        return true; // TODO
    }

    get currentSelectionIsRows(): boolean {
        return true; // TODO
    }


    // this returns true if the selection change is something of interest to the command system. For exampele,
    // don't realy care that user changed from one single cell to another single cell.  But if the
    // user changed from cell selection to row selection, that could cause the command system to adjust itself
    // NOTE: this needs to be expanded when we add more sophisticated selection like non-contiguous cell rects
    // TODO: FIX! Use common/grid/selection/SelectionCellRange.
    setCurrentSelection(selection: CellRange): boolean {
        if (this._currentSelection == undefined)
            this._currentSelection = new CellRange();

        let wasSingleCell = this._currentSelection.isSingleCell;
        let wasColumnSpan = this._currentSelection.columnSpan;
        let wasRowSpan = this._currentSelection.rowSpan;

        this._currentSelection.setRange(selection.row, selection.col, selection.row2, selection.col2);

        let commandNotify = (wasSingleCell != this._currentSelection.isSingleCell || wasColumnSpan != this._currentSelection.columnSpan || wasRowSpan != this._currentSelection.rowSpan);

        return commandNotify;
    }
*/

    get hasGrouping(): boolean {
        for (let ix = 0; ix < this.sorts.length; ++ix) {
            if (this.sorts[ix].grouping !== GroupMode.None)
                return true;
        }

        return false;
    }

    reorderColumns(fieldNames: string[]) {
        let newColumns: ViewColumn[] = [];
        let oldColumns = this.columns.slice(0);
        fieldNames.forEach((fieldName) => {
            let column = oldColumns.find(c => c.fieldName === fieldName);
            if (column) {
                newColumns.push(column);
                oldColumns.remove(column);
            }

        });

        if (this._viewInfo) {
            this._viewInfo.columns = newColumns;
            //this._viewInfo.changedByUser = true;

            this.columnsChanged(true);
        }
    }

    columnsResized(columnCollection: ColumnCollection): void {
        this._viewInfo.changedByUser = true;
        for (let ix = 0; ix < columnCollection.length; ++ix) {
            let newWidth = columnCollection[ix].width;
            this._viewInfo.columns[ix].width = newWidth;
            //this._grid.columns[ix].width = newWidth;
        }

        this._grid.updateColumns(this.getFlexGridColumns());
        this._viewInfoLoader.updateViewInfo(this._viewInfo);
    }

    columnsChanged(byUser: boolean): void {
        if (byUser)
            this._viewInfo.changedByUser = true;

        this._grid.updateColumns(this.getFlexGridColumns());

        if (byUser)
            this._viewInfoLoader.updateViewInfo(this._viewInfo);
    }

    public setFrozenColumns() {
        const index = this.getColumnIndexFromFieldName(this._freezeColumnsFieldName);

        if (index > 0)
            this._grid.setFrozenColumns(index + 1);
    }

    getFlexGridColumns(): Array<Column> {
        const viewColumns = this.columns;
        const wjColumns = new Array<Column>();
        let ix: number;

        for (ix = 0; ix < viewColumns.length; ++ix) {
            const wjColumn = new Column();
            const column = viewColumns[ix];
            ViewUtils.loadFlexGridColumn(wjColumn, column);

            wjColumns.push(wjColumn);
        }

        return wjColumns;
    }

    private refreshGrid() {

        if ( ! this._grid)
            return;

        console.log("invoking RefreshGrid");
        this.sortsChanged();

        this.viewTableRowsChanged().then((rows: Row[]) => {
            this.columnsChanged(false);
            this.setFrozenColumns();
            this.dumpRowStatsToConsole(rows);
        });
    }

    refreshRows(recTypeId: string): Promise<Array<Row>> {
        console.log("invoking RefreshRows");

        if (this.viewRecManager)
            return this.viewRecManager.refreshRows(recTypeId);

        return this.setViewRecs(
            recTypeId,
            [],
            (id: number, viewRecTypeId: string, optTemplateRec?: EstimatingEntity) => new BasicViewRec(0, viewRecTypeId, id));

    }

    // TODO: make a more sophisticated version of this, because if the focus is on a heading row rather than a "item" row,
    // we know that the if of heading row is not persistent, that is to say it is allocated everytime the heading row is created.
    // The correct strategoy is to detect we are on a heading row and figure out based on the sorting of the view what the properties of this row are
    // and then after the table is rebuilt we need to find the heading row that matches these properties (if it still exists, that is).
    public reloadRows() {

        if (!this._grid)
            return;

        console.log("invoking ReloadRows");

        const typeId = this.viewRecTypeId.toString();
        let rowIndex = 0;
        let colIndex = 0;
        let cell = this._grid.selectionManager.activeCell;
        let idOfRow = 0;

        if (cell) {
            rowIndex = cell.row;
            colIndex = cell.column;
            let rec = this.viewTable.getViewRecByIndex(rowIndex);
            if (rec)
                idOfRow = rec.id;
        }

        this.viewRecManager.refreshRows(typeId).then((rows) => {
            if (idOfRow > 0) {
                let rowIndexNew = this.viewTable.getRowIndexFromId(idOfRow);
                if (rowIndexNew >= 0)
                    rowIndex = rowIndexNew;
            }

            this._grid.selectionManager.selectCells(rowIndex, colIndex);
        });
    }

    getViewInfoSorts(): ObservableArray {
        return this._currentViewInfoSorts;
    }

    //getViewInfoColumns(): ObservableArray {
    //    return this._currentViewInfoColumns;
    //}

    /*
    viewInfoCollectionChanged(collection: Array<any>, collectionName: string) {
        if (collectionName === "sorts") {
            this.sortsChanged();
            this.viewTableRowsChanged();
        } else if (collectionName === "conditions") {
            // TODO
            //this.viewInfoConditionsChanged();
            this.viewTableRowsChanged();
        } else if (collectionName === "columns") {
            this.columns = collection;
            if (this._grid)
                this._grid.updateColumns(this.flexGridColumns);
        }
    }
    */

    sortsChanged() {
        this._detailItemLevel = -1;

        //const viewInfo = this.getViewInfo();
        let sorts = this.sorts;

        if (sorts) {
            this._currentViewInfoSorts.beginUpdate();

            this._currentViewInfoSorts.clear();
            if (sorts) {
                sorts.forEach((sort) => {
                    this._currentViewInfoSorts.push(sort);
                });
            }
            this._currentViewInfoSorts.endUpdate();

        }
    }

    viewTableRowsChanged(): Promise<Array<Row>> {
        return new Promise((resolve, reject) => {
            ViewUtils.setProgress("Building Rows...");
            console.log("viewTableRowsChanged 1");

            //setTimeout(() => {
                    console.log("viewTableRowsChanged 2");
                    try {
                        const rows =
                            this._viewTable.createSortedAndGroupedRows(this.sorts,
                                this.conditions,
                                this.grandTotalRowInfo);
                        if (this._grid)
                            this._grid.updateRows(rows);

                        resolve(rows);
                    } catch (ex) {
                        reject(Error(ex));
                    }
                    console.log("viewTableRowsChanged 3");
                    ViewUtils.clearProgress();

                    // in the event the ItemFormatter is doing anything with cell colors or
                    // such, we need to invalidate the grid to besure those cells are refreshed
                    // using current data
                    this._grid.invalidate(false);
                //},
                //50);
        });
    }


    private dumpRowStatsToConsole(rows: Row[]) {
        let testAccessSpeed = rows.length < 200; // just curious
        if (testAccessSpeed && this.columns) {
            const timeStart = Date.now();
            let cellCount = 0;
            let charCount = 0;
            rows.forEach(row => {
                this.columns.forEach(column => {

                    let value = row.dataItem.getFieldValue(column.fieldName);
                    let viewRec = row.dataItem as ViewRec;
                    let valueString = "";
                    if (value === undefined)
                        valueString = "<undefined>";
                    else if (value === null)
                        valueString = "<null>";
                    else
                        valueString = viewRec.formatDataForDisplay(value, column.fieldName, column.dataType, column.format);

                    ++cellCount;
                    if (typeof valueString == "string")
                        charCount += valueString.length;
                });
            });

            const timeEnd = Date.now();
            console.log("Time to GetFieldValue/formatDataForDisplay on " +
                cellCount +
                " cells was " +
                ((timeEnd - timeStart) / 1000) +
                " seconds");
        }
    }

    public itemMatchesView(viewRec: ViewRec): boolean {
        let matchesView = false;
        if (viewRec.getRecType() === this.viewRecTypeId)
            matchesView = this._viewTable.recordMatchesConditions(viewRec,
                this._viewInfo.conditions.concat(this._quickConditions));

        return matchesView;
    }


    public getColumnIndexFromFieldName(fieldName: string): number {
        let colIndex = -1;
        const columns = this.columns;

        for (let ix = 0; ix < columns.length; ++ix) {
            if (columns[ix].fieldName === fieldName) {
                colIndex = ix;
                break;
            }
        }

        return colIndex;
    }

    public getColumnFromFieldName(fieldName: string): ColumnInfo | undefined {
        let column: ColumnInfo | undefined;
        const columns = this.columns;

        for (let ix = 0; ix < columns.length; ++ix) {
            if (columns[ix].fieldName === fieldName) {
                column = columns[ix];
                break;
            }
        }

        return column;
    }

    // take the text a user entered and converts it to the data value it should be using the columns format
    gridEditTextToFieldValue(column: ColumnInfo, valueText: string): any {

        if (column == undefined) {
            Logger.assert(false, "null column");
            return null;
        }

        const dataType = column.dataType;
        const fieldName = column.fieldName;

        let value: any = null;

        switch (dataType) {
            case DataType.Number:
                value = 0;
                if (valueText) {
                    value = LocaleFormats.parseFloatFromFormat(valueText, column.format);
                }
                break;

            case DataType.Boolean:
                value = !(!valueText || valueText === " " || valueText.toLowerCase() === "false");
                break;

            case DataType.String:
                value = !valueText ? "" : valueText;
                break;

            case DataType.Date:
                value = Globalize.parseDate(valueText, column.format); // TODO make this smarter
                break;

            default:
                Logger.assert(false, "bad dataType");
                break;
        }

        return value;
    }

    public getColumnFromIndex(colIndex: number): ColumnInfo | undefined {
        if (colIndex < 0 || colIndex >= this.columns.length) {
            Logger.assert(false, "bad column index");
            return undefined;
        }

        return this.columns[colIndex];
    }

    gridCellToItemField(gridCell: GridCell): ItemFieldWithType | undefined {
        const viewRec = this.viewTable.getViewRecByIndex(gridCell.rowIndex);
        const column = this.getColumnFromIndex(gridCell.colIndex);

        if (viewRec == null || column == null)
            return undefined;

        return { recTypeId: viewRec.getRecType(), id: viewRec.id, fieldName: column.fieldName };
    }

    itemFieldToGridCell(itemField: ItemFieldWithType): GridCell | undefined {

        // does this table even have this kind of record?
        if (itemField.recTypeId !== this.viewTable.viewRecTypeId)
            return undefined;

        const rowIndex = this.viewTable.getRowIndexFromId(itemField.id);
        const colIndex = this.getColumnIndexFromFieldName(itemField.fieldName);

        if (rowIndex === -1 || colIndex === -1)
            return undefined;

        return { rowIndex: rowIndex, colIndex: colIndex };
    }

    private fieldChangeTimerExpired() {
        const updateStatusBarWithCurrent = this._fieldChangeOnCurrent;
        const updateTotals = this._fieldChangeInvalidatedTotals;

        this._fieldChangeTimer = 0;
        this._fieldChangeOnCurrent = false;
        this._fieldChangeInvalidatedTotals = false;

        if (updateStatusBarWithCurrent) {
            const viewRecCurrent: ViewRec = this._grid.currentItem;
            const viewRecForStatus = this.getStatusBarEntriesItem(viewRecCurrent);

            this._messageService.sendMessage({
                id: "",
                type: StatusBarMessages.updateStatusEntryValues,
                content: {
                    viewRec: viewRecForStatus
                }
            });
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
    notifyFieldChanged(viewRecIn: ViewRec, fieldName: string): boolean {

        // so there may be a change coming in to a record that is a child or sibling of a record being displayed in the grid,
        // so we want to resolve the change into the possible affected items actually in the grid (and also the corresponding
        // fieldName could change).
        let recsAndField = this.viewRecManager.resolveToRecsAndField(viewRecIn, fieldName, this.viewRecTypeId);

        recsAndField.viewRecs.forEach(viewRec => {
            if (viewRec.getRecType() == this.viewRecTypeId && this.viewTable.getViewRecById(viewRec.id)) {

                if (this._grid.isCurrentGridItem(viewRec.getRecType(), viewRec.id))
                    this._fieldChangeOnCurrent = true;

                if (viewRec.fieldChangeRequiresRetotal(recsAndField.fieldName))
                    this._fieldChangeInvalidatedTotals = true;

                // Wait a bit before we react to changes made.
                // If there is a timer already, cancel and restart - another change came in
                if (this._fieldChangeTimer != undefined)
                    clearTimeout(this._fieldChangeTimer);

                this._fieldChangeTimer = this._window.window.setTimeout(() => this.fieldChangeTimerExpired(), this._fieldChangeMilliPause);
            }
        });

        return true;
    }


    cellEditEnded(stringValue: string, rowIndex: number, colIndex: number) {
        const itemField = this.gridCellToItemField({ rowIndex: rowIndex, colIndex: colIndex });
        if (itemField == undefined)
            return;

        const column = this.getColumnFromFieldName(itemField.fieldName);
        if (column == undefined)
            return;

        const editValue = this.gridEditTextToFieldValue(column, stringValue);
        if (editValue == undefined)
            return;

        const recTypeId = itemField.recTypeId;
        const viewRec = this.viewTable.getViewRecByIndex(rowIndex);

        // change the record in the estimate so that recalc gets forced.  The grid will push the value to the record (eventually)
        if (viewRec != undefined && viewRec.getRecType() == recTypeId) {
            if (viewRec.fieldChangeAllowed(itemField.fieldName)) {
                if (viewRec.userChangedField(itemField.fieldName, editValue)) {

                    this.viewRecManager.fieldWasChanged(viewRec, itemField.fieldName, "CellEdit"); // TODO: need standard way to name change methods

                    // tell the view that this record change so that it can do things like retotal the table and
                    // update the status bar.  That is , assuming the record is in this view - it might not be!
                    this.notifyFieldChanged(viewRec, itemField.fieldName);
                }
            }
        }
    }

    // A return value of true means the grid should remain in edit mode - for example, user may have entered data
    // that is mal-formed
    //
    cellEditEnding(flexGrid: FlexGrid, rowIndex: number, colIndex: number): boolean {
        //const oldVal = flexGrid.getCellData(rowIndex, colIndex, false);
        const newVal = flexGrid.activeEditor.value;

        const itemField = this.gridCellToItemField({ rowIndex: rowIndex, colIndex: colIndex });
        if (itemField == undefined)
            return false;

        const column = this.getColumnFromFieldName(itemField.fieldName);
        if (column == undefined)
            return false;

        const editValue = this.gridEditTextToFieldValue(column, newVal);
        if (editValue == undefined)
            return true;

        return false;
    }

    // A return value of true means the grid should be stopped from entering into edit mode - for example, the cell is readOnly or locked or has no
    // meaningful value that can be typed in
    //
    cellBeginningEdit(flexGrid: FlexGrid, rowIndex: number, colIndex: number): boolean {
        const viewRec = this.viewTable.getViewRecByIndex(rowIndex);
        const itemField = this.gridCellToItemField({ rowIndex: rowIndex, colIndex: colIndex });
        if (itemField == undefined)
            return false;

        const column = this.columns.find(c => c.fieldName === itemField.fieldName);
        if (column == undefined)
            return false;

        if (column.isReadOnly || column.locked || column.nonEditable)
            return false;

        return viewRec.fieldChangeAllowed(itemField.fieldName);
    }

    // Get the text to display in an editable cell on the grid.
    // The grid could be displaying "$(12.34)" and we want the editing cell
    // to show "-12.34".  Or "2.000" should show "2".  Excel does this, as does WinEst
    //getGridEditText(row: Row, column: Column): string {
    getGridEditText(rowIndex: number, colIndex: number): string {
        const column = this.getColumnFromIndex(colIndex);

        if (column == undefined)
            return "";

        const viewRec = this.viewTable.getViewRecByIndex(rowIndex);

        if (viewRec == undefined)
            return "";

        let cellText: string | undefined = undefined;
        const dataType = column.dataType;
        //const viewRec: ViewRec = row.dataItem;
        const fieldName = column.fieldName;
        let value = viewRec.getFieldValue(fieldName);
        let format = column.format;

        switch (dataType) {
            case DataType.Number:
                const fieldFormat = new FieldFormat(format);

                value = Object.defaultIfUndefined<number>(value, 0);

                // transform the columns format string to one appropriate for editing text
                fieldFormat.fieldFormatMode = FieldFormatMode.NumberVariableDecimal;
                fieldFormat.numberOfDecimals = 8; // TODO decide if 8 is enough :)
                fieldFormat.showSeparators = FieldFormatShow.Hide;
                fieldFormat.showZeros = FieldFormatShow.Show;
                fieldFormat.zeroOverrideText = null;
                format = fieldFormat.toFormatString();

                cellText = LocaleFormats.getFormattedNumberText(value, format, viewRec);
                break;

            case DataType.Boolean:
                value = Object.defaultIfUndefined<boolean>(value, false);
                cellText = value ? "true" : "false"; // TODO add support for boolean formats?
                break;

            case DataType.String:
                value = Object.defaultIfUndefined<string>(value, "");
                cellText = value;
                break;

            case DataType.Date:
                let isUndefinedOrNull = (value === null || typeof value === "undefined");
                let date = new Date();

                if (!isUndefinedOrNull)
                    date = value as Date;

                format = "";//TODO
                cellText = Globalize.formatDate(date, format); // TODO: use Intl?
                break;

            default:
                //Logger.assert(false, "bad dataType");
                break;
        }

        return Object.defaultIfUndefined<string>(cellText, "");
    }


    // create a viewRec that contains just the data that the status bar is displaying
    // otherwise we would end up converting the whole row iten to JSON everytime focus changed.
    // this way we get the fields that the status bar is intereted
    getStatusBarEntriesItem(viewRec: ViewRec): Object {
        const output = {};

        if (viewRec) {
            const entries = this._statusBarEntries ? this._statusBarEntries : [];

            const prefix = "viewRec.";

            entries.forEach((entry) => {
                if (entry.fieldName.startsWith(prefix)) {
                    const fieldName = entry.fieldName.substr(prefix.length);

                    output[entry.fieldName] = viewRec.getFieldValue(fieldName);
                }
            });
        }

        return output;
    }

    get detailItemLevel(): number {

        if (this._detailItemLevel < 0) {
            this._detailItemLevel = 0;

            for (let ix = 0; ix < this.sorts.length; ++ix) {
                if (this.sorts[ix].grouping !== GroupMode.None)
                    this._detailItemLevel = ix + 1;
            }
        }

        return this._detailItemLevel;
    }


    // Modify the passed-in CSS style if the column to the left or right of the indexed column is hidden.
    // The modifications to make are stored in CSS as ".grid-colheader-hidden"
    loadColumnHeaderHiddenColumnStyle(columnIndex: number, style: CSSStyleDeclaration) {
        let columnLeft: ColumnInfo | undefined;
        let columnRight: ColumnInfo | undefined;

        // find the column to the left of this one
        if (columnIndex > 0 && columnIndex-1 < this.columns.length)
            columnLeft =  this.columns[columnIndex-1];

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
                let rules = GetCssRules.bySelector(".grid-colheader-hidden", this._window.window);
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

    // only use this to set styles and indents etc.  Don't format the text here
    itemFormatter(panel: GridPanel, rowIndex: number, columnIndex: number, cell: HTMLElement) {
        let cellTypeName = "???";
        let cellBackgroundColorOrig = cell.style.backgroundColor;
        let cellTextColorOrig = cell.style.color;

        cell.style.backgroundColor = "";
        cell.style.color = "";
        cell.style.textIndent = "0";

        try {
            if (panel.cellType === CellType.Cell) {
                let editRange = panel.grid.editRange;
                let editMode = (editRange &&
                    editRange.row === rowIndex &&
                    editRange.col === columnIndex);
                let selectionRange = panel.grid.selection;
                let selectMode = (selectionRange &&
                    selectionRange.row === rowIndex &&
                    selectionRange.col === columnIndex);

                if (editMode)
                    return;

                let column = columnIndex >= 0 && columnIndex < this.columns.length ? this.columns[columnIndex] : undefined;
                let row = this.viewTable.getRowByIndex(rowIndex);
                let viewRec = row.dataItem; //this.viewTable.getViewRecByIndex(rowIndex);

                if (column) {
                    let level = this.detailItemLevel;

                    let parentRow = row.parentRow;
                    if (parentRow && !(row instanceof GroupRow)) {
                        if (parentRow instanceof GroupRow) {
                            let groupRow = parentRow as GroupRow;

                            level = groupRow.level + 1;
                        }
                    }

                    if (viewRec && viewRec.hasOwnProperty("level"))
                        level = viewRec["level"];

                    let groupType = ViewRecGroupType.None;
                    if (viewRec && viewRec.hasOwnProperty("groupType"))
                        groupType = viewRec["groupType"];

                    // Find the child cell value host using jquery.
                    let cellValueElement = $(cell).find(".grid-cellValue");

                    // Sets the text class for the cell based on the parameters.
                    // TODO: This might be more efficient/testable as a binding in the cell template.
                    //toggleClass(cellValueElement[0], ViewUtils.getItemTextClass(groupType, level), true);

                    if (column.fieldName === this.descriptionOrNameFieldName) {
                        // Set the padding on the host to indent based on level.
                        cellValueElement.css("padding-left", level * 10);
                    }

                    if (!selectMode) {
                        let fieldName = column.fieldName;

                        //if (column.backgroundColor)
                        //    cell.style.backgroundColor = column.backgroundColor;

                        //if (column.textColor)
                        //    cell.style.color = column.textColor;

                        if (viewRec) {

                            let rowBackgroundColor = viewRec.getCellBackgroundColorOverride(cellBackgroundColorOrig, fieldName);
                            if (rowBackgroundColor)
                                cell.style.backgroundColor = rowBackgroundColor;

                            let rowTextColor = viewRec.getCellTextColorOverride(cellTextColorOrig, fieldName);
                            if (rowTextColor)
                                cell.style.color = rowTextColor;
                        }

                        //if (column.hideRightGridline)
                        //    cell.style.borderStyle = "none none solid none";

                    }
                }
            }
            else if (panel.cellType === CellType.ColumnHeader) {
                let column = columnIndex >= 0 && columnIndex < this.columns.length ? this.columns[columnIndex] : undefined;

                cellTypeName = "colHead";

                if (column) {
                    //if (column.hideRightGridlineInColumnHeader) {
                    //    cell.style.borderStyle = "none none solid none";
                    //}

                    this.loadColumnHeaderHiddenColumnStyle(columnIndex, cell.style);
                }

            }
            else if (panel.cellType === CellType.RowHeader)
                cellTypeName = "rowHead";
            else if (panel.cellType === CellType.None)
                cellTypeName = "none";
            else if (panel.cellType === CellType.TopLeft)
                cellTypeName = "topLeft";
            else if (panel.cellType === CellType.BottomLeft)
                cellTypeName = "bottomLeft";
        } catch (error) {
            TwineException.logException(error);
        }
    }

    private publishFieldList(): void {

        // It's a bit tricky to come up with the right fields list - we might not have a viewParentRec yet.  Other
        // option is to look at the viewRecTypeId as guidance
        let fields: FieldInfo[] = [];
        if (this.viewRecParent)
            fields = this.viewRecParent.getFieldInfoList(this.viewRecTypeId);
        else {
            let typeId = this.viewRecTypeId;
            if (typeId == EstimateItem.typeId)
                // TODO: FIX! This method needs to be fixed.  Use correct params when it is.
                fields = FieldsLoader.getEstimateItemFieldInfos();
            else if (typeId == WbsItem.typeId)
                // TODO: FIX! This method needs to be fixed.  Use correct params when it is.
                fields = FieldsLoader.getWbsItemFieldInfos();
            else if (typeId == WbsType.typeId)
                fields = FieldsLoader.getWbsTypeFieldInfos();
            else if (typeId == CostType.typeId)
                fields = FieldsLoader.getCostTypeFieldInfos();
        }

        this._messageService.sendMessage({
            id: "",
            type: ViewStateMessages.publishFieldList,
            content: JSON.stringify(fields)
        });
    }

    getSelectedRowIndexes(): Array<number> {
        return this._grid.selectionManager.getSelectedRowIndexes();
    }

    getSelectedColumnIndexes(): Array<number> {
        return this._grid.selectionManager.getSelectedColumnIndexes();
    }

    getActiveViewRec(): ViewRec | undefined {
        let cell = this._grid.selectionManager.activeCell;
        let viewRec: ViewRec | undefined = undefined;
        if (cell)
            viewRec = this.viewTable.getViewRecByIndex(cell.row);

        return viewRec;
    }

    // take a columnIindex, which could be -1 to means use current grid selection, and return array of column indexes.
    private getColumnIndexes(columnIndex: number): Array<number> {
        let selectedIndexes = new Array<number>();
        if (columnIndex == -1) {
            selectedIndexes = this.getSelectedColumnIndexes();
            // TODO: remove this once we have column selection working
            if (selectedIndexes.length === 0) {
                let cell = this._grid.selectionManager.activeCell;
                if (cell && cell.row === 0)
                    selectedIndexes.push(cell.column);
            }
        } else if (columnIndex >= 0 && columnIndex < this.columns.length) {
            let column = this.columns[columnIndex];
            if (column) {
                selectedIndexes.push(columnIndex);
            }
        }

        return selectedIndexes;
    }

    removeColumn(columnIndex: number): number {
        let selectedIndexes = this.getColumnIndexes(columnIndex);
        return this.removeColumns(selectedIndexes);
    }

    // columnIndex of -1 means just use current grid selection
    hideColumn(columnIndex: number): number {
        let selectedIndexes = this.getColumnIndexes(columnIndex);
        return this.hideColumns(selectedIndexes);
    }

    hideColumns(columnIndexes: Array<number>): number {
        let hideIndexes = Array<number>();
        let newSelectedColumnIndex = -1;

        // create an array of indexes that are in the correct range
        columnIndexes.forEach((index) => { if (index >= 0 && index < this.columns.length) hideIndexes.push(index) });

        if (hideIndexes && hideIndexes.length) {
            // move selection off of the column we are about to hide (put it one to the right)
            let lastHiddenIndex = hideIndexes[hideIndexes.length - 1];
            newSelectedColumnIndex = lastHiddenIndex < this.columns.length ? lastHiddenIndex + 1 : lastHiddenIndex;
            hideIndexes.forEach(index => this.columns[index].hidden = true);
            this.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }

    unhideColumnsInSelection(): number  {
        let columnIndexes = this.getColumnIndexes(-1);
        let unhideIndexes = new Array<number>();

        columnIndexes.forEach(index => { if (index >= 0 && index < this.columns.length) unhideIndexes.push(index) });
        return this.unhideColumns(unhideIndexes);
    }

    // columnIndex of -1 means just use current grid selection
    unhideColumnToTheRight(columnIndex: number): number  {
        let unhideIndexes = new Array<number>();

        if (columnIndex >= 0 && columnIndex + 1 < this.columns.length)
            unhideIndexes.push(columnIndex + 1);

        return this.unhideColumns(unhideIndexes);
    }

    // columnIndex of -1 means just use current grid selection
    unhideColumnToTheLeft(columnIndex: number): number  {
        let unhideIndexes = new Array<number>();

        if (typeof columnIndex != "number")
            columnIndex = -1;

        if (columnIndex > 0 && columnIndex - 1 < this.columns.length)
            unhideIndexes.push(columnIndex - 1);

        return this.unhideColumns(unhideIndexes);
    }


    unhideColumns(columnIndexes: Array<number>): number {
        let validIndexes = Array<number>();
        let newSelectedColumnIndex = -1;

        columnIndexes.forEach((index) => { if (index >= 0 && index < this.columns.length) validIndexes.push(index) });

        if (validIndexes && validIndexes.length) {
            let lastShownIndex = validIndexes[validIndexes.length - 1];
            newSelectedColumnIndex = lastShownIndex;

            validIndexes.forEach(index => this.columns[index].hidden = false);
            this.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }

    removeColumns(columnIndexes: Array<number>): number {
        let removeIndexes = new Array<number>();
        let newSelectedColumnIndex = -1;

        // create an array of indexes that are in the correct range
        columnIndexes.forEach((index) => { if (index >= 0 && index < this.columns.length) removeIndexes.push(index); });

        // sort in reverse order, so we can romove from end to beginning
        removeIndexes.sort((n1, n2) => n2 - n1);

        if (removeIndexes.length) {
            // move selection off of the column we are about to hide (put it one to the right)
            let lastRemovedIndex = removeIndexes[removeIndexes.length - 1];
            let frozenColumn = this._grid.getFrozenColumns();

            newSelectedColumnIndex = lastRemovedIndex < this.columns.length ? lastRemovedIndex + 1 : lastRemovedIndex;

            for (let ix = 0; ix < removeIndexes.length; ix++) {
                let columnIndex = removeIndexes[ix];
                if (columnIndex < frozenColumn) {
                    --frozenColumn;

                    this._grid.setFrozenColumns(frozenColumn);
                }

                this.columns.removeAtIndex(columnIndex);
            }

            this.columnsChanged(true);
        }

        return newSelectedColumnIndex;
    }

    columnsInserted(columns: Array<Column>, index: number, right: boolean) {
        if (!right)
            columns = columns.reverse();

        // Add to _columns
        for (let i = 0; i < columns.length; i++) {
            const wc = columns[i];
            const vc = new ViewColumn(wc.binding, wc.dataType, wc.header, wc.width, wc.align, wc.format);
            this.columns.splice(index + i, 0, vc);
        }

        this.columnsChanged(true);
    }

}

export class DefaultViewRecManager implements ViewRecManager {
    constructor(
        public viewState: ViewState,
        public viewRecParent: ViewRecParent | undefined,
        public viewRecTypeId: string)
    {
    }

    setViewInfo(viewInfo: ViewInfo): boolean {
        // do nothing
        return false;
    }

    fieldWasChanged(viewRec: ViewRec, fieldName: string, chanegMethod: string): boolean {
        // do nothing
        return false;
    }

    refreshRows(recTypeId: string): Promise<Array<Row>> {
        return this.viewState.setViewRecs(
            recTypeId,
            [],
            (id: number, viewRecTypeId: string, optTemplateRec?: EstimatingEntity) => new BasicViewRec(0, viewRecTypeId, id));
    }

    createBlankItem(recTypeId: string): ViewRec | undefined {
        return undefined;
    }

    resolveToRecsAndField(viewRec: ViewRec, fieldName, recTypeIdTo: string): { viewRecs: ViewRec[], fieldName: string } {
        let viewRecs: ViewRec[] = [];

        if (viewRec.getRecType() == this.viewRecTypeId) {
            viewRecs.push(viewRec);
        }

        return { viewRecs: viewRecs, fieldName: fieldName };
    }
}


export class GetCssRules {
    private static normalize(str: string): string {
        if (str == undefined)
            return "";

        str = String(str).replace(/\s*([>~+])\s*/g, " $1 ");  //Normalize symbol spacing.
        return str.replace(/(\s+)/g, " ").trim();           //Normalize whitespace
    }

    private static splitAndTrim(str, on) {               //Split, Trim, and remove empty elements
        return str.split(on).map(x => x.trim()).filter(x => x);
    }

    private static containsAny(selText, ors): boolean {
        return selText ? ors.some(x => selText.indexOf(x) >= 0) : false;
    }

    static bySelector(selector, window: Window): Array<CSSStyleRule> {
        const logicalORs = this.splitAndTrim(this.normalize(selector), ",");
        const sheets = Array.from(window.document.styleSheets);
        const ruleArrays = sheets.map((x) => Array.from((x.hasOwnProperty("rules") ? x["rules"] : []) ||
            (x.hasOwnProperty("cssRules") ? x["cssRules"] : []) ||
            []) as Array<CSSStyleRule>);
        const allRules = ruleArrays.reduce((all, x) => all.concat(x), []);

        return allRules.filter((x) => this.containsAny(this.normalize(x["selectorText"]), logicalORs));
    }
}

