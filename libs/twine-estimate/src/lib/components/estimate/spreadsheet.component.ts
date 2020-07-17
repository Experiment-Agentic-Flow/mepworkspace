import { Component, ViewChild } from "@angular/core";
import { Key } from '@grapecity/wijmo';
import { Menu } from "@grapecity/wijmo.input";
import { GroupRow, FlexGrid, Row, SelectionMode, KeyAction } from "@grapecity/wijmo.grid";
import { Subject } from "rxjs";
import { takeUntil, filter } from "rxjs/operators";
import { TranslocoService } from "@ngneat/transloco";

import { CommandInfo, CommandRouter, BsComponentModalComponent } from "@hcworkspace/twine-libraries"
import { ColumnInfo } from "./spreadsheet/field/ColumnInfo";
import { ViewState } from "./spreadsheet/view/ViewState";
import { FlexGridUpdatableWrapper } from "./spreadsheet/view/FlexGridUpdatableWrapper";
import { ViewRow, ViewGroupRow } from "./spreadsheet/view/ViewRow";
import { SpreadsheetClipboard } from "./spreadsheet-clipboard";
import { EstimateItemsExecuter, EstimateItemsCommandNames } from "./services/EstimateItemsCommandExecuter";
import { ContextMenuCommand, TwineContextMenu } from "./view/TwineContextMenu";
import { InsertColumnComponent } from "./insert-column/insert-column.component";

// = Old TWINE's SpreadsheetComponent
@Component({
  selector: "twine-spreadsheet",
  templateUrl: "./spreadsheet.component.html",
  // TODO: Merge needed EC to SP
  styleUrls: [
    "./spreadsheet.component.css", './estimate.component.css'
  ]
})
export class SpreadsheetComponent {
    // Public for UT
    @ViewChild("flex", { static: false }) flexGrid: FlexGrid;
    @ViewChild('ctxMenu', { static: false }) ctxMenu: Menu;
    @ViewChild('insertColumnModal', { static: false }) insertColumnModal: BsComponentModalComponent;
    @ViewChild('insertColumn', { static: false }) insertColumn: InsertColumnComponent;
    commandExecuter: EstimateItemsExecuter;
    // TODO: Strange thing is More may not show up after changing view
    hoveringColumnFieldName: string;
    readonly numberOfPaddingRows = 100;

    private unsubscribe = new Subject<void>();
    private clipboard: SpreadsheetClipboard;
    private gridWrapper: FlexGridUpdatableWrapper;
    private menu: TwineContextMenu;
    
    constructor(public viewState: ViewState,
        private translation: TranslocoService,
        private commandRouter: CommandRouter,
        private commandInfo: CommandInfo) {

        this.clipboard = new SpreadsheetClipboard();
        this.menu = new TwineContextMenu(this.commandRouter, this.commandInfo);
        this.commandExecuter = new EstimateItemsExecuter(this.viewState, this.clipboard);
        
        // Received when languange changes, data is just the language like en-US
        this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => this.gotLanguage());
    
        // Received after language changes, # of languages, e.g. nl-SX then en-US after switching to nl from en (in AppComp)
        this.translation.events$
            .pipe(filter(e => e.type === 'translationLoadSuccess'))
            .pipe(takeUntil(this.unsubscribe))
            .subscribe(() => this.gotLanguage());
    }

    ngOnDestroy() {
        this.unsubscribe.next();
        this.unsubscribe.complete();
    }

    ngAfterViewInit(): void {
        if (this.commandRouter) {
            this.commandRouter.addCommandExecuter(this.commandExecuter);
        }
        /*if (this.insertColumnMenu == null)
            throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
        this.insertColumnMenu.spreadsheetComponent = this;*/
    }

    // Context menu
    get menuItems(): Array<ContextMenuCommand> {
       return this.menu.items;
    }

    onMouseEnterColumnHeader(fieldName: string) {
        this.hoveringColumnFieldName = fieldName;
    }

    onMouseLeaveColumnHeader(fieldName: string) {
        this.hoveringColumnFieldName = undefined;
    }

    isHovering(fieldName: string): boolean {
        return fieldName === this.hoveringColumnFieldName;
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
        
        this.gridWrapper = new FlexGridUpdatableWrapper(this.flexGrid, this.viewState);
        this.viewState.initialize(this.gridWrapper);
        this.menu.setupGrid(this.gridWrapper);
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
        this.commandInfo.createEntries();
        this.menu = new TwineContextMenu(this.commandRouter, this.commandInfo);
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
            //commented the below line for MEPTW-1955, Pressing the delete to clear the text when the grid cell is in edit mode
                // event.preventDefault();
                this.clipboardDelete();
                break;

            case "KeyC":
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.clipboardCopy();
                }
                break;

            case "KeyV":
                if (event.ctrlKey) {
                    event.preventDefault();
                    this.clipboardPaste();
                }
                break;

            case "ArrowUp":
            case "ArrowDown":
                if (this.flexGrid.activeEditor) {
                    this.flexGrid.finishEditing(false);
                }
                break;

            case "Enter":
            // added below case for bugfix/MEPTW-1949, numeric enter key should invoke the edit mode.
            case "NumpadEnter":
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
        let columns = this.viewState.columns;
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
        return this.viewState.columnToLeftIsHidden(which);
        /*
        let columns = this.viewStatePreMep.columns || [];
        let index = -1;

        if (typeof which == "number")
        index = which;
        else
        index = this.columnToIndex(which as ColumnInfo);

        // to left
        index--;

        if (index < 0 || index >= columns.length)
        return false;

        return columns[index].hidden;
        */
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
        return this.viewState.columnToRightIsHidden(which);
        /*
        let columns = this.viewStatePreMep.columns || [];
        let index = -1;

        if (typeof which == "number")
        index = which;
        else
        index = this.columnToIndex(which as ColumnInfo);

        // to right
        index++;

        if (index < 0 || index >= columns.length)
        return false;

        return columns[index].hidden;
        */
    }

    unhideColumnLeft(columnIndex: number): number {
        return this.viewState.viewStateColumns.unhideColumnToTheLeft(columnIndex);
    }

    unhideColumnRight(columnIndex: number): number {
        return this.viewState.viewStateColumns.unhideColumnToTheRight(columnIndex);
    }

    getFormattedGridText(row: { dataItem: object }, column: ColumnInfo) {
        return this.viewState.getFormattedGridText(row, column);
        /*
        let text = "";
        try {
        if (row != undefined && column != undefined) {
            if (!(ViewRow.isDummyRow(row) || ViewRow.isEmptyBottomRow(row)))
            text = this.viewStatePreMep.getFormattedGridText(row.dataItem, column.fieldName, column.dataType, column.format);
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
        */
    }

    getFormattedGridFooterText(row: { dataItem: object }, column: ColumnInfo) {
        return this.viewState.getFormattedGridFooterTextWithTrans(row, column, this.translation.translate('estimates.views.footerText.totals_for_this_view'));
    }

    getRowHeaderText(row: Row | GroupRow): string {
        return this.viewState.getRowHeaderText(row);
        /*
        let text = "";
        if (row && !ViewRow.isDummyRow(row) && !ViewRow.isEmptyBottomRow(row)) {
        if (row instanceof GroupRow)
            text += row.isCollapsed ? "  +    " : "  -    ";
        else
            text += "       ";

        text += (row.index + 1).toString();
        }
        return text;
        */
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
                    if (originalCountOfRecords < this.numberOfPaddingRows) {

                        if (row.isCollapsed) {
                            for (let rowIndex = originalCountOfRecords; rowIndex <= this.numberOfPaddingRows + emptyRow; rowIndex++) {
                                let row = ViewRow.createPaddingRow();
                                this.flexGrid.rows.push(row);
                            }
                        }
                        else {
                            let noOfRowsToDelete = flex.rows.length - (this.numberOfPaddingRows + emptyRow);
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
        return this.commandRouter.query(EstimateItemsCommandNames.ClipboardCopy);
    }

    clipboardCopy() {
        if (this.queryClipboardCopy())
            this.commandRouter.execute(EstimateItemsCommandNames.ClipboardCopy);
    }

    queryClipboardPaste(): boolean {
        return this.commandRouter.query(EstimateItemsCommandNames.ClipboardPaste);
    }

    clipboardPaste() {
        if (this.queryClipboardPaste())
            this.commandRouter.execute(EstimateItemsCommandNames.ClipboardPaste);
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
            this.clipboardDelete();
        }
    }

    queryClipboardDelete(): boolean {
        return this.commandRouter.query(EstimateItemsCommandNames.ClipboardDelete);
    }
   
    private isGroupRowHeader(): boolean {        
        let returnVal = false;
        if(this.flexGrid.selectedRows[0] instanceof GroupRow) {
            returnVal = true;
        }       
        return returnVal; 
    }

    clipboardDelete() {
        if (this.queryClipboardDelete() && !this.isGroupRowHeader())
            this.commandRouter.execute(EstimateItemsCommandNames.ClipboardDelete);
    }

    showInsertColumnModal() {
        this.insertColumn.init(this.viewState.insertColumnManager);
        this.insertColumnModal.show();
        document.getElementById("searchTextInput").focus();
    }

    get insertColumnModalStyle(): { [key: string]: string } {
        let style = { 'width': '374px', 'left': 'calc(50% - 187px)' };

        // if(this.flexGrid && this.flexGrid.hostElement){
        //   let element = this.flexGrid.hostElement;
        //   style['height'] = Math.round(element.clientHeight) + 'px';
        //   style['top'] = Math.round(element.getBoundingClientRect().top) + 'px';
        // }

        return style;
    }

    //To disable the context menu on right clicking the hiden column blue bar
    contextMenu(event) {
        let ht = this.flexGrid.hitTest(event);    
        if (ht.panel) {
          event.preventDefault();
          event.stopPropagation();
        }
    }
}
