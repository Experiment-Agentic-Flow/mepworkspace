import { Component, ElementRef, Input, ViewChild } from "@angular/core";
import { Key } from '@grapecity/wijmo';
import { CellRangeEventArgs, Column, GroupRow, FlexGrid, FormatItemEventArgs, Row, SelectionMode, KeyAction } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";
import { TranslocoService } from "@ngneat/transloco";
import { takeUntil, filter } from "rxjs/operators";
import { Subject } from "rxjs";

import { CommandInfo } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
import { CommandRouter } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
import { ViewState } from "./spreadsheet/view/ViewState";
import { ColumnInfo } from "./spreadsheet/field/ColumnInfo";
import { FlexGridUpdatableWrapper } from "./spreadsheet/view/FlexGridUpdatableWrapper";
import { ViewRow, ViewGroupRow } from "./spreadsheet/view/ViewRow";
// import { EstimateItem } from "./estimate.component";
import { ContextMenuCommand, TwineContextMenu } from "./view/TwineContextMenu";
import { EstimateViewManager } from "./spreadsheet/data/EstimateViewManager";
import { SpreadsheetClipboard } from "./spreadsheet-clipboard";
import { EstimateItemsExecuter, EstimateItemsCommandNames } from "./services/EstimateItemsCommandExecuter";
//import { Transition } from "./view/transition";

// = Old TWINE's SpreadsheetComponent
@Component({
  selector: "twine-spreadsheet",
  templateUrl: "./spreadsheet.component.html",
  styleUrls: [
    "./spreadsheet.component.css"
  ]
})
export class SpreadsheetComponent {
    // public for test
    @ViewChild("flex", { static: false }) flexGrid: FlexGrid;

    private unsubscribe = new Subject<void>();
    private clipboard: SpreadsheetClipboard;
    private _numberOfPaddingRows = 100;
    private _gridWrapper: FlexGridUpdatableWrapper;
    private menu: TwineContextMenu;
    commandExecuter: EstimateItemsExecuter;

    constructor(private _viewState: ViewState,
        private translation: TranslocoService,
        private _commandRouter: CommandRouter,
        private _commandInfo: CommandInfo
        //, public readonly transition: Transition
        ) {

        this.clipboard = new SpreadsheetClipboard();
        this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
        this.commandExecuter = new EstimateItemsExecuter(this._viewState, this.clipboard);
        
        // Received when languange changes, data is just the language like en-US
        this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
            this.gotLanguage();
        });
    
        // Received after language changes, # of languages, e.g. nl-SX then en-US after switching to nl from en (in AppComp)
        this.translation.events$
            .pipe(filter(e => e.type === 'translationLoadSuccess'))
            .pipe(takeUntil(this.unsubscribe))
            .subscribe(() => {
                //EstimateFieldsLoader.translation = this.translation;
                this.gotLanguage();
            });
    }

    ngOnDestroy() {
        this.unsubscribe.next();
        this.unsubscribe.complete();
    }

    ngAfterViewInit(): void {
        if (this._commandRouter) {
            this._commandRouter.addCommandExecuter(this.commandExecuter);
        }
//     /*if (this.insertColumnMenu == null)
//         throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
//     this.insertColumnMenu.spreadsheetComponent = this;*/
    }

    // Context menu
    get menuItems(): Array<ContextMenuCommand> {
       return this.menu.items;
    }

    hoveringColumnFieldName: string; // public for unit test

    onMouseEnterColumnHeader(fieldName: string) {
        this.hoveringColumnFieldName = fieldName;
        // this._viewState.estimateColumns.forEach(column => {
        //   column.hovering = (column.binding === fieldName);
        //})
    }

    onMouseLeaveColumnHeader(fieldName: string) {
        this.hoveringColumnFieldName = undefined;
        // const col = this._viewState.estimateColumns.mustFind(c => c.binding === fieldName);
        // col.hovering = false;
    }

    isHovering(fieldName: string): boolean {
        return fieldName == this.hoveringColumnFieldName;
        // const col = this._viewState.estimateColumns.mustFind(c => c.binding === fieldName);
        // return col.hovering;
    }

    // Context menu
    menuInit(sender: Menu) {
       this.menu.initialize(sender);
    }

    menuItemClicked(sender: Menu) {
       this.menu.itemClicked(sender);
    }

    onMoreClicked(event: MouseEvent) {
        this.flexGrid.hostElement.dispatchEvent(new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: false,
            view: window,
            button: 2,
            buttons: 0,
            clientX: event.x,
            clientY: event.y
        }));
    }

    onContextMenu(index: number) {
        // sorting on columsn is not allowed at the moment while we work on view UI */
        //this._viewState.estimateColumns[index].allowSorting = false;//(!this._viewState.estimateColumns[index].disabledColumn && this.selectedEstimateView != Views.TakeOffView);
    }

    initializeGrid() {
        //     flexGrid.columnFooters.rows.defaultSize = 30;
        
        this._gridWrapper = new FlexGridUpdatableWrapper(this.flexGrid, this._viewState);
        this._viewState.initialize(this._gridWrapper);
        this.menu.setupGrid(this._gridWrapper);
    }

    // Public for UT
    gotLanguage() {
        //MEPTW-1781 -added to refresh the grid whenever the language gets changed
        // getEstimateData below is overkill and causing problems
        // No need to call below since it skips null est
        //this.transition.setupFieldInfos(this.estimate);//this.getEstimateData();
        // At this time, TWINE views are created w/ fewer columns since cost types aren't loaded
        //this.initialize();
        this.initializeMenuItems();
    }

    //the below set of lines are called in two places, so created a method instead of repeating the code.
    initializeMenuItems() {
        this._commandInfo.createEntries();
        this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
        this.menu.createItems();
        //this.menu.filter = this.viewStatePreMep.columnFilter.bind(this.viewStatePreMep);
    }

    get selectionMode(): SelectionMode {
        return SelectionMode.MultiRange;
    }

    get keyActionTab(): KeyAction {
        return KeyAction.MoveAcross;
    }

    // Key event handler; move it out when the right place is ready
    onKeyDownGrid(event: KeyboardEvent) {
        //console.log(`onKeyDownGrid: key=${event.code} ctrl=${event.ctrlKey} shift=${event.shiftKey} alt=${event.altKey}` )
        switch (event.code) {
            case "Delete":
                event.preventDefault();
                //TODO
                //this.clipboardDelete();
                break;

            case "KeyC":
                if (event.ctrlKey) {
                    event.preventDefault();
                    //TODO
                    //this.clipboardCopy();
                }
                break;

            case "KeyV":
                if (event.ctrlKey) {
                    event.preventDefault();
                    //TODO
                    //this.clipboardPaste();
                }
                break;

            case "ArrowUp":
            case "ArrowDown":
                if (this.flexGrid.activeEditor) {
                    this.flexGrid.finishEditing(false);
                }
                break;

            case "Enter":
                if (!this.flexGrid.activeEditor &&
                    this.flexGrid.selection.row == this.flexGrid.selection.row2 &&
                    this.flexGrid.selection.col == this.flexGrid.selection.col2) {
                    event.stopPropagation();
                    event.preventDefault();
                    this.flexGrid.startEditing();
                }
                break;
        }
    }

    get gridColumns(): ColumnInfo[] {
        let columns = this._viewState.columns;
        //console.log('requested estimateColumns, # of columns is:' + (columns ? columns.length.toString() : "undefined"));
        return columns ? columns : [];
    }

    columnHeaderBackgroundColor(columnIndex: number): string {
        let c1 = Math.min(this.flexGrid.selection.col, this.flexGrid.selection.col2);
        let c2 = Math.max(this.flexGrid.selection.col, this.flexGrid.selection.col2);
        if (columnIndex >= c1 && columnIndex <= c2)
          return "#DDDDDD";
    
        return "#EEEEEE";
    }

    rowHeaderBackgroundColor(rowIndex: number): string {
        let r1 = Math.min(this.flexGrid.selection.row, this.flexGrid.selection.row2);
        let r2 = Math.max(this.flexGrid.selection.row, this.flexGrid.selection.row2);
        if (rowIndex >= r1 && rowIndex <= r2)
            return "#DDDDDD";

        return "#EEEEEE";
    }

    // trying to move complex logic out of the HTML and put some better error checking in
    columnToLeftIsHidden(which: number | ColumnInfo): boolean {
        return this._viewState.columnToLeftIsHidden(which);
    }

    columnIsLastVisible(columnIndex: number) {
        //find the last visible column
        let lastVisible = 0;
        let index = 0;
        this.gridColumns.forEach(column => {
          if (!column.hidden) {
            lastVisible = index;
          }
    
          ++index;
        });
    
        if (columnIndex == lastVisible)
          return true;
    
        return false;
    }

    // trying to move complex logic out of the HTML and put some better error checking in
    columnToRightIsHidden(which: number | ColumnInfo): boolean {
        return this._viewState.columnToRightIsHidden(which);
    }

    unhideColumnLeft(columnIndex: number): number {
        return this._viewState.viewStateColumns.unhideColumnToTheLeft(columnIndex);
    }

    unhideColumnRight(columnIndex: number): number {
        return this._viewState.viewStateColumns.unhideColumnToTheRight(columnIndex);
    }

    getFormattedGridText(row: { dataItem: object }, column: ColumnInfo) {
        return this._viewState.getFormattedGridText(row, column);
    }

    getFormattedGridFooterText(row: { dataItem: object }, column: ColumnInfo) {
        let displayText = "";
        if (column && column.fieldName === this._viewState.descriptionOrNameFieldName) {
  
            // TODO
            /*const translatedString = this.translation.translate('estimates.views.footerText.totals_for_this_view');
            if (translatedString)
                displayText = translatedString;*/
        } else {
            displayText = this._viewState.getFormattedGridFooterText(row, column, (fieldName: string) => this.includeFieldOnTotalsBar(fieldName));
        }
  
        return displayText;
    }

    private includeFieldOnTotalsBar(fieldName: string): boolean {
        let include = false;
        if (this._viewState.viewRecManager) {
            const estimateViewManager = this._viewState.viewRecManager as EstimateViewManager;
            include = estimateViewManager.totalsBarAdditionalFieldNames.indexOf(fieldName) >= 0;
        }
    
        return include;
    }

    getRowHeaderText(row: Row | GroupRow): string {
        return this._viewState.getRowHeaderText(row);
    }

    clickCell(event: MouseEvent, cell: any) {
        if (this.flexGrid.selection.isSingleCell &&
            this.flexGrid.selection.row == cell.row.index &&
            this.flexGrid.selection.col == cell.col.index) {
              //console.log("click", cell.row.index, cell.col.index);
              event.preventDefault();
              event.stopPropagation();
            }
      }
    
    dblClickCell(event: MouseEvent, cell: any) {
        //console.log("dblclick", cell.row.index, cell.col.index, this.flexGrid.activeEditor);
        this.flexGrid.startEditing();
    }

    toggleCollapseExpand(row: GroupRow | Row, flex: FlexGrid) {
        if (row instanceof GroupRow) {
            row.isCollapsed = !row.isCollapsed;

            let groupRows = flex.rows.filter(x => x instanceof ViewGroupRow);
            if (groupRows.length > 0) {

            if (groupRows.last().dataItem.id == row.dataItem.id) {
                let paddingRows = flex.rows.filter(x => {
                let isViewRow = x instanceof ViewRow;
                if (isViewRow) {
                    let viewRowtoCheckForPadding = x as ViewRow;
                    if (ViewRow.isPaddingRow(viewRowtoCheckForPadding)) {
                    return true;
                    }
                }
                return false;
                });

                let originalCountOfRecords = flex.rows.length - paddingRows.length;
                let emptyRow = 1;
                if (originalCountOfRecords < this._numberOfPaddingRows) {

                if (row.isCollapsed) {
                    for (let rowIndex = originalCountOfRecords; rowIndex <= this._numberOfPaddingRows + emptyRow; rowIndex++) {
                    let row = ViewRow.createPaddingRow();
                    this.flexGrid.rows.push(row);
                    }
                }
                else {
                    let noOfRowsToDelete = flex.rows.length - (this._numberOfPaddingRows + emptyRow);
                    if (noOfRowsToDelete < 0) {
                    noOfRowsToDelete = (-noOfRowsToDelete);
                    }
                    for (let rowIndex = 0; rowIndex < noOfRowsToDelete; rowIndex++) {
                    if (flex.rows.last() instanceof ViewRow) {
                        if (ViewRow.isPaddingRow(this.flexGrid.rows.last())) {
                        this.flexGrid.rows.pop();
                        }
                    }
                    }
                }
                }
            }
            }
        }
    }

    queryClipboardCopy(): boolean {
        return this._commandRouter.query(EstimateItemsCommandNames.ClipboardCopy);
    }

    clipboardCopy() {
        if (this.queryClipboardCopy())
            this._commandRouter.execute(EstimateItemsCommandNames.ClipboardCopy);
    }

    queryClipboardPaste(): boolean {
        return this._commandRouter.query(EstimateItemsCommandNames.ClipboardPaste);
    }

    clipboardPaste() {
        if (this.queryClipboardPaste())
            this._commandRouter.execute(EstimateItemsCommandNames.ClipboardPaste);
    }

    onKeyUpCopy(event: KeyboardEvent) {
        // toolbar button
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.clipboardCopy();
        }
    }

    onKeyUpPaste(event: KeyboardEvent) {
        // toolbar button
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.clipboardPaste();
        }
    }

    // Delete rows
    onKeyUpDelete(event: KeyboardEvent) {
        // toolbar button
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            //this.deleteRows();
            this.clipboardDelete();
        }
    }

    queryClipboardDelete(): boolean {
        return this._commandRouter.query(EstimateItemsCommandNames.ClipboardDelete);
    }

    clipboardDelete() {
        if (this.queryClipboardDelete())
            this._commandRouter.execute(EstimateItemsCommandNames.ClipboardDelete);
    }
}
