import { Component, ElementRef, Input, ViewChild } from "@angular/core";
import { CellRangeEventArgs, Column, FlexGrid, FormatItemEventArgs, Row } from "@grapecity/wijmo.grid";
import { Menu } from "@grapecity/wijmo.input";

import { CommandInfo } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandInfo"
import { CommandRouter } from "libs/twine-libraries/src/lib/common/ui-commands/services/CommandRouter"
import { ViewState } from "./spreadsheet/view/ViewState";
// import { FlexGridUpdatableWrapper } from "./view/FlexGridUpdatableWrapper";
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

    //private _gridWrapper: FlexGridUpdatableWrapper;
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

    get menuItems(): Array<ContextMenuCommand> {
       return this.menu.items;
    }

//   initialize(flexGrid: FlexGrid) {
//     flexGrid.columnFooters.rows.defaultSize = 30;

//     // TODO: this should probably be in the FlexGridUpdatableWrapper
//     /*flexGrid.resizedColumn.addHandler(
//         (grid: FlexGrid, args: CellRangeEventArgs) => {
//             let columns = args.panel.columns;
//             this.viewState.columnsResized(columns)
//         });*/

//     this._gridWrapper = new FlexGridUpdatableWrapper(
//         flexGrid
//         /*, this._selectionManager,
//         this._multiUserManager*/
//         );

//     this._viewState.initialize(this._gridWrapper);

//     // TODO: Copy more

//     /*if (this._commandRouter) {
//       this._commandRouter.addCommandExecuter(this.commandExecuter);
//     }*/

//     this.menu.setupGrid(this._gridWrapper);
//   }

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
}
