import { Component, ElementRef, Input, ViewChild } from "@angular/core";
import { CellRangeEventArgs, Column, GroupRow, FlexGrid, FormatItemEventArgs, Row, SelectionMode, KeyAction } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";

import { CommandInfo } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
import { CommandRouter } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
import { ViewState } from "./spreadsheet/view/ViewState";
import { ColumnInfo } from "./spreadsheet/field/ColumnInfo";
import { FlexGridUpdatableWrapper } from "./spreadsheet/view/FlexGridUpdatableWrapper";
// import { EstimateItem } from "./estimate.component";
import { ContextMenuCommand, TwineContextMenu } from "./view/TwineContextMenu";
import { EstimateViewManager } from "./spreadsheet/data/EstimateViewManager";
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

    private _gridWrapper: FlexGridUpdatableWrapper;
    private menu: TwineContextMenu;
    //public commandExecuter: SpreadsheetCommandExecuter;

    constructor(private _viewState: ViewState,
        private _commandRouter: CommandRouter,
        private _commandInfo: CommandInfo
        //, public readonly transition: Transition
        ) {

        this.menu = new TwineContextMenu(this._commandRouter, this._commandInfo);
//     // TODO: Call this or equivalent to set menu labels
//     //this._commandInfo.createEntries();
  }

    ngAfterViewInit(): void {
//     /*if (this.insertColumnMenu == null)
//         throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
//     this.insertColumnMenu.spreadsheetComponent = this;*/
//     this.menu.createItems();
    }

    // Context menu
    get menuItems(): Array<ContextMenuCommand> {
       return this.menu.items;
    }

    hoveringColumnFieldName: string; //made public for unit test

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
//     console.log("menuItemClicked", sender.selectedItem.name)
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

    public columnHeaderBackgroundColor(columnIndex: number): string {
        let c1 = Math.min(this.flexGrid.selection.col, this.flexGrid.selection.col2);
        let c2 = Math.max(this.flexGrid.selection.col, this.flexGrid.selection.col2);
        if (columnIndex >= c1 && columnIndex <= c2)
          return "#DDDDDD";
    
        return "#EEEEEE";
    }

    public rowHeaderBackgroundColor(rowIndex: number): string {
        let r1 = Math.min(this.flexGrid.selection.row, this.flexGrid.selection.row2);
        let r2 = Math.max(this.flexGrid.selection.row, this.flexGrid.selection.row2);
        if (rowIndex >= r1 && rowIndex <= r2)
            return "#DDDDDD";

        return "#EEEEEE";
    }

    // trying to move complex logic out of the HTML and put some better error checking in
    public columnToLeftIsHidden(which: number | ColumnInfo): boolean {
        return this._viewState.columnToLeftIsHidden(which);
    }

    public columnIsLastVisible(columnIndex: number) {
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
    public columnToRightIsHidden(which: number | ColumnInfo): boolean {
        return this._viewState.columnToRightIsHidden(which);
    }

    public unhideColumnLeft(columnIndex: number): number {
        return this._viewState.viewStateColumns.unhideColumnToTheLeft(columnIndex);
    }

    public unhideColumnRight(columnIndex: number): number {
        return this._viewState.viewStateColumns.unhideColumnToTheRight(columnIndex);
    }

    public getFormattedGridText(row: { dataItem: object }, column: ColumnInfo) {
        return this._viewState.getFormattedGridText(row, column);
    }

    public getFormattedGridFooterText(row: { dataItem: object }, column: ColumnInfo) {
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

    public getRowHeaderText(row: Row | GroupRow): string {
        return this._viewState.getRowHeaderText(row);
    }
}
