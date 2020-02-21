import { Component, ElementRef, ViewChild } from "@angular/core";
import { ViewState } from "./view/ViewState";
import { FlexGridUpdatableWrapper } from "./view/FlexGridUpdatableWrapper";

import { CellRangeEventArgs, Column, FlexGrid, FormatItemEventArgs } from "wijmo/wijmo.grid";

// = Old TWINE's SpreadsheetComponent
// TODO: Happy copying + UT
@Component({
  selector: "twine-spreadsheet",
  templateUrl: "./spreadsheet.component.html",
  styleUrls: [
    "./spreadsheet.component.css"
  ]
})
export class SpreadsheetComponent {
  // This is the host within the template.
  @ViewChild("root", { static: false }) ssRoot: ElementRef;

  private _gridWrapper: FlexGridUpdatableWrapper;

  // TODO: Remove when done
  showGrid = false;
  
  constructor(private _viewState: ViewState) {
  }

  ngAfterViewInit(): void {
    /*if (this.insertColumnMenu == null)
        throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
    this.insertColumnMenu.spreadsheetComponent = this;
    this.menu.createItems();*/
  }

  initialize(flexGrid: FlexGrid) {
    flexGrid.columnFooters.rows.defaultSize = 30;

    // TODO: this should probably be in the FlexGridUpdatableWrapper
    /*flexGrid.resizedColumn.addHandler(
        (grid: FlexGrid, args: CellRangeEventArgs) => {
            let columns = args.panel.columns;
            this.viewState.columnsResized(columns)
        });*/

    this._gridWrapper = new FlexGridUpdatableWrapper(
        flexGrid
        /*, this._selectionManager,
        this._multiUserManager*/
        );

    this._viewState.initialize(this._gridWrapper);

    // TODO: Copy more
  }
}