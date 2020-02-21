import { Component, ElementRef, ViewChild } from "@angular/core";
import { ViewState } from "./view/ViewState";

// = Old TWINE's SpreadsheetComponent
// TODO: Keep going:)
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

  constructor(private _viewState: ViewState) {
  }

  ngAfterViewInit(): void {
    /*if (this.insertColumnMenu == null)
        throw "Missing InsertColumnMenuComponent named 'insertColumnMenu'";
    this.insertColumnMenu.spreadsheetComponent = this;
    this.menu.createItems();*/
  }
}