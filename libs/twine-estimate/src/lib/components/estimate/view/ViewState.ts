import { Injectable } from "@angular/core";
import { FlexGridUpdatableWrapper } from "./FlexGridUpdatableWrapper";

// TODO: Happy copying from Old TWINE + UT
// way to link a grid, viewInfo, and ViewTable
@Injectable({ providedIn: "root" })
export class ViewState {
  static get updateStatusEntries() { return "ViewState.updateStatusEntries"; }

  private _grid: FlexGridUpdatableWrapper;

  initialize(grid: FlexGridUpdatableWrapper) {
    this._grid = grid;
    //this.refreshGrid();
  }
}