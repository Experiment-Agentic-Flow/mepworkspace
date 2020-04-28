// import { AfterViewInit, Component, ElementRef, ViewChild } from "@angular/core";

// //OTM import { SpreadsheetUserManager } from "../services/SpreadsheetHubProxy";
// //OTM import { MessageService } from "common/messaging/MessageService";
// //OTM import { HistoricalAnalysisMessages } from "../Messages";
// import { ViewState } from "../view/ViewState";
// import { ViewColumn } from "../view/ViewInfo";
// import { ColumnInfo } from "../field/ColumnInfo";
// import { ViewRec, ViewRecGroupType } from "../view/ViewRec";
// import { ViewUtils } from "../view/ViewUtils";
// import { FlexGridUpdatableWrapper } from "../view/FlexGridUpdatableWrapper";
// import { FieldPath } from "../field/FieldPath";
// //import { EstimateItem } from "../data/EstimateItem";
// import { EstimatingEntity } from "../data/TwineRec";
// //import { GridColumn, GridRow } from "common/grid/overlay/GridOverlayUtilities";
// //OTM import { GridColumn } from "common/grid/Column";
// //OTM import { GridRow } from "common/grid/GridRow";
// //OTM import { CellIdentifier } from "common/grid/Cell";
// //OTM import { SpreadsheetHubUser } from "../services/SpreadsheetHubProxy";
// //OTM import { GridSelectionManager } from "common/grid/selection/GridSelectionManager";
// //OTM import { FlexGridSelectionManager } from "common/wijmo/flexgrid/selection/FlexGridSelectionManager";
// //OTM import { FlexGridMultiRangeSelectionManager } from "common/wijmo/flexgrid/selection/FlexGridMultiRangeSelectionManager";
// //OTM import { CellEditBeginningArgs, CellEditEndedArgs } from "common/wijmo/flexgrid/overlay/children/FlexGridInputComponent";

// import { CellRangeEventArgs, Column, FlexGrid, FormatItemEventArgs, CellType, GridPanel } from "@grapecity/wijmo.grid";
// import { Menu } from "@grapecity/wijmo.input";
// import { EventArgs } from "@grapecity/wijmo";
// import { ViewInfoLoader } from "../services/ViewInfoLoader"
// import { TypeId } from "../data/TypeId";
// import { MockEstimate } from "./MockEstimate"

// //OTM import { ContextMenuCommand, TwineContextMenu } from "../view/TwineContextMenu"
// //OTM import { InsertColumnMenuComponent } from "./InsertColumnMenuComponent"
// //OTM import { CommandRouter } from "../services/CommandRouter"
// //OTM import { CommandInfo } from "../services/CommandInfo"
// //OTM import { SpreadsheetCommandExecuter } from "../services/SpreadsheetCommandExecuter"
// import { AddItemToEstimate } from "../services/AddItemToEstimate";
// import { UpdateToEstimate } from "../services/UpdateToEstimate";
// //OTM import { AddItemToEstimateMessages } from "../Messages"
// //OTM import { QuantityItem } from "./HistoricalAnalysisComponent"
// import { EstimateLoader } from "../services/EstimateLoader";

// @Component({
//     selector: "twine-spreadsheet_premep",
//     templateUrl: "./SpreadsheetComponent.html",
//     styleUrls: [
//         "./SpreadsheetComponent.css",
//         "../common/styles/grid.common.css",
//         "../common/wijmo/styles/wijmo.min.css",
//         "../common/wijmo/styles/wijmo.theme.twine.min.css",
//         "../common/wijmo/styles/flexgrid.overlay.min.css",
//         "../common/wijmo/styles/flexgrid.headerdropshadow.min.css",
//         "../common/wijmo/styles/flexgrid.multiuserselection.min.css",
//         "../common/wijmo/styles/flexgrid.inputmanager.min.css",
//         "../common/wijmo/styles/flexgrid.multirangeselection.min.css"
//     ],
//     providers: [
//         // NOTE: (ED - 050317) The current selection will be needed in multiple 
//         // components, however the rest of the details are not.  Look into 
//         // creating one class to manage selection and a seperate class to 
//         // draw which only the spreadsheet.component will use.
//         //OTM [{ provide: GridSelectionManager, useClass: FlexGridMultiRangeSelectionManager }],
//     ],
// })
// export class SpreadsheetComponentPreMep implements AfterViewInit {

//     // This is the host within the template.
//     @ViewChild("root", { static: false })
//     ssRoot: ElementRef;
//     // Get the component for interacting with the insert column menu.
//     //OTM @ViewChild(InsertColumnMenuComponent)
//     //OTM insertColumnMenu: InsertColumnMenuComponent;

//     private _gridWrapper: FlexGridUpdatableWrapper;
//     //OTM private menu: TwineContextMenu;
//     //OTM public commandExecuter: SpreadsheetCommandExecuter;
//     private _selectionTimeoutID: number;
//     private _dragging: Dragging;

//     // TODO: this is tempororary for debugging
//     private _clipboard: any;

//     constructor(
//         private _viewState: ViewState,
//         //OTM private _messageService: MessageService,
//         //OTM private _multiUserManager: SpreadsheetUserManager,
//         //OTM private _selectionManager: GridSelectionManager,
//         private _addItemToEstimate: AddItemToEstimate, 
//         private _updateToEstimate: UpdateToEstimate,
//         private _estimateLoader: EstimateLoader,

//         private _viewInfoLoader: ViewInfoLoader) {
//         //OTM private _commandRouter: CommandRouter,
//         //OTM private _commandInfo: CommandInfo) {

//         this._selectionTimeoutID = 0;
//         this._dragging = Dragging.None;
// /*OTM
//         this.commandExecuter = new SpreadsheetCommandExecuter(this);
//         // Notify commands when the selection changes.  Some may care.
//         // (ED - 112717) Maybe this should just be part of the SpreadsheetCommandExecuter?
//         this.selectionManager.selectionChanged$.subscribe(args => this.commandExecuter.commandStateChanged());
//         this._viewState.viewInfoChanged$.subscribe(args => this.commandExecuter.commandStateChanged());

//         //this.menu = new TwineContextMenu(this, twineNoman);
//         this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);

//         this._messageService.addHandler(
//             AddItemToEstimateMessages.newDbItemCreated,
//             message => {
//                 if (message.content)
//                     this.newDbItemCreated(message.content.typeId, message.content.idOriginal, message.content.idNew);
//             });

// */
//     }

//     ngAfterViewInit(): void {
// /*OTM
//         if (this.insertColumnMenu == null)
//             throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
//         this.insertColumnMenu.spreadsheetComponent = this;
//         this.menu.createItems();
// */
//       }

//     private newDbItemCreated(recTypeId: string, idOrig: string, idNew: string) {
//         // TODO: maybe find a better way to do this
//         // Ideally, we want to redraw the item that became a new db item
//         // so that any especially "incomplete" visible effects get cleared.
//         if (this._viewState.viewRecTypeId == recTypeId) {
//             this._gridWrapper.invalidate(false);

//             let rowIndex = this.viewState.viewTable.getRowIndexFromId(idNew);
//             let colIndex = this.viewState.getColumnIndexFromFieldName(this.viewState.descriptionOrNameFieldName);

//             if (rowIndex >= 0 && colIndex >= 0)
//                 this.selectCell(rowIndex, colIndex);

//         }
//     }

// /*OTM
//     get selectionManager(): GridSelectionManager {
//         return this._selectionManager;
//     }

//     get menuItems(): Array<ContextMenuCommand> {
//         return this.menu.items;
//     }

//     get user(): SpreadsheetHubUser {
//         return this._multiUserManager.self;
//     }

//     get userManager(): SpreadsheetUserManager {
//         return this._multiUserManager;
//     }
// */
//     get columns(): ColumnInfo[] {
//         if (this._gridWrapper == null)
//             return [];

//         return this._gridWrapper.columns;
//     }

//     get wijmoColumns(): Column[] {
//         if (this._gridWrapper == null)
//             return [];

//         return this._gridWrapper.wijmoColumns;
//     }

//     get viewState(): ViewState {
//         return this._viewState;
//     }

//     get viewInfoLoader(): ViewInfoLoader {
//         return this._viewInfoLoader;
//     }

//     initialize(flexGrid: FlexGrid) {

//         flexGrid.columnFooters.rows.defaultSize = 30;

//         // TODO: this should probably be in the FlexGridUpdatableWrapper
//         flexGrid.resizedColumn.addHandler(
//             (grid: FlexGrid, args: CellRangeEventArgs) => {
//                 let columns: ColumnInfo[] = [];
//                 for (let wc of args.panel.columns) {
//                     let column = new ViewColumn(wc.binding, wc.dataType, wc.header, wc.width, wc.align, wc.format);
//                     columns.push(column);
//                 }
//                 this.viewState.columnsResized(columns);
//             });

//         this._gridWrapper = new FlexGridUpdatableWrapper(
//             flexGrid,
//             this.viewState);//OTM ,
//             //OTM this._selectionManager,
//             //OTM this._multiUserManager);

//         this._viewState.initialize(this._gridWrapper);

//         // We know this is a FlexGridSelectionManager because we provide it above, so this cast is safe.
//         //OTM (<FlexGridSelectionManager>this._selectionManager).initialize(flexGrid);

//         //this._userSelectionManager.setSelf(this.user);
//         ////this._shadowRenderer.initialize(flexGrid);

//         //this._multiUserManager.onUserJoined$.subscribe(
//         //    (user: User) => this._userSelectionManager.addUser(user));
//         //this._multiUserManager.onUserLeft$.subscribe(
//         //    (user: User) => this._userSelectionManager.removeUser(user));

//         // Handle the selection changes for the current user.
//         //flexGrid.selectionChanged.addHandler(
//         //    (s: FlexGrid, e: CellRangeEventArgs) => this.handleSelfSelectionChanged(s, e));   
//         //// Handle selection changes for other users.
//         //this._spreadsheetHub.client.onSelectionChanged(
//         //    (user: SpreadsheetHubUser, itemId: string, field: string) => {
//         //        this._userSelectionManager.selectionChanged(user, (item: EstimateItem) => item.id == itemId, field);
//         //    });

//         //$scope.data.currentChanged.addHandler(function() {
//         //    var item = $scope.viewState
//         //        .getStatusBarEntriesItem($scope.data.currentItem ? $scope.data.currentItem.dataItem : null);

//         //    $scope._messageService.sendMessage({
//         //        id: "",
//         //        type: Spreadsheet.Controllers.StatusBarController.updateStatusEntryValues,
//         //        isExternal: false,
//         //        content: {
//         //            item: item
//         //        }
//         //    });
//         //});

//         flexGrid.formatItem.addHandler(
//             (s: FlexGrid, e: FormatItemEventArgs) => {
//                 this._gridWrapper.itemFormatter(this._viewState, e.panel, e.row, e.col, e.cell);
//             });;


//         //// Resizes the grid to fit within its flexibly sized container.
//         //FlexGridSizeHelper.ManageResizeToFitHost(flexGrid, this.hostElement);
//         ViewUtils.setupGrid(flexGrid);

//         //OTM if (this._commandRouter)
//         //OTM     this._commandRouter.addCommandExecuter(this.commandExecuter);

//         //OTM this.menu.setupGrid(this._gridWrapper);

//         let viewInfo = this._viewInfoLoader.getByName("All Item Details");
//         this._viewState.setViewInfo(viewInfo);

//         MockEstimate.loadMockEstimate(this._viewState, this._estimateLoader);
//         console.log("Mock Estimate Loaded")
//     }

//     // the "binding" is not required to be a simple property name.  We are not using the grid's native access of record values, 
//     // we are using angular.  So from that perspective, the binding couild be anything, actually.  "1", "2", "3", "4" if you wanted.
//     // It is up to the ViewRec to resolve it to actual data in getFieldValue().  Not our business how it does that.
//     // For EstimatingEntities, getFieldValue expects dotted propety notation.
//     bindingResolver(item: ViewRec, binding: string) {
//         let fieldName = binding;

//         let value = this._viewState.getFieldValue(item, fieldName);
//         return value;
//     }

//     draggedColumn(flex: FlexGrid, event: CellRangeEventArgs) {
//         let breakpoint = 0;
//         console.log("draggedColumn: " + event.col);

//         // TODO: Ed, not sure how we should do this, but the wrapper needs to get the new columns from the flexgrid
//         this._gridWrapper.reloadColumnFromGrid();

//         // TODO: complete this
//         if (this._dragging === Dragging.Columns) {
//             if (this.columns && this.columns.length) {
//                 let fieldNamesOrder = this.columns.map((v) => v.fieldName);
//                 this.viewState.reorderColumns(fieldNamesOrder);
//             }
//         }

//     }

//     draggingColumn(flex: FlexGrid, event: CellRangeEventArgs) {
//         let breakpoint = 0;
//         console.log("draggingColumn: " + event.col);

//         // TODO: complete this
//         this._dragging = Dragging.Columns;
//     }

//     draggedRow(flex: FlexGrid, event: CellRangeEventArgs) {
//         let breakpoint = 0;
//         console.log("draggedRow: " + event.row);

//         // TODO: complete this
//         this._dragging = Dragging.Rows;

//     }

//     draggingRow(flex: FlexGrid, event: CellRangeEventArgs) {
//         let breakpoint = 0;
//         console.log("draggingRow: " + event.row);

//         // TODO: complete this
//     }

//     droppingRowOrColumn(flex: FlexGrid, event: EventArgs) {
//         let breakpoint = 0;
//         console.log("droppedRowOrColumn");

//         // TODO: complete this
//         if (this._dragging === Dragging.Columns) {
//             if (this.columns && this.columns.length) {
//                 let fieldNamesOrder = this.columns.map((v) => v.fieldName);
//                 this.viewState.reorderColumns(fieldNamesOrder);
//             }
//         }
//     }
// /* OTM
//     //shouldShowAnalysisIndicator(item: EstimateItem, fieldName: string) {
//         shouldShowAnalysisIndicator(item: any, fieldName: string) {

//         if (item == null)
//             return undefined;

//         const propName = fieldName;

//         const result = item.costHistory &&
//             item.costHistory.items &&
//             item.costHistory.items[propName] &&
//             Math.abs(item.costHistory.items[propName].percentage) > 50;

//         return result;
//     }

//     // Temp vars.  I am sure there is a better way to do this.
//     costHistoryFieldName: string;
//     costHistoryFieldDisplayName: string;
//     //costHistoryItem: EstimateItem;
//     costHistoryItem: any;
//     costHistoryPercentage: number;
//     costHistoryAmount: number;

//     //showAnalysisPopup(e: MouseEvent, item: EstimateItem, fieldName: string) {
//     showAnalysisPopup(e: MouseEvent, item: any, fieldName: string) {

//         if (item.estimate == null)
//             return;

//         // Get and remember cost history info
//         this.costHistoryFieldName = fieldName;
//         this.costHistoryFieldDisplayName = FieldUtils.getFieldDisplayName(item.estimate.estimateItemFieldInfos, fieldName);
//         this.costHistoryItem = item;

//         // Current column of cost history
//         const chi = item.costHistory.items[this.costHistoryFieldName];
//         this.costHistoryPercentage = chi.percentage;
//         this.costHistoryAmount = chi.amount;

//         const relativeMouseLoc = e.relativeTo(this.ssRoot.nativeElement);

//         const popup = Object.throwIfUndefined(document.getElementById("analysisPopup"));
//         popup.style.display = "inline";
//         // TODO: Might need to adjust location based on side of the screen.
//         // If the popup is far to the right, we might need to slide it left more 
//         // and flip the popup bubble arrow to the other side.
//         popup.style.left = (relativeMouseLoc.x - 67) + "px";
//         popup.style.top = (relativeMouseLoc.y - popup.clientHeight + 10) + "px";
//     }

//     openAnalysis() {
//         this.hideAnalysisPopup();

//         var quantityItem = new QuantityItem();
//         quantityItem.id = this.costHistoryItem.id;
//         quantityItem.recTypeId = TypeId.EstimateItem;
//         quantityItem.code = this.costHistoryItem.displayCode;
//         quantityItem.nameOrDescription = this.costHistoryItem.description;
//         quantityItem.quantity = this.costHistoryItem.takeoffQuantity;
//         quantityItem.unit = this.costHistoryItem.takeoffUnit;
//         quantityItem.total = this.costHistoryItem.total;

//         this._messageService.sendMessage({
//             id: "",
//             type: HistoricalAnalysisMessages.setTarget,
//             content: {
//                 id: this.costHistoryItem.id,
//                 label: this.costHistoryFieldDisplayName,
//                 field: this.costHistoryFieldName,
//                 item: quantityItem
//             }
//         });
//     }

//     hideAnalysisPopup() {
//         const div = Object.throwIfUndefined(document.getElementById("analysisPopup"));
//         div.style.display = "none";
//     }

//     // Context menu
//     menuInit(sender: Menu) {
//         this.menu.initialize(sender);
//     }

//     menuItemClicked(sender: Menu) {
//         this.menu.itemClicked(sender);
//     }

//     matchRow(row: GridRow, cellIdentifier: CellIdentifier): boolean {
//         let viewRec = row.dataItem as ViewRec;

//         return (viewRec.id === cellIdentifier.row);
//     }

//     matchColumn(column: GridColumn, cell: CellIdentifier): boolean {
//         return column.binding === cell.column;
//     }
// */
//     /*
//     // ISpreadsheetComponent implementation
//     removeColumn(colNumber: number) {
//         // Caller checks user permission and validility (ie no removing frozen columns)
//         this._viewState.removeColumn(colNumber);
//     }

//     hideColumn(colNumber: number) {
//         this._viewState.hideColumn(-1);
//     }

//     unhideColumn(colNumber: number, right: boolean) {
//         if (colNumber == -1)
//             this._viewState.unhideColumnsInSelection();
//         else if (right)
//             this._viewState.unhideColumnToTheRight(colNumber);
//         else
//             this._viewState.unhideColumnToTheLeft(colNumber);
//     }

//     */
//    /* OTM
//     insertColumn(colNumber: number, right: boolean) {

//         if (right) {
//             this.insertColumnMenu.showToRightByIndex(colNumber);
//         } else {
//             this.insertColumnMenu.showToLeftByIndex(colNumber);
//         }
//     }
// */
//     isColumnCurrentOrInserting(fieldName: string, index: number): boolean {
//         const res = false;//OTM this.insertColumnMenu && this.insertColumnMenu.isColumnCurrentOrInserting(fieldName, index);
//         return res;
//     }
// /*
//     cellEditBeginning(args: CellEditBeginningArgs) {
//         args.cancel = !this._viewState.cellBeginningEdit(this._gridWrapper.grid, args.range.row, args.range.col);
//     }

//     cellEditEnded(args: CellEditEndedArgs) {
//         this._viewState.cellEditEnded(args.value, args.range.row, args.range.col);
//     }
// */
//     cellEditGetText(row: number, col: number): string {
//         if (this._viewState)
//             return this._viewState.getGridEditText(row, col);

//         return "";
//     }

//     // TODO figure out how to do this correctly when selection manager is done
//     selectRow(rowIndex: number) {
//         let grid = this._gridWrapper;

//         //OTM grid.selectionManager.selectRows(rowIndex);
//     }

//     // TODO figure out how to do this correctly when selection manager is done
//     selectColumn(rowIndex: number) {
//         let grid = this._gridWrapper;

//         //OTM grid.selectionManager.selectColumns(rowIndex);
//     }

//     selectCell(rowIndex: number, columnIndex) {
//         let grid = this._gridWrapper;

//         //OTM grid.selectionManager.selectCells(rowIndex, columnIndex);
//     }

//     autoSizeColumnHeaders() {
//         let grid = this._gridWrapper;

//         grid.autoSizeColumnHeaders();
//     }

//     invalidateGrid() {
//         let grid = this._gridWrapper;

//         grid.invalidate();
//     }

//     deleteItem(item: ViewRec) {
//         let entity = item as EstimatingEntity;
//         let changeMethod = "Deleting";
//         if (!entity.isDeleted) {
//             entity.isDeleted = true;
//             this._updateToEstimate.updateItem(entity, [FieldPath.nameof<EstimatingEntity>("isDeleted")], changeMethod);
//             this.viewState.refreshRows(this.viewState.viewRecTypeId);
//         }
//     }


//     // TODO: remove at some point  
//     // This is just some test code to get around the problems with the input manager and also wijmo not letting us enter endit mode on cells.
//     // Also handy for demoing cell changes without involving the grid user input
//     /* OTM
//     addtoFocusCell(incr: number): boolean {
//         let grid = this._gridWrapper;
//         const typeId = this._viewState.viewRecTypeId;

//         if (grid.selectionManager.activeCell == null)
//             return false;

//         let rowIndex = grid.selectionManager.activeCell.row;
//         let colIndex = grid.selectionManager.activeCell.column;
//         let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
//         let columns = this.viewState.columns;

//         if (colIndex < columns.length) {
//             let fieldName = this.viewState.columns[colIndex].fieldName;
//             let dataType = this.viewState.columns[colIndex].dataType;


//             let oldValue;
//             let newValue;

//             if (dataType === DataType.Number) {
//                 oldValue = Object.defaultIfUndefined<number>(this.getFieldValue(rec, fieldName), 0);
//                 newValue = oldValue + incr;
//             } else if (dataType === DataType.String) {
//                 oldValue = Object.defaultIfUndefined<string>(this.getFieldValue(rec, fieldName), "");
//                 newValue = oldValue.toString();

//                 let next = oldValue.length;
//                 if (newValue.length == 0)
//                     newValue = "1";
//                 else {
//                     let next = newValue.length - 1;
//                     while (newValue[next] >= "0" && newValue[next] <= "9") {
//                         next--;
//                     }

//                     let numbertext = newValue.substr(next+1);
//                     let nonnumbertext = newValue.substr(0, next);
//                     let number = parseInt(numbertext);

//                     if (isNaN(number))
//                         number = 0;

//                     number += 1;

//                     nonnumbertext.trim();
//                     if (nonnumbertext)
//                         nonnumbertext += " ";

//                     newValue = nonnumbertext + number.toString();
//                 }
//             } else if (dataType === DataType.Boolean) {
//                 oldValue = Object.defaultIfUndefined<boolean>(this.getFieldValue(rec, fieldName), false);
//                 newValue = oldValue ? false : true;
//             } else {
//                 oldValue = null;
//                 newValue = null;
//             }

//             if (newValue != oldValue) {
//                 if (this.userChangedField(rec, fieldName, newValue)) {
//                     this.viewState.viewRecManager.fieldWasChanged(rec, fieldName, "AddtoFocusCell");
//                     //this.viewState.notifyFieldChanged(rec.getRecType(), rec.id, fieldName);
//                     this.viewState.notifyFieldChanged(rec, typeId, fieldName);
//                 }
//             }
//         }

//         return true;
//     }

//     incrementFocusCell() {
//         this.addtoFocusCell(1);
//     }

//     decrementFocusCell() {
//         this.addtoFocusCell(-1);
//     }
// */
//     addNewItem() {
//         const typeId = this._viewState.viewRecTypeId.toString();
//         let entityToAdd = this._viewState.viewRecManager.createBlankItem(typeId) as EstimatingEntity;
//         if (entityToAdd) {
//             this._addItemToEstimate.addNewItem(entityToAdd);

//             let descripOrNameSpec = entityToAdd.getDefaultDescriptionOrName();
//             if (descripOrNameSpec != undefined && descripOrNameSpec.fieldName != undefined && descripOrNameSpec.value != undefined) {
//                 let currentUser = ""// TODO: decide if we will support the notion of a blank user meaning the system made an update
//                 let changeMethod = "Initializing";

//                 entityToAdd[descripOrNameSpec.fieldName] = descripOrNameSpec.value;

//                 this._updateToEstimate.updateItem(entityToAdd, [descripOrNameSpec.fieldName], currentUser, changeMethod);
//             }

//             this._viewState.viewRecManager.refreshRows(typeId).then((rows) => {
//                 let rowIndex = rows.findIndex((row) => row.dataItem == entityToAdd);
//                 if (rowIndex >= 0) {
//                     let colIndex = this._viewState.getColumnIndexFromFieldName(this._viewState.descriptionOrNameFieldName);
//                     if (colIndex < 0)
//                         colIndex = 0;

//                     this.selectCell(rowIndex, colIndex);
//                 }
//             });
//         }
//     }

//     refreshGrid() {
//         const typeId = this._viewState.viewRecTypeId.toString();
//         let rowIndex = 0;
//         let colIndex = 0;
//         let cell = undefined; //OTM this.selectionManager.activeCell;
//         let id = "";

//         if (cell) {
//             rowIndex = cell.row;
//             colIndex = cell.column;
//             let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
//             if (rec)
//                 id = rec.id;
//         }

//         this._viewState.viewRecManager.refreshRows(typeId).then((rows) => {
//             if (id != "") {
//                 let rowIndexNew = this.viewState.viewTable.getRowIndexFromId(id);
//                 if (rowIndexNew >= 0)
//                     rowIndex = rowIndexNew;
//             }

//             this.selectCell(rowIndex, colIndex);
//         });
//     }

//     public get clipboard(): any {
//         return this._clipboard;
//     }


//     // TODO: this is temp for debugging, only works for single cells at the moment
//     /* OTM
//     copySelectionCell() {
//         let grid = this._gridWrapper;

//         if (grid.selectionManager.activeCell == null)
//             return;

//         let rowIndex = grid.selectionManager.activeCell.row;
//         let colIndex = grid.selectionManager.activeCell.column;
//         let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
//         let columns = this.viewState.columns;

//         if (colIndex < columns.length) {
//             let fieldName = this.viewState.columns[colIndex].fieldName;
//             let dataType = this.viewState.columns[colIndex].dataType;

//             let copyValue: any;

//             if (dataType === DataType.Number) {
//                 copyValue = Object.defaultIfUndefined<number>(this.getFieldValue(rec, fieldName), 0);
//             } else if (dataType === DataType.String) {
//                 copyValue = Object.defaultIfUndefined<string>(this.getFieldValue(rec, fieldName), "");
//             } else if (dataType === DataType.Boolean) {
//                 copyValue = Object.defaultIfUndefined<boolean>(this.getFieldValue(rec, fieldName), false);
//             } else {
//                 copyValue = null;
//             }

//             this._clipboard = copyValue;
//         }
//     }


//     // TODO: this is temp for debugging, only works for single cells at the moment
//     pasteSelectionCell() {
//         let grid = this._gridWrapper;
//         const typeId = this._viewState.viewRecTypeId;

//         if (grid.selectionManager.activeCell == null)
//             return;

//         let rowIndex = grid.selectionManager.activeCell.row;
//         let colIndex = grid.selectionManager.activeCell.column;
//         let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
//         let columns = this.viewState.columns;

//         if (colIndex < columns.length) {
//             let fieldName = this.viewState.columns[colIndex].fieldName;
//             let dataType = this.viewState.columns[colIndex].dataType;

//             let pasteValue = this._clipboard;

//             if (pasteValue != null) {
//                 let typePaste = typeof (pasteValue);

//                 if (dataType === DataType.Number && typePaste != "number") {
//                     pasteValue = null;
//                 } else if (dataType === DataType.String && typePaste != "string") {
//                     pasteValue = null;
//                 } else if (dataType === DataType.Boolean && typePaste != "boolean") {
//                     pasteValue = null;
//                 }

//                 if (pasteValue != null) {
//                     if (this._viewState.userChangedField(rec, fieldName, pasteValue)) {
//                         this.viewState.viewRecManager.fieldWasChanged(rec, fieldName, "Paste");
//                         //this.viewState.notifyFieldChanged(rec.getRecType(), rec.id, fieldName);
//                         this.viewState.notifyFieldChanged(rec, typeId, fieldName);
//                     }
//                 }
//             }
//         }
//     }

//     cutSelectionCell() {
//         let grid = this._gridWrapper;
//         const typeId = this._viewState.viewRecTypeId;

//         if (grid.selectionManager.activeCell == null)
//             return;

//         let rowIndex = grid.selectionManager.activeCell.row;
//         let colIndex = grid.selectionManager.activeCell.column;
//         let rec = this.viewState.viewTable.getViewRecByIndex(rowIndex);
//         let columns = this.viewState.columns;

//         if (colIndex < columns.length) {
//             let fieldName = this.viewState.columns[colIndex].fieldName;
//             let dataType = this.viewState.columns[colIndex].dataType;

//             let copyValue: any;
//             let emptyValue: any = null;

//             if (dataType === DataType.Number) {
//                 copyValue = Object.defaultIfUndefined<number>(this.getFieldValue(rec, fieldName), 0);
//                 emptyValue = 0;
//             } else if (dataType === DataType.String) {
//                 copyValue = Object.defaultIfUndefined<string>(this.getFieldValue(rec, fieldName), "");
//                 emptyValue = "";
//             } else if (dataType === DataType.Boolean) {
//                 copyValue = Object.defaultIfUndefined<boolean>(this.getFieldValue(rec, fieldName), false);
//                 emptyValue = false;
//             } else {
//                 copyValue = null;
//                 emptyValue = null;
//             }

//             this._clipboard = copyValue;

//             if (emptyValue != null) {
//                 if (this._viewState.userChangedField(rec, fieldName, emptyValue)) {
//                     this.viewState.viewRecManager.fieldWasChanged(rec, fieldName, "Cut");
//                     //this.viewState.notifyFieldChanged(rec.getRecType(), rec.id, fieldName);
//                     this.viewState.notifyFieldChanged(rec, typeId, fieldName);
//                 }
//             }
//         }
//     }
// */
// }

// enum Dragging {
//     None,
//     Rows,
//     Columns
// }
