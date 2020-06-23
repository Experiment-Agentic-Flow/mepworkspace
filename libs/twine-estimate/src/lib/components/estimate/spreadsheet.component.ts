import { Component, ElementRef, Input, ViewChild } from "@angular/core";
import { CellRangeEventArgs, Column, FlexGrid, FormatItemEventArgs, Row, SelectionMode, KeyAction } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";

import { CommandInfo } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
import { CommandRouter } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
import { ViewState } from "./spreadsheet/view/ViewState";
import { ColumnInfo } from "./spreadsheet/field/ColumnInfo";
import { FlexGridUpdatableWrapper } from "./spreadsheet/view/FlexGridUpdatableWrapper";
// import { EstimateItem } from "./estimate.component";
import { ContextMenuCommand, TwineContextMenu } from "./view/TwineContextMenu";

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
        private _commandInfo: CommandInfo) {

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
}
