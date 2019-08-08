import { AfterViewInit, Component, ElementRef, ViewChild } from "@angular/core";

import { SpreadsheetUserManager } from "../services/SpreadsheetHubProxy";
import { MessageService } from "../../../../common/messaging/MessageService";
import { HistoricalAnalysisMessages } from "../Messages";
import { ViewState } from "../view/ViewState";
import { ViewUtils, ViewRec } from "../view/ViewUtils";
import { FlexGridUpdatableWrapper } from "../view/FlexGridUpdatableWrapper";
import { FieldUtils } from "../data/FieldInfo";
import { EstimateItem } from "../data/EstimateItem";
import { EstimatingEntity } from "../data/EstRec";
import { GridColumn, GridRow } from "../../../../common/grid/overlay/GridOverlayUtilities";
import { CellIdentifier } from "../../../../common/grid/Cell";
import { SpreadsheetHubUser } from "../services/SpreadsheetHubProxy";
import { GridSelectionManager } from "../../../../common/grid/selection/GridSelectionManager";
import { FlexGridSelectionManager } from "../../../../common/wijmo/flexgrid/selection/FlexGridSelectionManager";
import { FlexGridMultiRangeSelectionManager } from "../../../../common/wijmo/flexgrid/selection/FlexGridMultiRangeSelectionManager";
import { CellEditBeginningArgs, CellEditEndedArgs } from "../../../../common/wijmo/flexgrid/overlay/children/FlexGridInputComponent";

import { CellRangeEventArgs, Column, FlexGrid, FormatItemEventArgs } from "wijmo/wijmo.grid";
import { Menu } from "wijmo/wijmo.input";
import { DataType, EventArgs } from "wijmo/wijmo";
import { ViewInfoLoader } from "../services/ViewInfoLoader"

import { ContextMenuCommand, TwineContextMenu } from "../view/TwineContextMenu"
import { InsertColumnMenuComponent } from "./InsertColumnMenuComponent"
import { CommandRouter } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
import { CommandInfo } from "../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
import { SpreadsheetCommandExecuter } from "../services/SpreadsheetCommandExecuter"
import { AddItemToEstimate } from "../services/AddItemToEstimate";
import { UpdateToEstimate } from "../services/UpdateToEstimate";
import { AddItemToEstimateMessages } from "../Messages"
import { QuantityItem } from "./HistoricalAnalysisComponent"

@Component({
    selector: "twine-spreadsheet",
    templateUrl: "./SpreadsheetComponent.html",
    styleUrls: [
        "./SpreadsheetComponent.css",
        "../../../../common/styles/grid.common.css",
        "../../../../common/wijmo/styles/wijmo.min.css",
        "../../../../common/wijmo/styles/wijmo.theme.twine.min.css",
        "../../../../common/wijmo/styles/flexgrid.overlay.min.css",
        "../../../../common/wijmo/styles/flexgrid.headerdropshadow.min.css",
        "../../../../common/wijmo/styles/flexgrid.multiuserselection.min.css",
        "../../../../common/wijmo/styles/flexgrid.inputmanager.min.css",
        "../../../../common/wijmo/styles/flexgrid.multirangeselection.min.css"
    ],
    providers: [
        // NOTE: (ED - 050317) The current selection will be needed in multiple
        // components, however the rest of the details are not.  Look into
        // creating one class to manage selection and a seperate class to
        // draw which only the spreadsheet.component will use.
        [{ provide: GridSelectionManager, useClass: FlexGridMultiRangeSelectionManager }],
    ],
})
export class SpreadsheetComponent implements AfterViewInit {

    // This is the host within the template.
    @ViewChild("root", { static: true })
    ssRoot: ElementRef;
    // Get the component for interacting with the insert column menu.
    @ViewChild(InsertColumnMenuComponent, { static: true })
    insertColumnMenu: InsertColumnMenuComponent;

    private _gridWrapper: FlexGridUpdatableWrapper;
    private menu: TwineContextMenu;
    public commandExecuter: SpreadsheetCommandExecuter;
    private _selectionTimeoutID: number;
    private _dragging: Dragging;

    // TODO: this is tempororary for debugging
    private _clipboard: any;

    constructor(
        private _viewState: ViewState,
        private _messageService: MessageService,
        private _multiUserManager: SpreadsheetUserManager,
        private _selectionManager: GridSelectionManager,
        private _addItemToEstimate: AddItemToEstimate,
        private _updateToEstimate: UpdateToEstimate,
        private _viewInfoLoader: ViewInfoLoader,
        private _commandRouter: CommandRouter,
        private _commandInfo: CommandInfo) {

        this._selectionTimeoutID = 0;
        this._dragging = Dragging.None;

        this.commandExecuter = new SpreadsheetCommandExecuter(this);
        // Notify commands when the selection changes.  Some may care.
        // (ED - 112717) Maybe this should just be part of the SpreadsheetCommandExecuter?
        this.selectionManager.selectionChanged$.subscribe(args => this.commandExecuter.commandStateChanged());
        this._viewState.viewInfoChanged$.subscribe(args => this.commandExecuter.commandStateChanged());

        //this.menu = new TwineContextMenu(this, twineNoman);
        this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);

        this._messageService.addHandler(
            AddItemToEstimateMessages.newDbItemCreated,
            message => {
                if (message.content)
                    this.newDbItemCreated(message.content.typeId, message.content.idOriginal, message.content.idNew);
            });

    }

    ngAfterViewInit(): void {
        if (this.insertColumnMenu == null)
            throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
        this.insertColumnMenu.spreadsheetComponent = this;
        this.menu.createItems();
    }

    private newDbItemCreated(recTypeId: string, idOrig: number, idNew: number) {
        // TODO: maybe find a better way to do this
        // Ideally, we want to redraw the item that became a new db item
        // so that any especially "incomplete" visible effects get cleared.
        if (this._viewState.viewRecTypeId == recTypeId) {
            this._gridWrapper.invalidate(false);

            let rowIndex = this.viewState.viewTable.getRowIndexFromId(idNew);
            let colIndex = this.viewState.getColumnIndexFromFieldName(this.viewState.descriptionOrNameFieldName);

            if (rowIndex >= 0 && colIndex >= 0)
                this.selectCell(rowIndex, colIndex);

        }
    }


    get selectionManager(): GridSelectionManager {
        return this._selectionManager;
    }

    get menuItems(): Array<ContextMenuCommand> {
        return this.menu.items;
    }

    get user(): SpreadsheetHubUser {
        return this._multiUserManager.self;
    }

    get userManager(): SpreadsheetUserManager {
        return this._multiUserManager;
    }

    get columns(): Column[] {
        if (this._gridWrapper == null)
            return [];

        return this._gridWrapper.columns;
    }

    get viewState(): ViewState {
        return this._viewState;
    }

    get viewInfoLoader(): ViewInfoLoader {
        return this._viewInfoLoader;
    }


    initialize(flexGrid: FlexGrid) {

        flexGrid.columnFooters.rows.defaultSize = 30;

        // TODO: this should probably be in the FlexGridUpdatableWrapper
        flexGrid.resizedColumn.addHandler(
            (grid: FlexGrid, args: CellRangeEventArgs) => {
                let columns = args.panel.columns;
                this.viewState.columnsResized(columns)
            });

        this._gridWrapper = new FlexGridUpdatableWrapper(
            flexGrid,
            this._selectionManager,
            this._multiUserManager);

        this._viewState.initialize(this._gridWrapper);

        // We know this is a FlexGridSelectionManager because we provide it above, so this cast is safe.
        (<FlexGridSelectionManager>this._selectionManager).initialize(flexGrid);

        //this._userSelectionManager.setSelf(this.user);
        ////this._shadowRenderer.initialize(flexGrid);

        //this._multiUserManager.onUserJoined$.subscribe(
        //    (user: User) => this._userSelectionManager.addUser(user));
        //this._multiUserManager.onUserLeft$.subscribe(
        //    (user: User) => this._userSelectionManager.removeUser(user));

        // Handle the selection changes for the current user.
        //flexGrid.selectionChanged.addHandler(
        //    (s: FlexGrid, e: CellRangeEventArgs) => this.handleSelfSelectionChanged(s, e));
        //// Handle selection changes for other users.
        //this._spreadsheetHub.client.onSelectionChanged(
        //    (user: SpreadsheetHubUser, itemId: number, field: string) => {
        //        this._userSelectionManager.selectionChanged(user, (item: EstimateItem) => item.id == itemId, field);
        //    });

        //$scope.data.currentChanged.addHandler(function() {
        //    var item = $scope.viewState
        //        .getStatusBarEntriesItem($scope.data.currentItem ? $scope.data.currentItem.dataItem : null);

        //    $scope._messageService.sendMessage({
        //        id: "",
        //        type: Spreadsheet.Controllers.StatusBarController.updateStatusEntryValues,
        //        isExternal: false,
        //        content: {
        //            item: item
        //        }
        //    });
        //});

        flexGrid.formatItem.addHandler(
            (s: FlexGrid, e: FormatItemEventArgs) => {
                this._viewState.itemFormatter(e.panel, e.row, e.col, e.cell);
            });;


        //// Resizes the grid to fit within its flexibly sized container.
        //FlexGridSizeHelper.ManageResizeToFitHost(flexGrid, this.hostElement);
        ViewUtils.setupGrid(flexGrid);

        if (this._commandRouter)
            this._commandRouter.addCommandExecuter(this.commandExecuter);

        this.menu.setupGrid(this._gridWrapper);
    }

    // the "binding" is not required to be a simple property name.  We are not using the grid's native access of record values,
    // we are using angular.  So from that perspective, the binding couild be anything, actually.  "1", "2", "3", "4" if you wanted.
    // It is up to the ViewRec to resolve it to actual data in getFieldValue().  Not our business how it does that.
    // For EstimatingEntities, getFieldValue expects dotted propety notation.
    bindingResolver(item: ViewRec, binding: string) {
        let fieldName = binding;

        if (item == null || item.getFieldValue == null)
            return undefined;

        let value = item.getFieldValue(fieldName);
        return value;
    }

    draggedColumn(flex: FlexGrid, event: CellRangeEventArgs) {
        let breakpoint = 0;
        console.log("draggedColumn: " + event.col);

        // TODO: Ed, not sure how we should do this, but the wrapper needs to get the new columns from the flexgrid
        this._gridWrapper.reloadColumnFromGrid();

        // TODO: complete this
        if (this._dragging === Dragging.Columns) {
            if (this.columns && this.columns.length) {
                let fieldNamesOrder = this.columns.map((v) => v.binding);
                this.viewState.reorderColumns(fieldNamesOrder);
            }
        }

    }

    draggingColumn(flex: FlexGrid, event: CellRangeEventArgs) {
        let breakpoint = 0;
        console.log("draggingColumn: " + event.col);

        // TODO: complete this
        this._dragging = Dragging.Columns;
    }

    draggedRow(flex: FlexGrid, event: CellRangeEventArgs) {
        let breakpoint = 0;
        console.log("draggedRow: " + event.row);

        // TODO: complete this
        this._dragging = Dragging.Rows;

    }

    draggingRow(flex: FlexGrid, event: CellRangeEventArgs) {
        let breakpoint = 0;
        console.log("draggingRow: " + event.row);

        // TODO: complete this
    }

    droppingRowOrColumn(flex: FlexGrid, event: EventArgs) {
        let breakpoint = 0;
        console.log("droppedRowOrColumn");

        // TODO: complete this
        if (this._dragging === Dragging.Columns) {
            if (this.columns && this.columns.length) {
                let fieldNamesOrder = this.columns.map((v) => v.binding);
                this.viewState.reorderColumns(fieldNamesOrder);
            }
        }
    }


    shouldShowAnalysisIndicator(item: EstimateItem, col: Column) {

        if (item == null)
            return undefined;

        const propName = col.binding;

        const result = item.costHistory &&
            item.costHistory.items &&
            item.costHistory.items[propName] &&
            Math.abs(item.costHistory.items[propName].percentage) > 50;

        return result;
    }

    // Temp vars.  I am sure there is a better way to do this.
    costHistoryFieldName: string;
    costHistoryFieldDisplayName: string;
    costHistoryItem: EstimateItem;
    costHistoryPercentage: number;
    costHistoryAmount: number;

    showAnalysisPopup(e: MouseEvent, item: EstimateItem, col: Column) {

        if (item.estimate == null)
            return;

        // Get and remember cost history info
        this.costHistoryFieldName = col.binding;
        this.costHistoryFieldDisplayName = FieldUtils.getFieldDisplayName(item.estimate.estimateItemFieldInfos, col.binding);
        this.costHistoryItem = item;

        // Current column of cost history
        const chi = item.costHistory.items[col._binding._key];
        this.costHistoryPercentage = chi.percentage;
        this.costHistoryAmount = chi.amount;

        const relativeMouseLoc = e.relativeTo(this.ssRoot.nativeElement);

        const popup = Object.throwIfUndefined(document.getElementById("analysisPopup"));
        popup.style.display = "inline";
        // TODO: Might need to adjust location based on side of the screen.
        // If the popup is far to the right, we might need to slide it left more
        // and flip the popup bubble arrow to the other side.
        popup.style.left = (relativeMouseLoc.x - 67) + "px";
        popup.style.top = (relativeMouseLoc.y - popup.clientHeight + 10) + "px";
    }

    openAnalysis() {
        this.hideAnalysisPopup();

        var quantityItem = new QuantityItem();
        quantityItem.id = this.costHistoryItem.id;
        quantityItem.recTypeId = EstimateItem.typeId;
        quantityItem.code = this.costHistoryItem.displayCode;
        quantityItem.nameOrDescription = this.costHistoryItem.description;
        quantityItem.quantity = this.costHistoryItem.takeoffQuantity;
        quantityItem.unit = this.costHistoryItem.takeoffUnit;
        quantityItem.total = this.costHistoryItem.total;

        this._messageService.sendMessage({
            id: "",
            type: HistoricalAnalysisMessages.setTarget,
            content: {
                id: this.costHistoryItem.id,
                label: this.costHistoryFieldDisplayName,
                field: this.costHistoryFieldName,
                item: quantityItem
            }
        });
    }

    hideAnalysisPopup() {
        const div = Object.throwIfUndefined(document.getElementById("analysisPopup"));
        div.style.display = "none";
    }

    // Context menu
    menuInit(sender: Menu) {
        this.menu.initialize(sender);
    }

    menuItemClicked(sender: Menu) {
        this.menu.itemClicked(sender);
    }

    matchRow(row: GridRow, cell: CellIdentifier): boolean {
        return (<ViewRec>row.data).id.toString() === cell.row;
    }

    matchColumn(column: GridColumn, cell: CellIdentifier): boolean {
        return column.binding === cell.column;
    }

    /*
    // ISpreadsheetComponent implementation
    removeColumn(colNumber: number) {
        // Caller checks user permission and validility (ie no removing frozen columns)
        this._viewState.removeColumn(colNumber);
    }

    hideColumn(colNumber: number) {
        this._viewState.hideColumn(-1);
    }

    unhideColumn(colNumber: number, right: boolean) {
        if (colNumber == -1)
            this._viewState.unhideColumnsInSelection();
        else if (right)
            this._viewState.unhideColumnToTheRight(colNumber);
        else
            this._viewState.unhideColumnToTheLeft(colNumber);
    }

    */
    insertColumn(colNumber: number, right: boolean) {

        if (right) {
            this.insertColumnMenu.showToRightByIndex(colNumber);
        } else {
            this.insertColumnMenu.showToLeftByIndex(colNumber);
        }
    }

    isColumnCurrentOrInserting(column: Column): boolean {
        const res = this.insertColumnMenu && this.insertColumnMenu.isColumnCurrentOrInserting(column);
        return res;
    }

    cellEditBeginning(args: CellEditBeginningArgs) {
        args.cancel = !this._viewState.cellBeginningEdit(this._gridWrapper.grid, args.range.row, args.range.col);
    }

    cellEditEnded(args: CellEditEndedArgs) {
        this._viewState.cellEditEnded(args.value, args.range.row, args.range.col);
    }

    cellEditGetText(row: number, col: number): string {
        if (this._viewState)
            return this._viewState.getGridEditText(row, col);

        return "";
    }

    // TODO figure out how to do this correctly when selection manager is done
    selectRow(rowIndex: number) {
        let grid = this._gridWrapper;

        grid.selectionManager.selectRows(rowIndex);
    }

    // TODO figure out how to do this correctly when selection manager is done
    selectColumn(rowIndex: number) {
        let grid = this._gridWrapper;

        grid.selectionManager.selectColumns(rowIndex);
    }

    selectCell(rowIndex: number, columnIndex) {
        let grid = this._gridWrapper;

        grid.selectionManager.selectCells(rowIndex, columnIndex);
    }

    autoSizeColumnHeaders() {
        let grid = this._gridWrapper;

        grid.autoSizeColumnHeaders();
    }

    invalidateGrid() {
        let grid = this._gridWrapper;

        grid.invalidate();
    }

    deleteItem(item: ViewRec) {
        const nameof = <T>(name: keyof T) => name;
        let entity = item as EstimatingEntity;
        let currentUser = "Dan"// TODO: get this from somewhere
        let changeMethod = "Deleting";
        if (!entity.isDeleted) {
            entity.isDeleted = true;
            this._updateToEstimate.updateItem(entity, [nameof<EstimatingEntity>("isDeleted")], currentUser, changeMethod);
            this.viewState.refreshRows(this.viewState.viewRecTypeId);
        }
    }


    // TODO: remove at some point
    // This is just some test code to get around the problems with the input manager and also wijmo not letting us enter endit mode on cells.
    // Also handy for demoing cell changes without involving the grid user input
    addtoFocusCell(incr: number): boolean {
        let grid = this._gridWrapper;

        if (grid.selectionManager.activeCell == null)
            return false;

        let rowIndex = grid.selectionManager.activeCell.row;
        let colIndex = grid.selectionManager.activeCell.column;
        let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
        let columns = this.viewState.columns;

        if (colIndex < columns.length) {
            let fieldName = this.viewState.columns[colIndex].fieldName;
            let dataType = this.viewState.columns[colIndex].dataType;

            if (! rec.fieldChangeAllowed(fieldName))
                return false;

            let oldValue;
            let newValue;

            if (dataType === DataType.Number) {
                oldValue = Object.defaultIfUndefined<number>(rec.getFieldValue(fieldName), 0);
                newValue = oldValue + incr;
            } else if (dataType === DataType.String) {
                oldValue = Object.defaultIfUndefined<string>(rec.getFieldValue(fieldName), "");
                newValue = oldValue.toString();

                let next = oldValue.length;
                if (newValue.length == 0)
                    newValue = "1";
                else {
                    let next = newValue.length - 1;
                    while (newValue[next] >= "0" && newValue[next] <= "9") {
                        next--;
                    }

                    let numbertext = newValue.substr(next+1);
                    let nonnumbertext = newValue.substr(0, next);
                    let number = parseInt(numbertext);

                    if (isNaN(number))
                        number = 0;

                    number += 1;

                    nonnumbertext.trim();
                    if (nonnumbertext)
                        nonnumbertext += " ";

                    newValue = nonnumbertext + number.toString();
                }
            } else if (dataType === DataType.Boolean) {
                oldValue = Object.defaultIfUndefined<boolean>(rec.getFieldValue(fieldName), false);
                newValue = oldValue ? false : true;
            } else {
                oldValue = null;
                newValue = null;
            }

            if (newValue != oldValue) {
                if (rec.userChangedField(fieldName, newValue)) {
                    this.viewState.viewRecManager.fieldWasChanged(rec, fieldName, "AddtoFocusCell");
                    //this.viewState.notifyFieldChanged(rec.getRecType(), rec.id, fieldName);
                    this.viewState.notifyFieldChanged(rec, fieldName);
                }
            }
        }

        return true;
    }

    incrementFocusCell() {
        this.addtoFocusCell(1);
    }

    decrementFocusCell() {
        this.addtoFocusCell(-1);
    }

    addNewItem() {
        const typeId = this._viewState.viewRecTypeId.toString();
        let entityToAdd = this._viewState.viewRecManager.createBlankItem(typeId) as EstimatingEntity;
        if (entityToAdd) {
            this._addItemToEstimate.addNewItem(entityToAdd);

            let descripOrNameSpec = entityToAdd.getDefaultDescriptionOrName();
            if (descripOrNameSpec != undefined && descripOrNameSpec.fieldName != undefined && descripOrNameSpec.value != undefined) {
                let currentUser = ""// TODO: decide if we will support the notion of a blank user meaning the system made an update
                let changeMethod = "Initializing";

                entityToAdd[descripOrNameSpec.fieldName] = descripOrNameSpec.value;

                this._updateToEstimate.updateItem(entityToAdd, [descripOrNameSpec.fieldName], currentUser, changeMethod);
            }

            this._viewState.viewRecManager.refreshRows(typeId).then((rows) => {
                let rowIndex = rows.findIndex((row) => row.dataItem == entityToAdd);
                if (rowIndex >= 0) {
                    let colIndex = this._viewState.getColumnIndexFromFieldName(this._viewState.descriptionOrNameFieldName);
                    if (colIndex < 0)
                        colIndex = 0;

                    this.selectCell(rowIndex, colIndex);
                }
            });
        }
    }

    refreshGrid() {
        const typeId = this._viewState.viewRecTypeId.toString();
        let rowIndex = 0;
        let colIndex = 0;
        let cell = this.selectionManager.activeCell;
        let id = 0;

        if (cell) {
            rowIndex = cell.row;
            colIndex = cell.column;
            let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
            if (rec)
                id = rec.id;
        }

        this._viewState.viewRecManager.refreshRows(typeId).then((rows) => {
            if (id != 0) {
                let rowIndexNew = this.viewState.viewTable.getRowIndexFromId(id);
                if (rowIndexNew >= 0)
                    rowIndex = rowIndexNew;
            }

            this.selectCell(rowIndex, colIndex);
        });
    }

    public get clipboard(): any {
        return this._clipboard;
    }


    // TODO: this is temp for debugging, only works for single cells at the moment
    copySelectionCell() {
        let grid = this._gridWrapper;

        if (grid.selectionManager.activeCell == null)
            return;

        let rowIndex = grid.selectionManager.activeCell.row;
        let colIndex = grid.selectionManager.activeCell.column;
        let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
        let columns = this.viewState.columns;

        if (colIndex < columns.length) {
            let fieldName = this.viewState.columns[colIndex].fieldName;
            let dataType = this.viewState.columns[colIndex].dataType;

            let copyValue: any;

            if (dataType === DataType.Number) {
                copyValue = Object.defaultIfUndefined<number>(rec.getFieldValue(fieldName), 0);
            } else if (dataType === DataType.String) {
                copyValue = Object.defaultIfUndefined<string>(rec.getFieldValue(fieldName), "");
            } else if (dataType === DataType.Boolean) {
                copyValue = Object.defaultIfUndefined<boolean>(rec.getFieldValue(fieldName), false);
            } else {
                copyValue = null;
            }

            this._clipboard = copyValue;
        }
    }


    // TODO: this is temp for debugging, only works for single cells at the moment
    pasteSelectionCell() {
        let grid = this._gridWrapper;

        if (grid.selectionManager.activeCell == null)
            return;

        let rowIndex = grid.selectionManager.activeCell.row;
        let colIndex = grid.selectionManager.activeCell.column;
        let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
        let columns = this.viewState.columns;

        if (colIndex < columns.length) {
            let fieldName = this.viewState.columns[colIndex].fieldName;
            let dataType = this.viewState.columns[colIndex].dataType;

            let pasteValue = this._clipboard;

            if (pasteValue != null) {
                let typePaste = typeof (pasteValue);

                if (dataType === DataType.Number && typePaste != "number") {
                    pasteValue = null;
                } else if (dataType === DataType.String && typePaste != "string") {
                    pasteValue = null;
                } else if (dataType === DataType.Boolean && typePaste != "boolean") {
                    pasteValue = null;
                }

                if (pasteValue != null) {
                    if (rec.userChangedField(fieldName, pasteValue)) {
                        this.viewState.viewRecManager.fieldWasChanged(rec, fieldName, "Paste");
                        //this.viewState.notifyFieldChanged(rec.getRecType(), rec.id, fieldName);
                        this.viewState.notifyFieldChanged(rec, fieldName);
                    }
                }
            }
        }
    }

    cutSelectionCell() {
        let grid = this._gridWrapper;

        if (grid.selectionManager.activeCell == null)
            return;

        let rowIndex = grid.selectionManager.activeCell.row;
        let colIndex = grid.selectionManager.activeCell.column;
        let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
        let columns = this.viewState.columns;

        if (colIndex < columns.length) {
            let fieldName = this.viewState.columns[colIndex].fieldName;
            let dataType = this.viewState.columns[colIndex].dataType;

            let copyValue: any;
            let emptyValue: any = null;

            if (dataType === DataType.Number) {
                copyValue = Object.defaultIfUndefined<number>(rec.getFieldValue(fieldName), 0);
                emptyValue = 0;
            } else if (dataType === DataType.String) {
                copyValue = Object.defaultIfUndefined<string>(rec.getFieldValue(fieldName), "");
                emptyValue = "";
            } else if (dataType === DataType.Boolean) {
                copyValue = Object.defaultIfUndefined<boolean>(rec.getFieldValue(fieldName), false);
                emptyValue = false;
            } else {
                copyValue = null;
                emptyValue = null;
            }

            this._clipboard = copyValue;

            if (emptyValue != null) {
                if (rec.userChangedField(fieldName, emptyValue)) {
                    this.viewState.viewRecManager.fieldWasChanged(rec, fieldName, "Cut");
                    //this.viewState.notifyFieldChanged(rec.getRecType(), rec.id, fieldName);
                    this.viewState.notifyFieldChanged(rec, fieldName);
                }
            }
        }
    }

}

enum Dragging {
    None,
    Rows,
    Columns
}
