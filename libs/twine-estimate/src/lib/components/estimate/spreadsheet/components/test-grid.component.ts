// Simple component for testing FlexGrid related functionality w/o using our real components
import { Component, ViewChild } from "@angular/core";
import { FlexGrid, Row } from "@grapecity/wijmo.grid";

export class BaseGridWrapper {
  columns: any[] = [];
  data: any[] = [];

  initGrid(grid: FlexGrid) {
    this._flexGrid = grid;
  }

  protected _flexGrid: FlexGrid
}

@Component({
  selector: 'test-grid',
  templateUrl: './test-grid.component.html'
})
export class TestGridComponent {
  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;

  wrapper: BaseGridWrapper;

  initialize() {
    if (this.wrapper) {
      this.wrapper.initGrid(this.flexGrid);
    }
  }
}